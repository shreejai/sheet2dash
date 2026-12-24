import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { dashboards, sheetConnections } from "@/db/schema";
import { newWidget, readSpec, setting } from "@/lib/dashboard-spec";
import { todayIso } from "@/lib/dates";
import { getSheet } from "@/lib/google/cached-sheet";
import { KINDS } from "@/lib/sheet-kinds";
import { renderWallpaper } from "@/lib/wallpaper";
import { parseWorkouts } from "@/lib/workouts";

// A public image of one workout sheet, for an iPhone Shortcut to set as the
// wallpaper. There's no sign-in: whoever has the secret token in the URL can
// load it. The path ends in .png so proxy.ts (Clerk) skips it.

const TOKEN = /^[\w-]{32}$/;

const HEADERS = {
  // Always today's picture; and never kept by a shared cache once the link is reset.
  "Cache-Control": "private, no-store",
  "X-Robots-Tag": "noindex",
};

// Failures aren't images, so the Shortcut stops and the old wallpaper stays.
const fail = (status: number, message: string) =>
  new Response(message, { status, headers: HEADERS });

export async function GET(_req: Request, { params }: RouteContext<"/w/[token]/wallpaper.png">) {
  const { token } = await params;
  if (!TOKEN.test(token)) return fail(404, "Not found");

  const [row] = await getDb()
    .select({ connection: sheetConnections, spec: dashboards.spec })
    .from(sheetConnections)
    .leftJoin(dashboards, eq(dashboards.connectionId, sheetConnections.id))
    .where(eq(sheetConnections.wallpaperToken, token));
  if (row?.connection.kind !== "fitness") return fail(404, "Not found");
  const { userId, spreadsheetId, columnMapping } = row.connection;

  const result = await getSheet(userId, spreadsheetId);
  if (!result.ok) return fail(503, "The sheet can't be read right now.");
  const { headers, rows } = result.sheet;
  if (!columnMapping || !KINDS.fitness.isComplete(columnMapping, headers)) {
    return fail(503, "The sheet's columns need confirming on the dashboard.");
  }

  // Use the dashboard's recovery window, so both agree on what's ready.
  const recovery =
    readSpec(row.spec)?.widgets.find((w) => w.type === "recovery") ?? newWidget("recovery");

  const png = await renderWallpaper({
    entries: parseWorkouts(headers, rows, columnMapping).entries,
    today: todayIso(),
    windowDays: setting<number>(recovery, "window"),
  });
  return new Response(png, { headers: { ...HEADERS, "Content-Type": "image/png" } });
}
