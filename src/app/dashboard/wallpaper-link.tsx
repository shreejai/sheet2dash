"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createWallpaperLink, removeWallpaperLink } from "./actions";

/** Settings: the public wallpaper image's link, and how to use it in Shortcuts. */
export function WallpaperLink({ sheetId, token }: { sheetId: string; token: string | null }) {
  const [pending, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);
  const path = token && `/w/${token}/wallpaper.png`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${path}`);
      setNote("Link copied.");
    } catch {
      setNote("Couldn't copy. Open the image and copy its address instead.");
    }
  }

  const run = (action: (id: string) => Promise<void>, done: string) =>
    start(async () => {
      setNote(null);
      try {
        await action(sheetId);
        setNote(done);
      } catch {
        setNote("That didn't work. Try again.");
      }
    });

  return (
    <Card size="sm">
      <CardHeader>
        <CardTitle>iPhone wallpaper</CardTitle>
        <CardDescription>
          A link to an image of your last 30 days of training, your muscle recovery and your last
          session, for the Shortcuts app. Anyone with the link can see the image without signing
          in, so keep it to yourself.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        {path ? (
          <>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={copy}>
                Copy link
              </Button>
              <Button
                variant="secondary"
                nativeButton={false}
                render={<a href={path} target="_blank" rel="noreferrer" />}
              >
                Open image
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={pending}
                onClick={() => run(createWallpaperLink, "New link ready. The old one no longer works.")}
              >
                Reset link
              </Button>
              <Button
                type="button"
                variant="ghost"
                disabled={pending}
                onClick={() => run(removeWallpaperLink, "Link turned off.")}
              >
                Turn off
              </Button>
            </div>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-muted-foreground">
              <li>In Shortcuts, make a new shortcut and add “Get Contents of URL” with this link.</li>
              <li>
                Add “Set Wallpaper Photo”, choose your wallpaper, and turn off “Show Preview” and
                “Crop to Subject”.
              </li>
              <li>
                Under Automation, run it at a time of day (say 5 am) with “Run Immediately”.
              </li>
            </ol>
          </>
        ) : (
          <Button
            type="button"
            variant="secondary"
            className="w-fit"
            disabled={pending}
            onClick={() => run(createWallpaperLink, "Link ready.")}
          >
            {pending ? "Creating…" : "Create link"}
          </Button>
        )}
        <p role="status" className="text-xs text-muted-foreground empty:hidden">
          {note}
        </p>
      </CardContent>
    </Card>
  );
}
