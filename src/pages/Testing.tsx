import type { ReactNode } from "react";
import { Link } from "react-router";
import { DocPage } from "../components/layout";

// Assignment 7 — Testing documentation, kept short: plan, script, NDA, notes.

const SCENARIOS = [
  {
    title: "Scenario 1 — Book care for tonight",
    story: "“You have to work late tonight. Find someone trustworthy nearby to visit your cat and dog this evening.”",
    tasks: ["Find a sitter available tonight", "Book a visit and tell the sitter how to care for your pets", "Say how much you will pay in total", "After the visit, find the photo update"],
    success: "Booking sent, total ($31) understood, photo update found.",
  },
  {
    title: "Scenario 2 — Ask before booking",
    story: "“Before booking, you want to check that a sitter can handle a cat who tries to run out the door. Ask them.”",
    tasks: ["Open a sitter’s profile", "Send them your question", "Find their reply"],
    success: "Message sent and reply found.",
  },
];

export default function Testing() {
  return (
    <DocPage
      title="Usability testing"
      intro={
        <>
          Assignment 7 · Facilitator: Viggo (Wei Zhang) · 3 classmates (Tester 1–3) · about 20 minutes each · think-aloud. Prototype:{" "}
          <Link to="/" className="font-semibold text-primary-pressed hover:underline">
            zhan0891.github.io/pawneighbor
          </Link>
        </>
      }
    >
      <Section title="1. Test plan">
        <div className="grid gap-4 md:grid-cols-2">
          {SCENARIOS.map((s) => (
            <div key={s.title} className="rounded-card border border-line bg-surface p-5">
              <h3 className="text-h5 font-bold">{s.title}</h3>
              <p className="mt-2 text-body text-muted italic">{s.story}</p>
              <ol className="mt-3 list-decimal space-y-1 pl-5 text-body">
                {s.tasks.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ol>
              <p className="mt-3 text-label">
                <strong>Success:</strong> {s.success}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-label text-muted">
          Record for each task: completed / needed help / failed, and any problems. Before each session: Profile → Reset demo data. Both scenarios are from the pet owner’s
          point of view (Maya).
        </p>
      </Section>

      <Section title="2. Test script">
        <div className="space-y-4 rounded-card border border-line bg-surface p-5 text-body">
          <Part label="Intro">
            “Hi, I’m Viggo. Thanks for helping. We’re testing the app, not you. Please think out loud as you use it. I’ll record the screen if that’s OK.”
          </Part>
          <Part label="Before">Do you have pets? Have you ever booked a pet sitter or similar service in an app?</Part>
          <Part label="Tasks">Read each scenario, then give the tasks one at a time.</Part>
          <Part label="During">“What are you thinking?” · “What did you expect?” · If they ask for help: “What would you try?”</Part>
          <Part label="After">What was confusing? What did you like? Would you trust this app with your pets?</Part>
        </div>
      </Section>

      <Section title="3. NDA">
        <div className="rounded-card border border-line bg-surface p-5 text-body">
          <p>
            You are testing a student prototype for MAD9034 at Algonquin College. The session may be recorded. Your answers are used only for this course project and
            reported as “Tester 1 / 2 / 3”, never by name. Please keep the prototype confidential. You can stop at any time.
          </p>
          <p className="mt-3 text-label text-muted">Form fields: name · age range · ☐ I agree to keep it confidential · ☐ I agree to be recorded · date</p>
        </div>
      </Section>

      <Section title="4. Notes">
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[560px] text-left text-label">
            <thead className="bg-bg">
              <tr>
                {["Tester", "Task", "Result", "Problem noticed", "Fix idea"].map((h) => (
                  <th key={h} scope="col" className="px-3 py-2 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {["Tester 1", "Tester 2", "Tester 3"].map((t) => (
                <tr key={t} className="border-t border-line">
                  <th scope="row" className="h-10 px-3 py-2 font-semibold">
                    {t}
                  </th>
                  {[0, 1, 2, 3].map((j) => (
                    <td key={j} className="h-10 px-3 py-2" />
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>
    </DocPage>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-h3 font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

function Part({ label, children }: { label: string; children: ReactNode }) {
  return (
    <p className="grid gap-1 sm:grid-cols-[90px_1fr]">
      <span className="font-bold">{label}</span>
      <span>{children}</span>
    </p>
  );
}
