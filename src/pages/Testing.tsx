import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Download, Pause, Play, RotateCcw } from "lucide-react";
import { DocPage } from "../components/layout";
import { Button, TextArea, cx } from "../components/ui";

// Assignment 7/8 usability testing — follows the course templates:
// Test Plan · Interview Script · User Testing Form (one per participant) · SUS.
// Results are saved only in this browser (localStorage), separate from the app's demo data.

const STORE_KEY = "pawneighbor:usability-tests:v1";
const EVALUATOR = "Viggo (Wei Zhang)";

const SCENARIOS = [
  {
    id: "s1",
    title: "Scenario 1 — Book care for tonight",
    story: "You have to work late tonight and your friend can’t help. Find someone trustworthy nearby to visit your cat Milo and small dog Coco this evening.",
    tasks: [
      { id: "t1", text: "Find a sitter who is available tonight" },
      { id: "t2", text: "Book a visit and tell the sitter how to care for your pets" },
      { id: "t3", text: "Say how much you will pay in total" },
      { id: "t4", text: "After the visit, find the photo update" },
    ],
  },
  {
    id: "s2",
    title: "Scenario 2 — Ask before booking",
    story: "Before you book, you want to check that a sitter can handle a cat who tries to run out the door. Ask them.",
    tasks: [
      { id: "t5", text: "Open a sitter’s profile" },
      { id: "t6", text: "Send them your question" },
      { id: "t7", text: "Find their reply" },
    ],
  },
];
const TASKS = SCENARIOS.flatMap((s) => s.tasks);

const SUS_ITEMS = [
  "I think that I would like to use this system frequently",
  "I found the system unnecessarily complex",
  "I thought the system was easy to use",
  "I think that I would need the support of a technical person to be able to use this system",
  "I found the various functions in this system were well integrated",
  "I thought there was too much inconsistency in this system",
  "I would imagine that most people would learn to use this system very quickly",
  "I found the system very cumbersome to use",
  "I felt very confident using the system",
  "I needed to learn a lot of things before I could get going with this system",
];

type Result = "" | "success" | "help" | "fail";
interface TaskRecord {
  time: string;
  behaviors: string;
  thoughts: string;
  result: Result;
}
interface Session {
  type: string;
  location: string;
  schedule: string;
  tasks: Record<string, TaskRecord>;
  sus: (number | null)[];
  notes: string;
}
type Data = Record<string, Session>;

const TESTERS = ["Tester 1", "Tester 2", "Tester 3", "Tester 4", "Tester 5"];
const DEFAULT_TYPE = ["Classmate", "Classmate", "Not classmate (pet owner)", "Not classmate (pet owner)", "Not classmate (pet owner)"];

const emptyTask = (): TaskRecord => ({ time: "", behaviors: "", thoughts: "", result: "" });
const emptySession = (i: number): Session => ({
  type: DEFAULT_TYPE[i],
  location: "In person",
  schedule: "",
  tasks: Object.fromEntries(TASKS.map((t) => [t.id, emptyTask()])),
  sus: SUS_ITEMS.map(() => null),
  notes: "",
});

function loadData(): Data {
  const base: Data = Object.fromEntries(TESTERS.map((t, i) => [t, emptySession(i)]));
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Data;
    for (const t of TESTERS) if (saved[t]) base[t] = { ...base[t], ...saved[t], tasks: { ...base[t].tasks, ...saved[t].tasks } };
    return base;
  } catch {
    return base;
  }
}

/** Standard SUS scoring: odd items (score − 1), even items (5 − score), sum × 2.5. */
export function susScore(sus: (number | null)[]): number | null {
  if (sus.some((v) => v == null)) return null;
  const sum = sus.reduce<number>((acc, v, i) => acc + (i % 2 === 0 ? (v as number) - 1 : 5 - (v as number)), 0);
  return sum * 2.5;
}

const toSeconds = (t: string) => {
  const m = t.trim().match(/^(\d+):(\d{1,2})$/);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  const n = Number(t.replace(/s$/, ""));
  return Number.isFinite(n) && t.trim() ? n : null;
};
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

