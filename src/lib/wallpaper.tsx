import { ImageResponse } from "next/og";
import { BACK, FIGURE_HEIGHT, FIGURE_WIDTH, FRONT, GAP, type Shape } from "./body-shapes";
import { WEEKDAYS, addDays, daysBetween, shortDate, weekdayIndex } from "./dates";
import {
  muscleRecovery,
  recentSessions,
  trainingCalendar,
  type RecoveryRow,
  type Session,
} from "./workout-metrics";
import { formatLoad, formatReps, type WorkoutEntry } from "./workouts";

/*
 * The workout wallpaper: this week, the last 30 days, muscle recovery and the last session on
 * black. Sized for the largest iPhones; every Face ID iPhone has nearly the
 * same shape, so iOS scales it down cleanly. The top third is left empty for
 * the lock screen's clock and widgets, the bottom for its two buttons.
 *
 * ImageResponse supports only flexbox and inline styles, and its one built-in
 * font weight, so hierarchy comes from size and colour.
 */

const WIDTH = 1290;
const HEIGHT = 2796;

// The dashboard's dark theme (globals.css); CSS variables don't reach here.
const C = {
  text: "#ffffff",
  muted: "#98989f",
  card: "#1c1c1e",
  empty: "#2c2c2e",
  ready: "#28a745",
  recovering: "#ffd60a",
  stripe: "#8a6d00",
  base: "#4c5672",
  outline: "#8d9bbb",
};

const MAX_EXERCISES = 3;
const HISTORY_DAYS = 30;
const DOTS_PER_ROW = 15;

