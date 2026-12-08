import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Check, Download, Pause, Play, RotateCcw } from "lucide-react";
import { DocPage } from "../components/layout";
import { Button, TextArea, cx } from "../components/ui";
import { useLang } from "../lib/i18n";
import { TEST_RESULTS } from "../data/test-results";

// Assignment 7/8 usability testing — follows the course templates:
// Test Plan · Interview Script · User Testing Form (one per participant) · SUS.
// Results are saved only in this browser (localStorage), separate from the app's demo data.

// v2: starts from the recorded results in src/data/test-results.ts
const STORE_KEY = "pawneighbor:usability-tests:v2";
const EVALUATOR = "Viggo (Wei Zhang)";

const SCENARIOS = [
  {
    id: "s1",
    title: "Scenario 1 — Book care for tonight",
    titleZh: "场景 1 —— 预约今晚的照护",
    story: "You have to work late tonight and your friend can’t help. Find someone trustworthy nearby to visit your cat Milo and small dog Coco this evening.",
    storyZh: "你今晚要加班，朋友也帮不上忙。请找一位附近、值得信任的人，今晚上门照顾你的猫 Milo 和小狗 Coco。",
    tasks: [
      { id: "t1", text: "Find a sitter who is available tonight", textZh: "找到一位今晚有空的保姆" },
      { id: "t2", text: "Book a visit and tell the sitter how to care for your pets", textZh: "预约一次上门，并告诉保姆怎么照顾你的宠物" },
      { id: "t3", text: "Say how much you will pay in total", textZh: "说出你总共要付多少钱" },
      { id: "t4", text: "After the visit, find the photo update", textZh: "上门结束后，找到照片动态" },
    ],
  },
  {
    id: "s2",
    title: "Scenario 2 — Ask before booking",
    titleZh: "场景 2 —— 预约前先提问",
    story: "Before you book, you want to check that a sitter can handle a cat who tries to run out the door. Ask them.",
    storyZh: "预约之前，你想确认保姆能不能照顾一只总想往门外跑的猫。去问问他们。",
    tasks: [
      { id: "t5", text: "Open a sitter’s profile", textZh: "打开一位保姆的资料页" },
      { id: "t6", text: "Send them your question", textZh: "给他们发送你的问题" },
      { id: "t7", text: "Find their reply", textZh: "找到他们的回复" },
    ],
  },
];
const TASKS = SCENARIOS.flatMap((s) => s.tasks);

// Standard SUS wording (English) and the commonly used Chinese SUS translation.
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
const SUS_ITEMS_ZH = [
  "我愿意经常使用这个系统",
  "我觉得这个系统过于复杂",
  "我觉得这个系统很容易使用",
  "我觉得需要技术人员的帮助才能使用这个系统",
  "我觉得这个系统的各项功能整合得很好",
  "我觉得这个系统有太多不一致的地方",
  "我想大多数人都能很快学会使用这个系统",
  "我觉得这个系统用起来很麻烦",
  "使用这个系统时我很有信心",
  "在使用这个系统之前，我需要学习很多东西",
];

type Result = "" | "success" | "help" | "fail";
interface TaskRecord {
  time: string;
  behaviors: string;
  thoughts: string;
  result: Result;
}
interface NdaRecord {
  name: string;
  age: string;
  confidential: boolean;
  recording: boolean;
  understand: boolean;
  signature: string; // PNG data URL, stays in this browser only
  signedAt: string; // ISO
}
interface Session {
  nda?: NdaRecord | null;
  type: string;
  location: string;
  schedule: string;
  tasks: Record<string, TaskRecord>;
  sus: (number | null)[];
  notes: string;
}
type Data = Record<string, Session>;

const TESTERS = ["Tester 1", "Tester 2", "Tester 3", "Tester 4", "Tester 5"];
// Stored defaults stay English; untouched defaults are displayed translated in Chinese.
const DEFAULT_TYPE = ["Classmate", "Classmate", "Not classmate", "Not classmate", "Not classmate"];
const DEFAULT_ZH: Record<string, string> = {
  Classmate: "同学",
  "Not classmate (pet owner)": "非同学（宠物主人）",
  "Not classmate": "非同学",
  "In person": "线下",
};