export default function Testing() {
  const [data, setData] = useState<Data>(loadData);
  const [active, setActive] = useState(TESTERS[0]);
  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch {
      /* storage unavailable — keeps working in memory */
    }
  }, [data]);

  const session = data[active];
  const patch = (fn: (s: Session) => Session) => setData((d) => ({ ...d, [active]: fn(d[active]) }));
  const patchTask = (id: string, p: Partial<TaskRecord>) => patch((s) => ({ ...s, tasks: { ...s.tasks, [id]: { ...s.tasks[id], ...p } } }));
  const patchTester = (t: string, p: Partial<Session>) => setData((d) => ({ ...d, [t]: { ...d[t], ...p } }));

  const download = () => {
    const blob = new Blob([JSON.stringify({ evaluator: EVALUATOR, exported: new Date().toISOString(), sessions: data }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "pawneighbor-usability-results.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <DocPage
      title="Usability testing"
      intro={
        <>
          PawNeighbor · Evaluator: {EVALUATOR} · Prototype:{" "}
          <Link to="/" className="font-semibold text-primary-pressed hover:underline">
            zhan0891.github.io/pawneighbor
          </Link>
        </>
      }
    >
      {/* ------------------------------------------------------------------ */}
      <Section title="1. Usability test plan">
        <dl className="grid gap-x-6 gap-y-3 rounded-card border border-line bg-surface p-5 text-body sm:grid-cols-[140px_1fr]">
          <dt className="font-bold">Project name</dt>
          <dd>PawNeighbor — a local pet care marketplace (Ottawa)</dd>
          <dt className="font-bold">Purpose</dt>
          <dd>Check whether busy pet owners can find and book a trusted sitter, understand the total price, ask a sitter a question, and find the photo update.</dd>
          <dt className="font-bold">Devices</dt>
          <dd>Smartphone (participant’s or evaluator’s) with the prototype link open in the browser; laptop for screen recording and notes.</dd>
          <dt className="font-bold">Sessions</dt>
          <dd>5 participants (2 classmates + 3 pet owners outside class) · about 20 minutes each · think-aloud.</dd>
          <dt className="font-bold">Roles</dt>
          <dd>One person ({EVALUATOR}) takes all roles: facilitator, note-taker and recorder.</dd>
        </dl>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {SCENARIOS.map((s) => (
            <div key={s.id} className="rounded-card border border-line bg-surface p-5">
              <h3 className="text-h5 font-bold">{s.title}</h3>
              <p className="mt-2 text-body text-muted italic">“{s.story}”</p>
              <ol className="mt-3 space-y-1 text-body">
                {s.tasks.map((t) => (
                  <li key={t.id}>
                    <span className="font-semibold">{t.id.toUpperCase()}</span> {t.text}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        <h3 className="mt-6 mb-2 text-h5 font-bold">Participants</h3>
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[640px] text-left text-label">
            <thead className="bg-bg">
              <tr>
                <th className="px-3 py-2 font-semibold">Participant</th>
                <th className="px-3 py-2 font-semibold">Type</th>
                <th className="px-3 py-2 font-semibold">Location</th>
                <th className="px-3 py-2 font-semibold">Schedule (date / time)</th>
              </tr>
            </thead>
            <tbody>
              {TESTERS.map((t) => (
                <tr key={t} className="border-t border-line">
                  <th scope="row" className="px-3 py-2 font-semibold">
                    {t}
                  </th>
                  <td className="px-3 py-2">
                    <CellInput label={`${t} type`} value={data[t].type} onChange={(v) => patchTester(t, { type: v })} />
                  </td>
                  <td className="px-3 py-2">
                    <CellInput label={`${t} location`} value={data[t].location} onChange={(v) => patchTester(t, { location: v })} />
                  </td>
                  <td className="px-3 py-2">
                    <CellInput label={`${t} schedule`} value={data[t].schedule} placeholder="e.g. Dec 10 · 7:00 pm" onChange={(v) => patchTester(t, { schedule: v })} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-caption text-muted">Participants are shown as Tester 1–5 only (as promised in the NDA). Real names are kept privately.</p>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section title="2. Interview script">
        <div className="grid gap-4 md:grid-cols-2">
          <ScriptCard title="Introduction">
            <Say>
              Hello, thank you for joining me. May I have your name, please? My name is Viggo and I’m a student at Algonquin College. I’m asking people to try a mobile
              app I’m working on, so I can see whether it works as intended. The session takes about twenty minutes.
            </Say>
            <Say>
              The app is PawNeighbor: it helps busy pet owners find a trusted sitter nearby. Please imagine you are Maya — you work full time and have a cat and a small
              dog. We’re testing the app, not you. Please think out loud as you go.
            </Say>
            <Checklist items={["Have them sign the NDA (Google Form)", "While they sign it, START the screen recorder"]} />
            <Say>Do you have any questions so far?</Say>
          </ScriptCard>

          <ScriptCard title="The questions">
            <ol className="list-decimal space-y-1 pl-5">
              <li>What do you do, and roughly what age range are you in?</li>
              <li>Do you have pets? Who looks after them when you’re busy or away?</li>
              <li>How comfortable are you with mobile apps? Phone or computer for finding services?</li>
              <li>Have you ever used an app to book a pet sitter or a similar service?</li>
            </ol>
            <h4 className="mt-4 font-bold">The first screen tour</h4>
            <Say>Please just look at this screen for a moment. What do you think this app is? What could you do here? Who is it for? Don’t tap anything yet.</Say>
          </ScriptCard>

          <ScriptCard title="The tasks">
            <Say>Thanks. Now I’ll read you a short scenario and ask you to try a few things. Remember to think out loud.</Say>
            <Checklist items={["Hand the participant the first scenario and read it aloud", "Let them continue until it stops being useful or they become very frustrated", "Repeat for each task, then Scenario 2, or until time runs out"]} />
            <p className="text-label text-muted">If they ask for help: “What would you try?” · If stuck: “Where would you tap?”</p>
          </ScriptCard>

          <ScriptCard title="Probing & wrapping up">
            <Say>Thanks, that was very helpful.</Say>
            <Checklist items={["Probe anything to follow up on (“I noticed you… can you tell me more?”)", "Ask them to fill in the SUS questionnaire (section 3)"]} />
            <Say>What was the most confusing part? Would you trust this app with your pets and your home key? Do you have any questions for me?</Say>
            <Checklist items={["Stop the screen recorder and save the file", "Thank them"]} />
          </ScriptCard>
        </div>
        <details className="mt-4 rounded-card border border-line bg-surface p-5 text-body">
          <summary className="cursor-pointer font-bold">NDA text (for the Google Form)</summary>
          <p className="mt-3">
            You are testing a student prototype for MAD9034 at Algonquin College. The session may be recorded. Your answers are used only for this course project and
            reported as “Tester 1–5”, never by name. Please keep the prototype confidential. You can stop at any time.
          </p>
          <p className="mt-2 text-label text-muted">Fields: name · age range · ☐ I agree to keep it confidential · ☐ I agree to be recorded · date</p>
        </details>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section title="3. User testing form & SUS">
        <div className="print:hidden">
          <div role="tablist" aria-label="Participant" className="flex flex-wrap gap-2">
            {TESTERS.map((t) => {
              const done = TASKS.filter((k) => data[t].tasks[k.id].result).length;
              return (
                <button
                  key={t}
                  role="tab"
                  aria-selected={active === t}
                  onClick={() => setActive(t)}
                  className={cx(
                    "min-h-11 rounded-full border-[1.5px] px-4 text-label font-semibold transition-colors",
                    active === t ? "border-primary bg-primary text-white" : "border-line bg-surface hover:border-primary/50",
                  )}
                >
                  {t}
                  <span className={cx("ml-2 text-caption", active === t ? "text-white/85" : "text-muted")}>
                    {done}/{TASKS.length}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 rounded-card border border-line bg-surface p-5">
            <div className="flex flex-wrap items-baseline gap-x-8 gap-y-1 text-label">
              <span>
                <span className="text-muted">Test user</span> <strong>{active}</strong> · {session.type}
              </span>
              <span>
                <span className="text-muted">Test date</span> <strong>{session.schedule || "—"}</strong>
              </span>
              <span>
                <span className="text-muted">Evaluator</span> <strong>{EVALUATOR}</strong>
              </span>
            </div>

            {SCENARIOS.map((s) => (
              <div key={s.id} className="mt-5">
                <h3 className="mb-2 text-h6 font-bold">{s.title}</h3>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] text-left text-label">
                    <thead className="bg-bg">
                      <tr>
                        <th className="w-[22%] px-3 py-2 font-semibold">Task</th>
                        <th className="w-[14%] px-3 py-2 font-semibold">Time</th>
                        <th className="px-3 py-2 font-semibold">Behaviors</th>
                        <th className="px-3 py-2 font-semibold">User’s thoughts</th>
                        <th className="w-[16%] px-3 py-2 font-semibold">Success / Fail</th>
                      </tr>
                    </thead>
                    <tbody>
                      {s.tasks.map((t) => (
                        <TaskRow key={`${active}-${t.id}`} task={t} rec={session.tasks[t.id]} onChange={(p) => patchTask(t.id, p)} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            <label className="mt-5 block text-label font-semibold" htmlFor="notes">
              Other notes (first-screen reaction, probing answers)
            </label>
            <TextArea id="notes" className="mt-1.5 min-h-20" value={session.notes} onChange={(e) => patch((s) => ({ ...s, notes: e.target.value }))} />
          </div>

          <Sus sus={session.sus} onChange={(i, v) => patch((s) => ({ ...s, sus: s.sus.map((x, j) => (j === i ? v : x)) }))} tester={active} />
        </div>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section title="4. Results summary">
        <Summary data={data} />
        <div className="mt-4 flex flex-wrap gap-3 print:hidden">
          <Button variant="secondary" icon={<Download className="size-4" aria-hidden />} onClick={download}>
            Download results (backup)
          </Button>
          <ClearButton
            label={`Clear ${active}`}
            onConfirm={() => setData((d) => ({ ...d, [active]: { ...emptySession(TESTERS.indexOf(active)), type: d[active].type, location: d[active].location, schedule: d[active].schedule } }))}
          />
        </div>
        <p className="mt-2 text-caption text-muted">Results are saved automatically in this browser only. “Reset demo data” in the app does not erase them.</p>
      </Section>
    </DocPage>
  );
}

// ---------------------------------------------------------------------------
function TaskRow({ task, rec, onChange }: { task: { id: string; text: string }; rec: TaskRecord; onChange: (p: Partial<TaskRecord>) => void }) {
  const [running, setRunning] = useState<number | null>(null);
  const [, setTick] = useState(0);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const start = () => {
    const base = toSeconds(rec.time) ?? 0;
    setRunning(Date.now() - base * 1000);
    timer.current = window.setInterval(() => setTick((n) => n + 1), 500);
  };
  const stop = () => {
    window.clearInterval(timer.current);
    if (running != null) onChange({ time: fmt((Date.now() - running) / 1000) });
    setRunning(null);
  };
  const shown = running != null ? fmt((Date.now() - running) / 1000) : rec.time;

  return (
    <tr className="border-t border-line align-top">
      <td className="px-3 py-2">
        <span className="font-semibold">{task.id.toUpperCase()}</span> {task.text}
      </td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-1.5">
          <input
            aria-label={`${task.id} time`}
            value={shown}
            readOnly={running != null}
            placeholder="0:00"
            onChange={(e) => onChange({ time: e.target.value })}
            className="w-16 rounded-[10px] border-[1.5px] border-line-strong bg-surface px-2 py-1.5 font-mono focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none"
          />
          <button
            type="button"
            onClick={running != null ? stop : start}
            aria-label={running != null ? `Stop timer for ${task.id}` : `Start timer for ${task.id}`}
            className={cx("flex size-9 items-center justify-center rounded-full", running != null ? "bg-error text-white" : "bg-secondary text-primary-pressed hover:bg-secondary-strong")}
          >
            {running != null ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </button>
        </div>
      </td>
      <td className="px-3 py-2">
        <AutoText label={`${task.id} behaviors`} value={rec.behaviors} placeholder="What they did" onChange={(v) => onChange({ behaviors: v })} />
      </td>
      <td className="px-3 py-2">
        <AutoText label={`${task.id} thoughts`} value={rec.thoughts} placeholder="What they said" onChange={(v) => onChange({ thoughts: v })} />
      </td>
      <td className="px-3 py-2">
        <div role="radiogroup" aria-label={`${task.id} result`} className="flex flex-col gap-1">
          {(
            [
              ["success", "Success", "bg-success-soft text-success border-success"],
              ["help", "With help", "bg-warning-soft text-warning border-warning"],
              ["fail", "Fail", "bg-error-soft text-error border-error"],
            ] as const
          ).map(([v, label, on]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={rec.result === v}
              onClick={() => onChange({ result: rec.result === v ? "" : v })}
              className={cx("rounded-full border-[1.5px] px-2.5 py-1 text-caption font-semibold", rec.result === v ? on : "border-line text-muted hover:border-ink/30")}
            >
              {label}
            </button>
          ))}
        </div>
      </td>
    </tr>
  );
}

function Sus({ sus, onChange, tester }: { sus: (number | null)[]; onChange: (i: number, v: number) => void; tester: string }) {
  const score = susScore(sus);
  return (
    <div className="mt-4 rounded-card border border-line bg-surface p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-h5 font-bold">SUS questionnaire — {tester} fills this in</h3>
        <p className="text-label">
          Score: <strong className="text-h5 text-primary-pressed">{score == null ? `${sus.filter((v) => v != null).length}/10 answered` : `${score} / 100`}</strong>
        </p>
      </div>
      <p className="mt-1 text-caption text-muted">1 = Strongly disagree · 5 = Strongly agree</p>
      <ol className="mt-3 divide-y divide-line">
        {SUS_ITEMS.map((q, i) => (
          <li key={q} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-body">
              {i + 1}. {q}
            </span>
            <span role="radiogroup" aria-label={`SUS ${i + 1}: ${q}`} className="flex shrink-0 gap-1.5">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={sus[i] === v}
                  aria-label={String(v)}
                  onClick={() => onChange(i, v)}
                  className={cx(
                    "size-10 rounded-[10px] border-[1.5px] text-label font-bold",
                    sus[i] === v ? "border-primary bg-primary text-white" : "border-line-strong/60 bg-surface hover:border-primary",
                  )}
                >
                  {v}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Summary({ data }: { data: Data }) {
  const rows = TESTERS.map((t) => {
    const recs = TASKS.map((k) => data[t].tasks[k.id]);
    const times = recs.map((r) => toSeconds(r.time)).filter((n): n is number => n != null);
    return {
      t,
      type: data[t].type,
      success: recs.filter((r) => r.result === "success").length,
      help: recs.filter((r) => r.result === "help").length,
      fail: recs.filter((r) => r.result === "fail").length,
      done: recs.filter((r) => r.result).length,
      total: times.length ? times.reduce((a, b) => a + b, 0) : null,
      sus: susScore(data[t].sus),
    };
  });
  const tested = rows.filter((r) => r.done > 0 || r.sus != null);
  const susVals = rows.map((r) => r.sus).filter((n): n is number => n != null);
  const avgSus = susVals.length ? Math.round((susVals.reduce((a, b) => a + b, 0) / susVals.length) * 10) / 10 : null;
  const perTask = TASKS.map((k) => {
    const res = TESTERS.map((t) => data[t].tasks[k.id].result).filter(Boolean);
    return { k, n: res.length, ok: res.filter((r) => r === "success").length };
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Participants tested" value={`${tested.length} / 5`} />
        <Stat label="Tasks completed without help" value={`${rows.reduce((a, r) => a + r.success, 0)} / ${rows.reduce((a, r) => a + r.done, 0)}`} />
        <Stat label="Average SUS score" value={avgSus == null ? "—" : `${avgSus} / 100`} />
      </div>
      <div className="overflow-x-auto rounded-card border border-line bg-surface">
        <table className="w-full min-w-[640px] text-left text-label">
          <thead className="bg-bg">
            <tr>
              {["Participant", "Type", "Success", "With help", "Fail", "Total time", "SUS"].map((h) => (
                <th key={h} className="px-3 py-2 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.t} className="border-t border-line">
                <th scope="row" className="px-3 py-2 font-semibold">
                  {r.t}
                </th>
                <td className="px-3 py-2 text-muted">{r.type}</td>
                <td className="px-3 py-2">{r.done ? r.success : "—"}</td>
                <td className="px-3 py-2">{r.done ? r.help : "—"}</td>
                <td className="px-3 py-2">{r.done ? r.fail : "—"}</td>
                <td className="px-3 py-2 font-mono">{r.total == null ? "—" : fmt(r.total)}</td>
                <td className="px-3 py-2 font-semibold">{r.sus ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="overflow-x-auto rounded-card border border-line bg-surface">
        <table className="w-full min-w-[480px] text-left text-label">
          <thead className="bg-bg">
            <tr>
              <th className="px-3 py-2 font-semibold">Task</th>
              <th className="px-3 py-2 font-semibold">Completed without help</th>
            </tr>
          </thead>
          <tbody>
            {perTask.map(({ k, n, ok }) => (
              <tr key={k.id} className="border-t border-line">
                <td className="px-3 py-2">
                  <span className="font-semibold">{k.id.toUpperCase()}</span> {k.text}
                </td>
                <td className="px-3 py-2">{n ? `${ok} of ${n}` : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-h3 font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

function ScriptCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-3 rounded-card border border-line bg-surface p-5 text-body">
      <h3 className="text-h5 font-bold">{title}</h3>
      {children}
    </div>
  );
}

function Say({ children }: { children: ReactNode }) {
  return <p className="border-l-4 border-secondary-strong pl-3 italic">“{children}”</p>;
}

function Checklist({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 rounded-[14px] border border-line p-3">
      {items.map((t) => (
        <li key={t}>
          <label className="flex cursor-pointer items-start gap-2.5 text-label">
            <input type="checkbox" className="mt-0.5 size-4 accent-primary" />
            {t}
          </label>
        </li>
      ))}
    </ul>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-line bg-surface p-4">
      <p className="text-caption text-muted">{label}</p>
      <p className="mt-1 text-h3 font-extrabold">{value}</p>
    </div>
  );
}

function CellInput({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      aria-label={label}
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-[10px] border border-transparent bg-transparent px-2 py-1.5 hover:border-line focus:border-primary focus:bg-surface focus:ring-4 focus:ring-primary/15 focus:outline-none"
    />
  );
}

function AutoText({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <textarea
      aria-label={label}
      value={value}
      placeholder={placeholder}
      rows={2}
      onChange={(e) => onChange(e.target.value)}
      className="w-full resize-y rounded-[10px] border-[1.5px] border-line bg-surface px-2.5 py-1.5 text-label placeholder:text-muted/70 focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none"
    />
  );
}

function ClearButton({ label, onConfirm }: { label: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(t);
  }, [armed]);
  return (
    <Button
      variant="tertiary"
      className="text-error hover:bg-error-soft"
      icon={<RotateCcw className="size-4" aria-hidden />}
      onClick={() => {
        if (armed) {
          onConfirm();
          setArmed(false);
        } else setArmed(true);
      }}
    >
      {armed ? "Tap again to confirm" : label}
    </Button>
  );
}
