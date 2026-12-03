import type { ReactNode } from "react";
import { Link } from "react-router";
import { MousePointerClick } from "lucide-react";
import { DocPage } from "../components/layout";

// Assignment 7 — Testing documentation (test plan, script, NDA, notes template).

const PLAN_ROWS: [string, ReactNode, ReactNode][] = [
  ["Persona", "Maya Chen, busy office worker, cat Milo + small dog Coco", "Alex Morgan, local pet sitter"],
  [
    "Scenario told to tester",
    "“You just found out you have to work late tonight. Your friend can’t look after your pets. Find someone trustworthy nearby to visit this evening.”",
    "“You are a pet sitter. A neighbour has sent you a request for tonight. Check it, accept it, and after the visit let the owner know how it went.”",
  ],
  [
    "Tasks",
    <ol key="t1" className="list-none space-y-1">
      <li>T1 Find sitters available tonight</li>
      <li>T2 Choose a sitter you trust and open their profile</li>
      <li>T3 Book a visit for tonight and tell the sitter how to care for your pets</li>
      <li>T4 Check how much you will pay in total</li>
      <li>T5 After the visit, find the photo update</li>
    </ol>,
    <ol key="t2" className="list-none space-y-1">
      <li>T6 Open the new request</li>
      <li>T7 Check the pets’ instructions and how much you will earn, then accept</li>
      <li>T8 Send a care update to the owner</li>
    </ol>,
  ],
  [
    "Flow tested",
    "Home → Find a sitter (3 steps) → Results → Profile → Booking details → Confirmation → Booking → Care update",
    "Requests (sitter view) → Request detail → Accept → Send care update → See it as Maya",
  ],
  [
    "Interactions tested",
    "Guided search, filters, Book button, time chips, instructions field, price breakdown, demo control “Skip to after the visit”",
    "Request card, payout breakdown, Accept button, checklist, send update",
  ],
  [
    "Success means",
    "Booking request sent with instructions; tester states the total ($31); tester opens the care update",
    "Request accepted; update sent; tester can say their payout ($25.20)",
  ],
];

const TASKS = [
  "T1 Find sitters tonight",
  "T2 Choose & open profile",
  "T3 Book + instructions",
  "T4 State total price",
  "T5 Find care update",
  "T6 Open the request (sitter)",
  "T7 Check + accept",
  "T8 Send update",
];

