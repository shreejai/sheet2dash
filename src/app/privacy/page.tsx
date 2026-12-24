import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy · Sheet2Dash",
  description: "What Sheet2Dash reads, stores and shares.",
};

const CONTACT = "shreejairaj@gmail.com";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="headline">{title}</h2>
      <div className="flex flex-col gap-2 text-sm leading-relaxed text-foreground/90">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-col gap-6 px-4 py-10 sm:py-14">
      <div className="flex flex-col gap-1">
        <Link href="/" className="pressable w-fit text-sm text-tint">
          ‹ Sheet2Dash
        </Link>
        <h1 className="large-title">Privacy</h1>
        <p className="text-xs text-muted-foreground">Last updated 24 December 2026</p>
      </div>

      <div className="flex flex-col gap-6 rounded-2xl bg-card p-5 sm:p-6">
        <p className="text-sm leading-relaxed">
          Sheet2Dash turns a spreadsheet in Google Sheets, such as a shop&apos;s orders or your
          workout log, into a dashboard. This page explains what it reads, what it keeps, and who
          else sees it.
        </p>

        <Section title="What it reads from Google">
          <p>
            When you sign in with Google, Sheet2Dash gets your name, email address and profile
            picture to create your account.
          </p>
          <p>
            It asks for one Google Drive permission, <em>drive.file</em>, which only lets it open
            files you pick yourself in the Google file picker. It can&apos;t see or list anything
            else in your Drive, and it never changes or deletes your spreadsheet — it only reads it.
          </p>
        </Section>

        <Section title="What it stores">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              Your account (name, email, sign-in details), held by our sign-in provider, Clerk.
            </li>
            <li>
              The name and ID of each spreadsheet you connect, what kind of sheet it is (orders or
              workouts), and which columns hold what.
            </li>
            <li>
              Each dashboard&apos;s layout and the email addresses you choose to share it with.
            </li>
            <li>The secret part of a workout sheet&apos;s wallpaper link, if you create one.</li>
            <li>A daily count of questions you ask in Ask (not the questions themselves).</li>
          </ul>
          <p>
            The spreadsheet&apos;s contents are not saved to a database. They are read from Google
            when you open the dashboard (or its wallpaper link is loaded) and held in a short-lived cache (a few minutes) so the page
            loads quickly.
          </p>
        </Section>

        <Section title="Workout logs">
          <p>
            A workout sheet can hold personal details about your health: the exercises you do,
            sets, reps and loads, the muscles you train, notes, and your body weight if you add a
            column for it. Sheet2Dash treats it like any other sheet:
          </p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              It&apos;s read from Google when you open the dashboard (or its wallpaper link is
              loaded) and held only in the
              short-lived cache, never saved to a database. Training days, muscle recovery,
              training balance and progress are worked out from it each time.
            </li>
            <li>
              Muscle recovery is a rough guide based on when you last trained each muscle group.
              It isn&apos;t medical advice, and Sheet2Dash doesn&apos;t diagnose or recommend
              anything.
            </li>
            <li>
              Anyone you share a workout dashboard with sees everything on it, including body
              weight if that column is mapped.
            </li>
            <li>
              If you turn on the wallpaper link, anyone who has that link can see an image of the
              days you trained this week and in the last 30 days, your muscle recovery and your latest session (its
              exercises, sets, reps and loads), without signing in. It never shows notes or body
              weight. It&apos;s off until you create it, and resetting it or turning it off stops
              the old link working.
            </li>
          </ul>
        </Section>

        <Section title="Who else sees your data">
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>People you share with.</strong> Anyone whose email you add under Sharing can
              view that dashboard and ask questions about it. Sharing is per sheet: they
              can&apos;t see your other sheets. You can remove them at any time.
            </li>
            <li>
              <strong>OpenAI, only when you use Ask.</strong> Your question and the orders or workouts
              needed to answer it are sent to OpenAI to write the answer. OpenAI doesn&apos;t use data sent
              through its API to train its models.
            </li>
            <li>
              <strong>The services that run the app:</strong> Vercel (hosting), Neon (database, in
              Sydney) and Clerk (sign-in). They process data only to provide the app.
            </li>
          </ul>
          <p>
            Sheet2Dash has no ads, doesn&apos;t sell data, and doesn&apos;t track you across sites.
          </p>
        </Section>

        <Section title="Google user data">
          <p>
            Sheet2Dash&apos;s use and transfer of information received from Google APIs adheres to
            the{" "}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              className="text-tint underline-offset-4 hover:underline"
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements. Data from your spreadsheet is used only to
            show your dashboard and answer your questions, and is never used to train AI models.
          </p>
        </Section>

        <Section title="Removing your data">
          <p>
            <strong>Disconnect</strong> in a dashboard&apos;s settings removes the saved link to that
            spreadsheet, along with its layout and the people it was shared with. You can also remove Sheet2Dash&apos;s access at any time from your{" "}
            <a
              href="https://myaccount.google.com/permissions"
              className="text-tint underline-offset-4 hover:underline"
            >
              Google account permissions
            </a>
            . To delete your account and everything stored with it, email{" "}
            <a href={`mailto:${CONTACT}`} className="text-tint underline-offset-4 hover:underline">
              {CONTACT}
            </a>
            .
          </p>
        </Section>

        <Section title="Contact">
          <p>
            Questions about this policy:{" "}
            <a href={`mailto:${CONTACT}`} className="text-tint underline-offset-4 hover:underline">
              {CONTACT}
            </a>
            .
          </p>
        </Section>
      </div>
    </main>
  );
}