const emptyTask = (): TaskRecord => ({ time: "", behaviors: "", thoughts: "", result: "" });
const emptySession = (i: number): Session => ({
  type: DEFAULT_TYPE[i],
  location: "In person",
  schedule: "",
  tasks: Object.fromEntries(TASKS.map((t) => [t.id, emptyTask()])),
  sus: SUS_ITEMS.map(() => null),
  notes: "",
});

/** Session prefilled from the recorded results (falls back to empty). */
function recordedSession(i: number): Session {
  const empty = emptySession(i);
  const r = TEST_RESULTS.find((x) => x.id === TESTERS[i]);
  if (!r) return empty;
  return { ...empty, type: r.type, tasks: { ...empty.tasks, ...r.tasks }, sus: [...r.sus], notes: r.notes };
}

function loadData(): Data {
  const base: Data = Object.fromEntries(TESTERS.map((t, i) => [t, recordedSession(i)]));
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

/** Display a stored value, translating it only if it is still an untouched English default. */
function useShow() {
  const { lang } = useLang();
  return (v: string) => (lang === "zh" && DEFAULT_ZH[v] ? DEFAULT_ZH[v] : v);
}

export default function Testing() {
  const { t } = useLang();
  const show = useShow();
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
  const patchTester = (tt: string, p: Partial<Session>) => setData((d) => ({ ...d, [tt]: { ...d[tt], ...p } }));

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
          {t("PawNeighbor · Evaluator", "PawNeighbor · 评估者")}: {EVALUATOR} · {t("Prototype", "原型")}:{" "}
          <Link to="/" className="font-semibold text-primary-pressed hover:underline">
            zhan0891.github.io/pawneighbor
          </Link>
        </>
      }
    >
      {/* ------------------------------------------------------------------ */}
      <Section title="1. Usability test plan" sub={t(undefined, "可用性测试计划")}>
        <dl className="grid gap-x-6 gap-y-3 rounded-card border border-line bg-surface p-5 text-body sm:grid-cols-[140px_1fr]">
          <dt className="font-bold">{t("Project name", "项目名称")}</dt>
          <dd>{t("PawNeighbor — a local pet care marketplace (Ottawa)", "PawNeighbor —— 本地宠物照护服务平台（渥太华）")}</dd>
          <dt className="font-bold">{t("Purpose", "测试目的")}</dt>
          <dd>
            {t(
              "Check whether busy pet owners can find and book a trusted sitter, understand the total price, ask a sitter a question, and find the photo update.",
              "检验忙碌的宠物主人能否找到并预约一位可信赖的保姆、看懂总价、向保姆提问，并找到照片动态。",
            )}
          </dd>
          <dt className="font-bold">{t("Devices", "设备")}</dt>
          <dd>
            {t(
              "Smartphone (participant’s or evaluator’s) with the prototype link open in the browser; laptop for screen recording and notes.",
              "智能手机（参与者或评估者的），在浏览器中打开原型链接；笔记本电脑用于录屏和记录。",
            )}
          </dd>
          <dt className="font-bold">{t("Sessions", "测试场次")}</dt>
          <dd>{t("5 participants (2 classmates + 3 pet owners outside class) · about 20 minutes each · think-aloud.", "5 位参与者（2 位同学 + 3 位班外的宠物主人）· 每场约 20 分钟 · 出声思考法。")}</dd>
          <dt className="font-bold">{t("Roles", "角色")}</dt>
          <dd>
            {t(`One person (${EVALUATOR}) takes all roles: facilitator, note-taker and recorder.`, `由一人（${EVALUATOR}）担任所有角色：主持、记录和录屏。`)}
          </dd>
        </dl>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {SCENARIOS.map((s) => (
            <div key={s.id} className="rounded-card border border-line bg-surface p-5">
              <h3 className="text-h5 font-bold">{t(s.title, s.titleZh)}</h3>
              <p className="mt-2 text-body text-muted italic">“{t(s.story, s.storyZh)}”</p>
              <ol className="mt-3 space-y-1 text-body">
                {s.tasks.map((k) => (
                  <li key={k.id}>
                    <span className="font-semibold">{k.id.toUpperCase()}</span> {t(k.text, k.textZh)}
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        <h3 className="mt-6 mb-2 text-h5 font-bold">{t("Participants", "参与者")}</h3>
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[640px] text-left text-label">
            <thead className="bg-bg">
              <tr>
                <th className="px-3 py-2 font-semibold">{t("Participant", "参与者")}</th>
                <th className="px-3 py-2 font-semibold">{t("Type", "类型")}</th>
                <th className="px-3 py-2 font-semibold">{t("Location", "地点")}</th>
                <th className="px-3 py-2 font-semibold">{t("Schedule (date / time)", "时间安排（日期 / 时间）")}</th>
              </tr>
            </thead>
            <tbody>
              {TESTERS.map((tt) => (
                <tr key={tt} className="border-t border-line">
                  <th scope="row" className="px-3 py-2 font-semibold">
                    {tt}
                  </th>
                  <td className="px-3 py-2">
                    <CellInput label={t(`${tt} type`, `${tt} 类型`)} value={show(data[tt].type)} onChange={(v) => patchTester(tt, { type: v })} />
                  </td>
                  <td className="px-3 py-2">
                    <CellInput label={t(`${tt} location`, `${tt} 地点`)} value={show(data[tt].location)} onChange={(v) => patchTester(tt, { location: v })} />
                  </td>
                  <td className="px-3 py-2">
                    <CellInput
                      label={t(`${tt} schedule`, `${tt} 时间安排`)}
                      value={data[tt].schedule}
                      placeholder={t("e.g. Dec 10 · 7:00 pm", "例如 12 月 10 日 · 19:00")}
                      onChange={(v) => patchTester(tt, { schedule: v })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-caption text-muted">
          {t("Participants are shown as Tester 1–5 only (as promised in the NDA). Real names are kept privately.", "参与者只以 Tester 1–5 显示（与保密协议的承诺一致），真实姓名另行私下保存。")}
        </p>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section title="2. Interview script" sub={t(undefined, "访谈脚本")}>
        <div className="grid gap-4 md:grid-cols-2">
          <ScriptCard title={t("Introduction", "开场介绍")}>
            <Say>
              {t(
                "Hello, thank you for joining me. May I have your name, please? My name is Viggo and I’m a student at Algonquin College. I’m asking people to try a mobile app I’m working on, so I can see whether it works as intended. The session takes about twenty minutes.",
                "你好，谢谢你来参加。请问怎么称呼你？我叫 Viggo，是 Algonquin College 的学生。我正在请大家试用我设计的一个手机 App，看看它是否好用。整个过程大约二十分钟。",
              )}
            </Say>
            <Say>
              {t(
                "The app is PawNeighbor: it helps busy pet owners find a trusted sitter nearby. Please imagine you are Maya — you work full time and have a cat and a small dog. We’re testing the app, not you. Please think out loud as you go.",
                "这个 App 叫 PawNeighbor，帮助忙碌的宠物主人在附近找到可信赖的保姆。请想象你是 Maya——全职上班，养了一只猫和一只小狗。我们测试的是 App，不是你。操作时请把你的想法说出来。",
              )}
            </Say>
            <Checklist items={[t("Have them sign the NDA (section 3, on this laptop)", "请参与者签署保密协议（第 3 部分，在这台电脑上）"), t("While they sign it, START the screen recorder", "在对方签署时，开始录屏")]} />
            <Say>{t("Do you have any questions so far?", "到目前为止，你有什么问题吗？")}</Say>
          </ScriptCard>

          <ScriptCard title={t("The questions", "背景问题")}>
            <ol className="list-decimal space-y-1 pl-5">
              <li>{t("What do you do, and roughly what age range are you in?", "你是做什么的？大概在哪个年龄段？")}</li>
              <li>{t("Do you have pets? Who looks after them when you’re busy or away?", "你养宠物吗？你忙或不在家时，谁来照顾它们？")}</li>
              <li>{t("How comfortable are you with mobile apps? Phone or computer for finding services?", "你用手机 App 熟练吗？找服务时用手机还是电脑？")}</li>
              <li>{t("Have you ever used an app to book a pet sitter or a similar service?", "你用过 App 预约宠物保姆或类似的服务吗？")}</li>
            </ol>
            <h4 className="mt-4 font-bold">{t("The first screen tour", "首页第一印象")}</h4>
            <Say>
              {t(
                "Please just look at this screen for a moment. What do you think this app is? What could you do here? Who is it for? Don’t tap anything yet.",
                "请先看一下这个页面，先不要点。你觉得这是个什么 App？在这里可以做什么？它是给谁用的？",
              )}
            </Say>
          </ScriptCard>

          <ScriptCard title={t("The tasks", "任务")}>
            <Say>{t("Thanks. Now I’ll read you a short scenario and ask you to try a few things. Remember to think out loud.", "谢谢。接下来我会读一个简短的场景，请你试着完成几件事。记得把想法说出来。")}</Say>
            <Checklist
              items={[
                t("Hand the participant the first scenario and read it aloud", "把第一个场景交给参与者，并大声读出来"),
                t("Let them continue until it stops being useful or they become very frustrated", "让对方继续操作，直到已经没有收获或对方非常沮丧为止"),
                t("Repeat for each task, then Scenario 2, or until time runs out", "每个任务重复这个过程，然后进行场景 2，或直到时间用完"),
              ]}
            />
            <p className="text-label text-muted">
              {t("If they ask for help: “What would you try?” · If stuck: “Where would you tap?”", "如果对方求助：「你会试试什么？」· 如果卡住：「你会点哪里？」")}
            </p>
          </ScriptCard>

          <ScriptCard title={t("Probing & wrapping up", "追问与收尾")}>
            <Say>{t("Thanks, that was very helpful.", "谢谢，这很有帮助。")}</Say>
            <Checklist
              items={[
                t("Probe anything to follow up on (“I noticed you… can you tell me more?”)", "追问想深入了解的地方（「我注意到你……能多说一点吗？」）"),
                t("Ask them to fill in the SUS questionnaire (section 3)", "请对方填写 SUS 问卷（第 3 部分）"),
              ]}
            />
            <Say>
              {t(
                "What was the most confusing part? Would you trust this app with your pets and your home key? Do you have any questions for me?",
                "哪个部分最让你困惑？你会放心用这个 App 把宠物和家门钥匙交给别人吗？你还有什么问题想问我吗？",
              )}
            </Say>
            <Checklist items={[t("Stop the screen recorder and save the file", "停止录屏并保存文件"), t("Thank them", "向对方道谢")]} />
          </ScriptCard>
        </div>
        <details className="mt-4 rounded-card border border-line bg-surface p-5 text-body">
          <summary className="cursor-pointer font-bold">{t("NDA text (for the Google Form)", "保密协议文字（用于 Google 表单）")}</summary>
          <p className="mt-3">
            {t(
              "You are testing a student prototype for MAD9034 at Algonquin College. The session may be recorded. Your answers are used only for this course project and reported as “Tester 1–5”, never by name. Please keep the prototype confidential. You can stop at any time.",
              "你正在测试 Algonquin College MAD9034 课程的学生原型。测试过程可能会录屏。你的回答只用于本课程项目，并以「Tester 1–5」的形式呈现，不会使用你的名字。请对原型内容保密。你可以随时停止。",
            )}
          </p>
          <p className="mt-2 text-label text-muted">
            {t("Fields: name · age range · ☐ I agree to keep it confidential · ☐ I agree to be recorded · date", "表单项：姓名 · 年龄段 · ☐ 我同意保密 · ☐ 我同意被录屏 · 日期")}
          </p>
        </details>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section title="3. User testing form & SUS" sub={t(undefined, "用户测试记录表与 SUS 问卷")}>
        <div className="print:hidden">
          <div role="tablist" aria-label={t("Participant", "参与者")} className="flex flex-wrap gap-2">
            {TESTERS.map((tt) => {
              const done = TASKS.filter((k) => data[tt].tasks[k.id].result).length;
              return (
                <button
                  key={tt}
                  role="tab"
                  aria-selected={active === tt}
                  onClick={() => setActive(tt)}
                  className={cx(
                    "min-h-11 rounded-full border-[1.5px] px-4 text-label font-semibold transition-colors",
                    active === tt ? "border-primary bg-primary text-white" : "border-line bg-surface hover:border-primary/50",
                  )}
                >
                  {tt}
                  <span className={cx("ml-2 text-caption", active === tt ? "text-white/85" : "text-muted")}>
                    {done}/{TASKS.length}
                  </span>
                </button>
              );
            })}
          </div>

          <NdaBlock key={active} tester={active} nda={session.nda ?? null} onSign={(nda) => patch((s) => ({ ...s, nda }))} />

          <div className="mt-4 rounded-card border border-line bg-surface p-5">
            <div className="flex flex-wrap items-baseline gap-x-8 gap-y-1 text-label">
              <span>
                <span className="text-muted">{t("Test user", "测试者")}</span> <strong>{active}</strong> · {show(session.type)}
              </span>
              <span>
                <span className="text-muted">{t("Test date", "测试日期")}</span> <strong>{session.schedule || "—"}</strong>
              </span>
              <span>
                <span className="text-muted">{t("Evaluator", "评估者")}</span> <strong>{EVALUATOR}</strong>
              </span>
            </div>

            {SCENARIOS.map((s) => (
              <div key={s.id} className="mt-5">
                <h3 className="mb-2 text-h6 font-bold">{t(s.title, s.titleZh)}</h3>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] text-left text-label">
                    <thead className="bg-bg">
                      <tr>
                        <th className="w-[22%] px-3 py-2 font-semibold">{t("Task", "任务")}</th>
                        <th className="w-[14%] px-3 py-2 font-semibold">{t("Time", "用时")}</th>
                        <th className="px-3 py-2 font-semibold">{t("Behaviors", "行为")}</th>
                        <th className="px-3 py-2 font-semibold">{t("User’s thoughts", "用户的想法")}</th>
                        <th className="w-[16%] px-3 py-2 font-semibold">{t("Success / Fail", "成功 / 失败")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {s.tasks.map((k) => (
                        <TaskRow key={`${active}-${k.id}`} task={k} rec={session.tasks[k.id]} onChange={(p) => patchTask(k.id, p)} />
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            <label className="mt-5 block text-label font-semibold" htmlFor="notes">
              {t("Other notes (first-screen reaction, probing answers)", "其他备注（首页第一印象、追问的回答）")}
            </label>
            <TextArea id="notes" className="mt-1.5 min-h-20" value={session.notes} onChange={(e) => patch((s) => ({ ...s, notes: e.target.value }))} />
          </div>

          <Sus sus={session.sus} onChange={(i, v) => patch((s) => ({ ...s, sus: s.sus.map((x, j) => (j === i ? v : x)) }))} tester={active} />
        </div>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section title="4. Results summary" sub={t(undefined, "结果汇总")}>
        <Summary data={data} />
        <div className="mt-4 flex flex-wrap gap-3 print:hidden">
          <Button variant="secondary" icon={<Download className="size-4" aria-hidden />} onClick={download}>
            {t("Download results (backup)", "下载结果（备份）")}
          </Button>
          <ClearButton
            label={t(`Clear ${active}`, `清空 ${active}`)}
            confirmLabel={t("Tap again to confirm", "再点一次确认")}
            onConfirm={() => setData((d) => ({ ...d, [active]: { ...emptySession(TESTERS.indexOf(active)), type: d[active].type, location: d[active].location, schedule: d[active].schedule } }))}
          />
        </div>
        <p className="mt-2 text-caption text-muted">
          {t("Results are saved automatically in this browser only. “Reset demo data” in the app does not erase them.", "结果只自动保存在当前浏览器中。App 里的「Reset demo data」不会清除这些记录。")}
        </p>
      </Section>
    </DocPage>
  );
}

// ---------------------------------------------------------------------------
function TaskRow({ task, rec, onChange }: { task: { id: string; text: string; textZh: string }; rec: TaskRecord; onChange: (p: Partial<TaskRecord>) => void }) {
  const { t } = useLang();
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
        <span className="font-semibold">{task.id.toUpperCase()}</span> {t(task.text, task.textZh)}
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
            aria-label={running != null ? t(`Stop timer for ${task.id}`, `停止 ${task.id} 计时`) : t(`Start timer for ${task.id}`, `开始 ${task.id} 计时`)}
            className={cx("flex size-9 items-center justify-center rounded-full", running != null ? "bg-error text-white" : "bg-secondary text-primary-pressed hover:bg-secondary-strong")}
          >
            {running != null ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </button>
        </div>
      </td>
      <td className="px-3 py-2">
        <AutoText label={`${task.id} behaviors`} value={rec.behaviors} placeholder={t("What they did", "对方做了什么")} onChange={(v) => onChange({ behaviors: v })} />
      </td>
      <td className="px-3 py-2">
        <AutoText label={`${task.id} thoughts`} value={rec.thoughts} placeholder={t("What they said", "对方说了什么")} onChange={(v) => onChange({ thoughts: v })} />
      </td>
      <td className="px-3 py-2">
        <div role="radiogroup" aria-label={`${task.id} result`} className="flex flex-col gap-1">
          {(
            [
              ["success", "Success", "成功", "bg-success-soft text-success border-success"],
              ["help", "With help", "需要帮助", "bg-warning-soft text-warning border-warning"],
              ["fail", "Fail", "失败", "bg-error-soft text-error border-error"],
            ] as const
          ).map(([v, en, zh, on]) => (
            <button
              key={v}
              type="button"
              role="radio"
              aria-checked={rec.result === v}
              onClick={() => onChange({ result: rec.result === v ? "" : v })}
              className={cx("rounded-full border-[1.5px] px-2.5 py-1 text-caption font-semibold", rec.result === v ? on : "border-line text-muted hover:border-ink/30")}
            >
              {t(en, zh)}
            </button>
          ))}
        </div>
      </td>
    </tr>
  );
}

function Sus({ sus, onChange, tester }: { sus: (number | null)[]; onChange: (i: number, v: number) => void; tester: string }) {
  const { t } = useLang();
  const score = susScore(sus);
  const answered = sus.filter((v) => v != null).length;
  return (
    <div className="mt-4 rounded-card border border-line bg-surface p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-h5 font-bold">{t(`SUS questionnaire — ${tester} fills this in`, `SUS 问卷 —— 由 ${tester} 填写`)}</h3>
        <p className="text-label">
          {t("Score", "得分")}:{" "}
          <strong className="text-h5 text-primary-pressed">{score == null ? t(`${answered}/10 answered`, `已答 ${answered}/10`) : `${score} / 100`}</strong>
        </p>
      </div>
      <p className="mt-1 text-caption text-muted">{t("1 = Strongly disagree · 5 = Strongly agree", "1 = 非常不同意 · 5 = 非常同意")}</p>
      <ol className="mt-3 divide-y divide-line">
        {SUS_ITEMS.map((q, i) => (
          <li key={q} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-body">
              {i + 1}. {t(q, SUS_ITEMS_ZH[i])}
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
  const { t } = useLang();
  const show = useShow();
  const rows = TESTERS.map((tt) => {
    const recs = TASKS.map((k) => data[tt].tasks[k.id]);
    const times = recs.map((r) => toSeconds(r.time)).filter((n): n is number => n != null);
    return {
      t: tt,
      type: data[tt].type,
      success: recs.filter((r) => r.result === "success").length,
      help: recs.filter((r) => r.result === "help").length,
      fail: recs.filter((r) => r.result === "fail").length,
      done: recs.filter((r) => r.result).length,
      total: times.length ? times.reduce((a, b) => a + b, 0) : null,
      sus: susScore(data[tt].sus),
      nda: !!data[tt].nda,
    };
  });
  const tested = rows.filter((r) => r.done > 0 || r.sus != null);
  const susVals = rows.map((r) => r.sus).filter((n): n is number => n != null);
  const avgSus = susVals.length ? Math.round((susVals.reduce((a, b) => a + b, 0) / susVals.length) * 10) / 10 : null;
  const perTask = TASKS.map((k) => {
    const res = TESTERS.map((tt) => data[tt].tasks[k.id].result).filter(Boolean);
    return { k, n: res.length, ok: res.filter((r) => r === "success").length };
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={t("Participants tested", "已测试人数")} value={`${tested.length} / 5`} />
        <Stat label={t("Tasks completed without help", "无需帮助完成的任务")} value={`${rows.reduce((a, r) => a + r.success, 0)} / ${rows.reduce((a, r) => a + r.done, 0)}`} />
        <Stat label={t("Average SUS score", "SUS 平均分")} value={avgSus == null ? "—" : `${avgSus} / 100`} />
      </div>
      <div className="overflow-x-auto rounded-card border border-line bg-surface">
        <table className="w-full min-w-[640px] text-left text-label">
          <thead className="bg-bg">
            <tr>
              {[
                t("Participant", "参与者"),
                t("Type", "类型"),
                "NDA",
                t("Success", "成功"),
                t("With help", "需要帮助"),
                t("Fail", "失败"),
                t("Total time", "总用时"),
                "SUS",
              ].map((h) => (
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
                <td className="px-3 py-2 text-muted">{show(r.type)}</td>
                <td className="px-3 py-2">{r.nda ? <span className="font-semibold text-success">✓</span> : "—"}</td>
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
              <th className="px-3 py-2 font-semibold">{t("Task", "任务")}</th>
              <th className="px-3 py-2 font-semibold">{t("Completed without help", "无需帮助完成")}</th>
            </tr>
          </thead>
          <tbody>
            {perTask.map(({ k, n, ok }) => (
              <tr key={k.id} className="border-t border-line">
                <td className="px-3 py-2">
                  <span className="font-semibold">{k.id.toUpperCase()}</span> {t(k.text, k.textZh)}
                </td>
                <td className="px-3 py-2">{n ? t(`${ok} of ${n}`, `${n} 人中 ${ok} 人`) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
/** Section heading keeps the English title (used by tests); in Chinese a translation is shown beside it. */
function Section({ title, sub, children }: { title: string; sub?: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-h3 font-extrabold">
        {title}
        {sub && <span className="ml-2 text-h5 font-bold text-muted">{sub}</span>}
      </h2>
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
      {items.map((x) => (
        <li key={x}>
          <label className="flex cursor-pointer items-start gap-2.5 text-label">
            <input type="checkbox" className="mt-0.5 size-4 accent-primary" />
            {x}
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

function ClearButton({ label, confirmLabel, onConfirm }: { label: string; confirmLabel: string; onConfirm: () => void }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const x = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(x);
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
      {armed ? confirmLabel : label}
    </Button>
  );
}

// ---------------------------------------------------------------------------
// NDA signed on the evaluator's laptop. Kept only in this browser (and in the downloaded
// backup); the summary and the presentation show only "Tester n" and a tick.
const AGE_RANGES = ["18–24", "25–34", "35–44", "45–54", "55+"];

function NdaBlock({ tester, nda, onSign }: { tester: string; nda: NdaRecord | null; onSign: (n: NdaRecord | null) => void }) {
  const { t, lang } = useLang();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [confidential, setConfidential] = useState(false);
  const [recording, setRecording] = useState(false);
  const [understand, setUnderstand] = useState(false);
  const [signature, setSignature] = useState("");

  if (nda) {
    const when = new Date(nda.signedAt).toLocaleString(lang === "zh" ? "zh-CN" : "en-CA", { dateStyle: "medium", timeStyle: "short" });
    return (
      <div className="mt-4 flex flex-wrap items-center gap-3 rounded-card border border-success/40 bg-success-soft/50 px-5 py-3">
        <span className="flex size-8 items-center justify-center rounded-full bg-success text-white">
          <Check className="size-4" strokeWidth={3} aria-hidden />
        </span>
        <p className="text-label">
          <strong>{t("NDA signed", "保密协议已签署")}</strong> · {nda.name} · {when} · {nda.recording ? t("recording OK", "同意录屏") : t("no recording", "不录屏")}
        </p>
        <img src={nda.signature} alt={t(`Signature of ${tester}`, `${tester} 的签名`)} className="h-10 rounded bg-white px-2" />
        <button type="button" onClick={() => onSign(null)} className="ml-auto text-label font-semibold text-muted underline hover:text-error">
          {t("Remove", "撤销")}
        </button>
      </div>
    );
  }

  const ready = name.trim().length > 1 && age && confidential && understand && signature;
  return (
    <section aria-labelledby="nda-h" className="mt-4 rounded-card border-2 border-dashed border-primary/40 bg-surface p-5">
      <h3 id="nda-h" className="text-h5 font-bold">
        {t(`Step 1 · NDA — ${tester} signs here`, `第 1 步 · 保密协议——${tester} 在这里签署`)}
      </h3>
      <p className="mt-2 max-w-3xl rounded-[12px] bg-bg p-3.5 text-body">
        {t(
          "You are testing PawNeighbor, a student prototype for MAD9034 at Algonquin College. The session takes about 20 minutes and may be screen-recorded. Your answers are used only for this course project and reported as “Tester 1–5”, never by name. The prototype is unreleased student work — please keep it confidential. Taking part is voluntary and you can stop at any time.",
          "你正在测试 PawNeighbor——Algonquin College MAD9034 课程的学生原型。测试约 20 分钟，可能会录屏。你的回答只用于本课程项目，并以「Tester 1–5」呈现，不会使用你的名字。原型是未公开的学生作品，请保密。参与是自愿的，你可以随时停止。",
        )}
      </p>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <label className="text-label font-semibold" htmlFor="nda-name">
            {t("Full name", "姓名")}
          </label>
          <input
            id="nda-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
            className="min-h-11 rounded-field border-[1.5px] border-line-strong bg-surface px-3.5 focus:border-primary focus:ring-4 focus:ring-primary/15 focus:outline-none"
          />
          <p className="text-label font-semibold">{t("Age range", "年龄段")}</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={t("Age range", "年龄段")}>
            {AGE_RANGES.map((a) => (
              <button
                key={a}
                type="button"
                role="radio"
                aria-checked={age === a}
                onClick={() => setAge(a)}
                className={cx("min-h-10 rounded-full border-[1.5px] px-3.5 text-label font-semibold", age === a ? "border-primary bg-secondary text-primary-pressed" : "border-line hover:border-primary/50")}
              >
                {a}
              </button>
            ))}
          </div>
          <div className="mt-1 flex flex-col gap-2 text-label">
            <Agree checked={confidential} onChange={setConfidential} label={t("I agree to keep the prototype and its details confidential. (required)", "我同意对原型及其内容保密。（必选）")} />
            <Agree checked={understand} onChange={setUnderstand} label={t("I understand my answers are used only for this course project and I can stop at any time. (required)", "我了解我的回答只用于本课程项目，并且我可以随时停止。（必选）")} />
            <Agree checked={recording} onChange={setRecording} label={t("I agree to the screen and my voice being recorded. (optional)", "我同意录制屏幕和声音。（可选）")} />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <p className="text-label font-semibold">{t("Signature", "签名")}</p>
          <SignaturePad value={signature} onChange={setSignature} />
          <p className="text-caption text-muted">
            {t("Date", "日期")}: {new Date().toLocaleDateString(lang === "zh" ? "zh-CN" : "en-CA", { dateStyle: "long" })}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          disabled={!ready}
          onClick={() => onSign({ name: name.trim(), age, confidential, recording, understand, signature, signedAt: new Date().toISOString() })}
          icon={<Check className="size-4" aria-hidden />}
        >
          {t("Sign NDA", "签署保密协议")}
        </Button>
        {!ready && <span className="text-caption text-muted">{t("Name, age range, both required boxes and a signature are needed.", "需要填写姓名、年龄段，勾选两个必选项，并签名。")}</span>}
      </div>
      <p className="mt-3 text-caption text-muted">
        {t(
          "Stored only in this browser and in your downloaded backup. Names never appear in the summary or the presentation.",
          "只保存在这个浏览器和你下载的备份文件里。姓名不会出现在汇总或期末展示中。",
        )}
      </p>
    </section>
  );
}

function Agree({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-[18px] shrink-0 accent-primary" />
      {label}
    </label>
  );
}

function SignaturePad({ value, onChange }: { value: string; onChange: (dataUrl: string) => void }) {
  const { t } = useLang();
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const dirty = useRef(false);

  useEffect(() => {
    const c = canvas.current!;
    const ratio = window.devicePixelRatio || 1;
    c.width = c.offsetWidth * ratio;
    c.height = c.offsetHeight * ratio;
    const ctx = c.getContext("2d")!;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#16201D";
  }, []);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top] as const;
  };

  return (
    <div>
      <canvas
        ref={canvas}
        aria-label={t("Signature pad — draw with a finger, pen or mouse", "签名板——用手指、触控笔或鼠标书写")}
        role="img"
        className="h-40 w-full touch-none rounded-field border-[1.5px] border-line-strong bg-white"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drawing.current = true;
          const ctx = e.currentTarget.getContext("2d")!;
          const [x, y] = point(e);
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 0.1, y + 0.1);
          ctx.stroke();
        }}
        onPointerMove={(e) => {
          if (!drawing.current) return;
          const ctx = e.currentTarget.getContext("2d")!;
          const [x, y] = point(e);
          ctx.lineTo(x, y);
          ctx.stroke();
          dirty.current = true;
        }}
        onPointerUp={(e) => {
          drawing.current = false;
          if (dirty.current) onChange(e.currentTarget.toDataURL("image/png"));
        }}
      />
      <div className="mt-1.5 flex items-center justify-between text-caption">
        <span className={value ? "font-semibold text-success" : "text-muted"}>{value ? t("Signed ✓", "已签名 ✓") : t("Sign in the box above", "请在上方框内签名")}</span>
        <button
          type="button"
          onClick={() => {
            const c = canvas.current!;
            c.getContext("2d")!.clearRect(0, 0, c.width, c.height);
            dirty.current = false;
            onChange("");
          }}
          className="font-semibold text-primary-pressed underline"
        >
          {t("Clear", "清除")}
        </button>
      </div>
    </div>
  );
}