export default function Testing() {
  return (
    <DocPage
      title="Usability testing documentation"
      intro={
        <>
          Assignment 7 · Test plan, test script, NDA and note-taking template for testing the PawNeighbor prototype with 2 classmates (about 20 minutes each, think-aloud,
          screen recording if allowed).
        </>
      }
    >
      <div className="mt-6 flex flex-wrap gap-3 print:hidden">
        <Link to="/" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-label font-bold text-white hover:bg-primary-hover">
          <MousePointerClick className="size-5" aria-hidden /> Open the prototype
        </Link>
        <button type="button" onClick={() => window.print()} className="rounded-full bg-secondary px-5 py-3 text-label font-bold text-primary-pressed hover:bg-secondary-strong">
          Print / save as PDF
        </button>
      </div>
      <p className="mt-3 text-label text-muted">
        Prototype: <span className="font-semibold text-ink">https://zhan0891.github.io/pawneighbor/</span> · Before each session: Profile → <strong>Reset demo data</strong>.
      </p>

      <Section id="plan" title="1. Test plan">
        <p className="mb-4 max-w-3xl text-body">
          <strong>Goal:</strong> check that people can find and book a trusted sitter, understand the price, share care instructions and find the photo update — and that
          a sitter can accept a request and send an update. Find dead ends and confusing screens.
        </p>
        <div className="overflow-x-auto print:overflow-visible rounded-card border border-line bg-surface">
          <table className="w-full min-w-[720px] print:min-w-0 text-left text-label">
            <thead className="bg-bg">
              <tr>
                <th scope="col" className="w-44 px-4 py-3" />
                <th scope="col" className="px-4 py-3 font-bold">
                  Scenario 1 — Pet owner (Maya)
                </th>
                <th scope="col" className="px-4 py-3 font-bold">
                  Scenario 2 — Pet sitter (Alex)
                </th>
              </tr>
            </thead>
            <tbody>
              {PLAN_ROWS.map(([label, a, b]) => (
                <tr key={label} className="border-t border-line align-top">
                  <th scope="row" className="px-4 py-3 font-semibold text-muted">
                    {label}
                  </th>
                  <td className="px-4 py-3">{a}</td>
                  <td className="px-4 py-3">{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <Note title="Measures (per task)">Completed (yes / with help / no) · time on task · errors or wrong taps · times they asked for help · ease rating 1–5 after each scenario.</Note>
          <Note title="Setup before Scenario 2 (facilitator)">
            Profile → Reset demo data → Switch to provider demo → tap “Load Maya’s demo request” → tap the Back arrow. Hand the device back on the sitter’s Requests screen.
          </Note>
          <Note title="Prototype limits">
            There is no real sitter. To make the visit “happen”, the tester uses the labelled Demo controls on the booking screen — explain only if they get stuck there.
          </Note>
        </div>
      </Section>

      <Section id="script" title="2. Test script" newPage>
        <p className="mb-4 text-label text-muted">Based on Steve Krug’s usability test script.</p>
        <div className="flex flex-col gap-4">
          <ScriptBlock title="Introduction" time="2 min">
            <Say>
              Hi, I’m [name]. Thanks for helping today. I’m testing a pet care app called PawNeighbor. We’re testing the app, not you — you can’t do anything wrong. If
              something is confusing, that’s exactly what I need to know.
            </Say>
            <Say>
              Please think out loud as you go: say what you’re looking at, what you’re trying to do and what you expect to happen. I may not answer questions right away,
              because I want to see what you’d do on your own.
            </Say>
            <Say>
              With your permission I’ll record the screen and your voice. It’s only used to improve this project and won’t be shared. Please fill in this form first.
              [NDA] Any questions before we start?
            </Say>
          </ScriptBlock>

          <ScriptBlock title="Background questions" time="2 min">
            <ol className="list-decimal space-y-1 pl-5">
              <li>What do you do? (student / work)</li>
              <li>Do you have pets, or have you ever looked after someone else’s?</li>
              <li>Do you usually book services on your phone or your computer?</li>
              <li>Have you ever used an app to find a pet sitter, dog walker or similar service?</li>
            </ol>
          </ScriptBlock>

          <ScriptBlock title="First look — Home screen" time="1 min">
            <Say>Just look at this screen and tell me what you think it is. Don’t tap anything yet.</Say>
            <p>Follow-up: What do you think you can do here? Who is it for?</p>
          </ScriptBlock>

          <ScriptBlock title="Scenario 1 — Pet owner" time="8 min">
            <p>Read the scenario, then give the tasks one at a time:</p>
            <ul className="space-y-1">
              <li><strong>T1</strong> “Find someone who can visit your pets tonight.”</li>
              <li><strong>T2</strong> “Pick the sitter you would trust most and look at their details. Why that one?”</li>
              <li><strong>T3</strong> “Book them for this evening and make sure they know how to care for Milo and Coco.”</li>
              <li><strong>T4</strong> “How much will you pay in total?”</li>
              <li><strong>T5</strong> “Imagine the visit is over. Find out how your pets are doing.”</li>
            </ul>
            <p className="mt-2">After: “How easy was that, from 1 (very hard) to 5 (very easy)?”</p>
          </ScriptBlock>

          <ScriptBlock title="Scenario 2 — Pet sitter" time="5 min">
            <p>Do the setup above, then say “Now you’re the sitter, Alex.” Read the scenario, then:</p>
            <ul className="space-y-1">
              <li><strong>T6</strong> “Find the new request and open it.”</li>
              <li><strong>T7</strong> “Check what the pets need and how much you’ll earn. Then accept it.”</li>
              <li><strong>T8</strong> “The visit is done — send the owner an update.”</li>
            </ul>
            <p className="mt-2">After: “How easy was that, 1 to 5?”</p>
          </ScriptBlock>

          <ScriptBlock title="Prompts during tasks">
            <ul className="space-y-1">
              <li>“What are you thinking right now?”</li>
              <li>“What did you expect to happen there?”</li>
              <li>“I noticed you [did X] — can you tell me about that?”</li>
              <li>If stuck: “Where would you tap?” · “What do you think that does?”</li>
              <li>If they ask for help: “What do you think?”</li>
            </ul>
          </ScriptBlock>

          <ScriptBlock title="Wrap-up" time="2 min">
            <ol className="list-decimal space-y-1 pl-5">
              <li>What was the most confusing part?</li>
              <li>What did you like?</li>
              <li>Would you trust this app with your pets and your home key? Why / why not?</li>
              <li>Anything you would change?</li>
              <li>Do you have any questions for me?</li>
            </ol>
            <Say>Thanks so much — this really helps.</Say>
          </ScriptBlock>
        </div>
      </Section>

      <Section id="nda" title="3. NDA (consent & confidentiality form)">
        <p className="mb-4 text-label text-muted">Set up as a copy of the course NDA Google Form; participants complete it before the session.</p>
        <div className="rounded-card border border-line bg-surface p-5">
          <h3 className="text-h4 font-extrabold">PawNeighbor Usability Test — Consent &amp; Confidentiality</h3>
          <div className="mt-3 space-y-2 text-body">
            <p>Thank you for taking part in a usability test of PawNeighbor, a pet care app prototype created for MAD9034 at Algonquin College.</p>
            <p><strong>What you’ll do:</strong> use the prototype for about 20 minutes while thinking out loud and answering a few questions.</p>
            <p><strong>Recording:</strong> with your permission, the screen and your voice are recorded so the student can review the session.</p>
            <p>
              <strong>How your information is used:</strong> notes and recordings are used only to improve this course project. Results may be summarised in the student’s
              coursework and presentation using an ID such as “Tester 1” — your name will not be shown. Recordings are kept privately and deleted at the end of the course.
            </p>
            <p><strong>Confidentiality:</strong> the prototype and its ideas are unreleased student work. Please don’t share screenshots or details about it outside this test.</p>
            <p><strong>Voluntary:</strong> you can skip any question or stop at any time.</p>
          </div>
          <h4 className="mt-5 text-h6 font-bold">Form questions</h4>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-body">
            <li>Full name (required)</li>
            <li>Age range: under 18 / 18–24 / 25–34 / 35–44 / 45+</li>
            <li>Occupation</li>
            <li>Device used for this test: phone / laptop / other</li>
            <li>How comfortable are you with apps? (1–5)</li>
            <li>☐ I agree to keep the prototype and its details confidential. (required)</li>
            <li>I agree to my screen and voice being recorded: yes / no</li>
            <li>☐ I understand my information is used only for this course project and I can stop at any time. (required)</li>
            <li>Date</li>
          </ol>
        </div>
      </Section>

      <Section id="notes" title="4. Note-taking template" newPage>
        <p className="mb-4 text-label text-muted">One copy per tester. Severity: 1 cosmetic · 2 minor · 3 major · 4 blocks the task.</p>
        {[1, 2].map((n) => (
          <div key={n} className="mb-8 break-inside-avoid">
            <p className="mb-2 text-h5 font-bold">
              Tester {n} <span className="font-normal text-muted">· Date ______ · Device ______ · Recorded: yes / no</span>
            </p>
            <BlankTable head={["Task", "Completed (Y / help / N)", "Time", "Errors", "Notes"]} rows={TASKS.map((t) => [t])} cols={5} />
            <p className="my-3 text-label">Ease rating — Scenario 1: ___ / 5 · Scenario 2: ___ / 5</p>
            <BlankTable head={["Timecode", "Issue", "App area", "Possible solution", "Severity"]} rows={[[""], [""], [""]]} cols={5} />
          </div>
        ))}
      </Section>
    </DocPage>
  );
}

function Section({ id, title, children, newPage }: { id: string; title: string; children: ReactNode; newPage?: boolean }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`mt-12 scroll-mt-20 print:mt-8 ${newPage ? "print:break-before-page print:mt-0" : ""}`}>
      <h2 id={`${id}-h`} className="mb-4 text-h2 font-extrabold break-after-avoid">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Note({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-card border border-line bg-surface p-4">
      <p className="text-h6 font-bold">{title}</p>
      <p className="mt-1 text-label">{children}</p>
    </div>
  );
}

function ScriptBlock({ title, time, children }: { title: string; time?: string; children: ReactNode }) {
  return (
    <div className="break-inside-avoid rounded-card border border-line bg-surface p-5">
      <p className="mb-2 flex items-baseline justify-between gap-3">
        <span className="text-h5 font-bold">{title}</span>
        {time && <span className="text-caption font-semibold text-muted">{time}</span>}
      </p>
      <div className="space-y-2 text-body">{children}</div>
    </div>
  );
}

function Say({ children }: { children: ReactNode }) {
  return <p className="border-l-4 border-secondary-strong pl-3 italic">“{children}”</p>;
}

function BlankTable({ head, rows, cols }: { head: string[]; rows: string[][]; cols: number }) {
  return (
    <div className="overflow-x-auto print:overflow-visible rounded-card border border-line bg-surface">
      <table className="w-full min-w-[640px] print:min-w-0 text-left text-label">
        <thead className="bg-bg">
          <tr>
            {head.map((h) => (
              <th key={h} scope="col" className="px-3 py-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-line">
              {Array.from({ length: cols }, (_, j) => (
                <td key={j} className="h-10 px-3 py-2">
                  {r[j] ?? ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