function bodySvg(rows: RecoveryRow[]) {
  const status = new Map(rows.map((r) => [r.group, r.status]));
  const fill = (group: Shape["group"]) => {
    const s = group && status.get(group);
    return s === "ready" ? C.ready : s === "recovering" ? "url(#stripes)" : C.base;
  };
  const figure = (shapes: Shape[], x: number) =>
    `<g transform="translate(${x} 0)">` +
    shapes
      .map((s) => `<path d="${s.outline}" fill="${C.base}" stroke="${C.base}" stroke-width="3.5"/>`)
      .join("") +
    shapes
      .map((s) => `<path d="${s.d}" fill="${fill(s.group)}" stroke="${C.outline}" stroke-width="0.6"/>`)
      .join("") +
    "</g>";
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${BODY.width}" height="${BODY.height}" viewBox="${BODY.viewBox}" stroke-linejoin="round">` +
    `<defs><pattern id="stripes" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">` +
    `<rect width="4" height="4" fill="${C.recovering}"/><rect width="1.2" height="4" fill="${C.stripe}"/></pattern></defs>` +
    figure(FRONT, 0) +
    figure(BACK, FIGURE_WIDTH + GAP) +
    "</svg>";
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

const BODY = (() => {
  const w = FIGURE_WIDTH * 2 + GAP + 4;
  const h = FIGURE_HEIGHT + 4;
  const height = 560;
  return { viewBox: `-2 -2 ${w} ${h}`, height, width: Math.round((height * w) / h) };
})();

const ago = (days: number) =>
  days === 0 ? "Today" : days === 1 ? "Yesterday" : `${days} days ago`;

/** "Ready", or the weekday a recovering group is ready on. */
const recoveryWord = (r: RecoveryRow) =>
  r.status === "ready" ? "Ready" : r.readyOn ? WEEKDAYS[weekdayIndex(r.readyOn)] : "–";

/** "3 × 10–12 · 20 kg", leaving out whatever wasn't logged. */
function exerciseDetail(e: WorkoutEntry) {
  const reps = e.reps ? formatReps(e.reps) : null;
  const volume =
    e.sets && reps ? `${e.sets} × ${reps}` : e.sets ? `${e.sets} set${e.sets === 1 ? "" : "s"}` : reps ? `${reps} reps` : null;
  const load = e.load || e.loadText ? formatLoad(e.load, e.loadText) : null;
  return [volume, load].filter(Boolean).join(" · ");
}

const card = {
  display: "flex",
  flexDirection: "column",
  backgroundColor: C.card,
  borderRadius: 56,
  padding: 44,
} as const;

const oneLine = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" } as const;

function Week({ entries, today }: { entries: WorkoutEntry[]; today: string }) {
  const [week] = trainingCalendar(entries, today, 1);
  return (
    <div style={{ display: "flex", justifyContent: "space-between" }}>
      {week.days.map((d, i) => {
        const trained = d.exercises > 0;
        const isToday = d.date === today;
        return (
          <div key={d.date} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <div style={{ display: "flex", fontSize: 32, color: isToday ? C.text : C.muted }}>
              {WEEKDAYS[i]}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 100,
                height: 100,
                borderRadius: 50,
                fontSize: 42,
                backgroundColor: trained ? C.ready : C.empty,
                color: trained || isToday ? C.text : C.muted,
                border: `5px solid ${isToday ? C.text : trained ? C.ready : C.empty}`,
              }}
            >
              {Number(d.date.slice(8))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** One dot per day for the last 30 days, oldest first and today last; green = trained. */
function History({ entries, today }: { entries: WorkoutEntry[]; today: string }) {
  const trained = new Set(entries.map((e) => e.date));
  const days = Array.from({ length: HISTORY_DAYS }, (_, i) => addDays(today, i - HISTORY_DAYS + 1));
  const count = days.filter((d) => trained.has(d)).length;
  const rows = [days.slice(0, DOTS_PER_ROW), days.slice(DOTS_PER_ROW)];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 34 }}>
        <div style={{ display: "flex", color: C.muted }}>{`Last ${HISTORY_DAYS} days`}</div>
        <div style={{ display: "flex", color: C.text }}>
          {`${count} workout ${count === 1 ? "day" : "days"}`}
        </div>
      </div>
      {rows.map((row) => (
        <div key={row[0]} style={{ display: "flex", justifyContent: "space-between" }}>
          {row.map((d) => (
            <div
              key={d}
              style={{
                display: "flex",
                width: 46,
                height: 46,
                borderRadius: 23,
                backgroundColor: trained.has(d) ? C.ready : C.empty,
                border: `4px solid ${d === today ? C.text : trained.has(d) ? C.ready : C.empty}`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

function Recovery({ rows }: { rows: RecoveryRow[] }) {
  return (
    <div style={{ ...card, flexDirection: "row", alignItems: "center", gap: 40 }}>
      {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
      <img src={bodySvg(rows)} width={BODY.width} height={BODY.height} />
      <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 26 }}>
        {rows.map((r) => (
          <div key={r.group} style={{ display: "flex", justifyContent: "space-between", fontSize: 38 }}>
            <div style={{ display: "flex", color: r.status === "untrained" ? C.muted : C.text }}>
              {r.group}
            </div>
            <div
              style={{
                display: "flex",
                color:
                  r.status === "ready" ? "#30d158" : r.status === "recovering" ? C.recovering : C.muted,
              }}
            >
              {recoveryWord(r)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LastSession({ session, today }: { session: Session; today: string }) {
  const days = daysBetween(session.date, today);
  const more = session.entries.length - MAX_EXERCISES;
  // Without room for all of them, the last line says how many are left out.
  const shown = session.entries.slice(0, more > 0 ? MAX_EXERCISES - 1 : MAX_EXERCISES);
  return (
    <div style={{ ...card, gap: 22 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 30 }}>
        <div style={{ ...oneLine, display: "block", flex: 1, fontSize: 48, color: C.text }}>
          {session.dayTypes.join(" + ") || "Last session"}
        </div>
        <div style={{ display: "flex", fontSize: 36, color: C.muted }}>
          {days < 7 ? ago(days) : shortDate(session.date)}
        </div>
      </div>
      {shown.map((e, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 30, fontSize: 36 }}>
          <div style={{ ...oneLine, display: "block", flex: 1, color: C.text }}>{e.exercise}</div>
          <div style={{ ...oneLine, display: "block", maxWidth: 460, color: C.muted }}>
            {exerciseDetail(e)}
          </div>
        </div>
      ))}
      {more > 0 && (
        <div style={{ display: "flex", fontSize: 36, color: C.muted }}>
          {`+ ${session.entries.length - shown.length} more`}
        </div>
      )}
    </div>
  );
}

/** Draws the wallpaper and returns the finished PNG. */
export async function renderWallpaper({
  entries,
  today,
  windowDays,
}: {
  entries: WorkoutEntry[];
  today: string;
  windowDays: number;
}): Promise<ArrayBuffer> {
  const past = entries.filter((e) => e.date <= today); // sheets can hold planned days
  const recovery = muscleRecovery(past, today, windowDays);
  const [last] = recentSessions(past, 1);

  const image = new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 32,
          width: "100%",
          height: "100%",
          backgroundColor: "#000000",
          padding: "900px 70px 0",
        }}
      >
        <div style={{ ...card, gap: 40 }}>
          <Week entries={past} today={today} />
          <History entries={past} today={today} />
        </div>
        {recovery.some((r) => r.status !== "untrained") && <Recovery rows={recovery} />}
        {last && <LastSession session={last} today={today} />}
      </div>
    ),
    { width: WIDTH, height: HEIGHT },
  );
  // Wait for the whole picture: a drawing error then fails the request rather
  // than cutting off a response that already said it was fine.
  return image.arrayBuffer();
}
