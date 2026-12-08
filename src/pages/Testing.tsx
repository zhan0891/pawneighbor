import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { Check, CheckCircle2, CircleAlert, CircleX } from "lucide-react";
import { DocPage } from "../components/layout";
import { cx } from "../components/ui";
import { useLang } from "../lib/i18n";
import { TEST_RESULTS, susScoreOf, type RecordedSession, type Result } from "../data/test-results";

// Assignment 7/8 usability testing — read-only report that follows the course templates:
// Test Plan · Interview Script · NDA · User Testing Form (one per participant) + SUS · Summary.
// Results come from src/data/test-results.ts; participants appear only as Tester 1–5.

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


const RESULT_STYLE: Record<Result, { en: string; zh: string; cls: string; Icon: typeof Check }> = {
  success: { en: "Success", zh: "成功", cls: "bg-success-soft text-success", Icon: CheckCircle2 },
  help: { en: "With help", zh: "需要帮助", cls: "bg-warning-soft text-warning", Icon: CircleAlert },
  fail: { en: "Fail", zh: "失败", cls: "bg-error-soft text-error", Icon: CircleX },
};

const toSeconds = (t: string) => {
  const m = t.trim().match(/^(\d+):(\d{1,2})$/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : 0;
};
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;
const taskIds = TASKS.map((k) => k.id) as (keyof RecordedSession["tasks"])[];

export default function Testing() {
  const { t } = useLang();
  const [active, setActive] = useState(TEST_RESULTS[0].id);
  const session = TEST_RESULTS.find((r) => r.id === active)!;
  const typeLabel = (r: RecordedSession) => (r.type === "Classmate" ? t("Classmate", "同学") : t("Not classmate", "非同学"));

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
          <dd>{t("Smartphone with the prototype open in the browser; laptop for screen recording and notes.", "在浏览器中打开原型的智能手机；笔记本电脑用于录屏和记录。")}</dd>
          <dt className="font-bold">{t("Sessions", "测试场次")}</dt>
          <dd>{t("5 participants (2 classmates + 3 people outside class) · about 20 minutes each · think-aloud.", "5 位参与者（2 位同学 + 3 位班外人士）· 每场约 20 分钟 · 出声思考法。")}</dd>
          <dt className="font-bold">{t("Roles", "角色")}</dt>
          <dd>{t(`One person (${EVALUATOR}) took all roles: facilitator, note-taker and recorder.`, `由一人（${EVALUATOR}）担任所有角色：主持、记录和录屏。`)}</dd>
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
          <table className="w-full min-w-[420px] text-left text-label">
            <thead className="bg-bg">
              <tr>
                <th className="px-3 py-2 font-semibold">{t("Participant", "参与者")}</th>
                <th className="px-3 py-2 font-semibold">{t("Type", "类型")}</th>
                <th className="px-3 py-2 font-semibold">{t("Assignment", "作业")}</th>
              </tr>
            </thead>
            <tbody>
              {TEST_RESULTS.map((r) => (
                <tr key={r.id} className="border-t border-line">
                  <th scope="row" className="px-3 py-2 font-semibold">
                    {r.id}
                  </th>
                  <td className="px-3 py-2">{typeLabel(r)}</td>
                  <td className="px-3 py-2 text-muted">{r.type === "Classmate" ? t("A7 · classmate test", "第 7 次 · 同学测试") : t("A8 · real-user validation", "第 8 次 · 真实用户验证")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-caption text-muted">
          {t("Participants are shown as Tester 1–5 only (as promised in the NDA).", "参与者只以 Tester 1–5 显示（与保密协议的承诺一致）。")}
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
            <Steps items={[t("Have them sign the NDA", "请参与者签署保密协议"), t("While they sign it, start the screen recorder", "在对方签署时，开始录屏")]} />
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
            <Steps
              items={[
                t("Read the first scenario aloud", "大声读出第一个场景"),
                t("Let them continue until it stops being useful or they become very frustrated", "让对方继续操作，直到已经没有收获或对方非常沮丧为止"),
                t("Repeat for each task, then Scenario 2", "每个任务重复这个过程，然后进行场景 2"),
              ]}
            />
            <p className="text-label text-muted">
              {t("If they ask for help: “What would you try?” · If stuck: “Where would you tap?”", "如果对方求助：「你会试试什么？」· 如果卡住：「你会点哪里？」")}
            </p>
          </ScriptCard>

          <ScriptCard title={t("Probing & wrapping up", "追问与收尾")}>
            <Say>{t("Thanks, that was very helpful.", "谢谢，这很有帮助。")}</Say>
            <Steps items={[t("Probe anything to follow up on (“I noticed you… can you tell me more?”)", "追问想深入了解的地方（「我注意到你……能多说一点吗？」）"), t("Ask them to fill in the SUS questionnaire", "请对方填写 SUS 问卷")]} />
            <Say>
              {t(
                "What was the most confusing part? Would you trust this app with your pets and your home key? Do you have any questions for me?",
                "哪个部分最让你困惑？你会放心用这个 App 把宠物和家门钥匙交给别人吗？你还有什么问题想问我吗？",
              )}
            </Say>
            <Steps items={[t("Stop the screen recorder and save the file", "停止录屏并保存文件"), t("Thank them", "向对方道谢")]} />
          </ScriptCard>
        </div>

        <div className="mt-4 rounded-card border border-line bg-surface p-5 text-body">
          <h3 className="text-h5 font-bold">{t("NDA — consent & confidentiality", "保密协议——同意与保密")}</h3>
          <p className="mt-2">
            {t(
              "You are testing PawNeighbor, a student prototype for MAD9034 at Algonquin College. The session takes about 20 minutes and may be screen-recorded. Your answers are used only for this course project and reported as “Tester 1–5”, never by name. The prototype is unreleased student work — please keep it confidential. Taking part is voluntary and you can stop at any time.",
              "你正在测试 PawNeighbor——Algonquin College MAD9034 课程的学生原型。测试约 20 分钟，可能会录屏。你的回答只用于本课程项目，并以「Tester 1–5」呈现，不会使用你的名字。原型是未公开的学生作品，请保密。参与是自愿的，你可以随时停止。",
            )}
          </p>
          <p className="mt-2 text-label text-muted">
            {t(
              "Fields: full name · age range · ☐ I agree to keep it confidential (required) · ☐ I understand how my answers are used (required) · ☐ I agree to be recorded (optional) · signature · date",
              "表单项：姓名 · 年龄段 · ☐ 我同意保密（必选）· ☐ 我了解回答的用途（必选）· ☐ 我同意录屏（可选）· 签名 · 日期",
            )}
          </p>
        </div>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section title="3. User testing form & SUS" sub={t(undefined, "用户测试记录表与 SUS 问卷")}>
        <div role="tablist" aria-label={t("Participant", "参与者")} className="flex flex-wrap gap-2">
          {TEST_RESULTS.map((r) => (
            <button
              key={r.id}
              role="tab"
              aria-selected={active === r.id}
              onClick={() => setActive(r.id)}
              className={cx(
                "min-h-11 rounded-full border-[1.5px] px-4 text-label font-semibold transition-colors",
                active === r.id ? "border-primary bg-primary text-white" : "border-line bg-surface hover:border-primary/50",
              )}
            >
              {r.id}
              <span className={cx("ml-2 text-caption", active === r.id ? "text-white/85" : "text-muted")}>SUS {susScoreOf(r.sus)}</span>
            </button>
          ))}
        </div>

        <div className="mt-4 rounded-card border border-line bg-surface p-5" role="tabpanel" aria-label={active}>
          <div className="flex flex-wrap items-baseline gap-x-8 gap-y-1 text-label">
            <span>
              <span className="text-muted">{t("Test user", "测试者")}</span> <strong>{session.id}</strong> · {typeLabel(session)}
            </span>
            <span>
              <span className="text-muted">{t("Evaluator", "评估者")}</span> <strong>{EVALUATOR}</strong>
            </span>
          </div>

          {SCENARIOS.map((s) => (
            <div key={s.id} className="mt-5">
              <h3 className="mb-2 text-h6 font-bold">{t(s.title, s.titleZh)}</h3>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-label">
                  <thead className="bg-bg">
                    <tr>
                      <th className="w-[24%] px-3 py-2 font-semibold">{t("Task", "任务")}</th>
                      <th className="w-[8%] px-3 py-2 font-semibold">{t("Time", "用时")}</th>
                      <th className="px-3 py-2 font-semibold">{t("Behaviors", "行为")}</th>
                      <th className="px-3 py-2 font-semibold">{t("User’s thoughts", "用户想法")}</th>
                      <th className="w-[13%] px-3 py-2 font-semibold">{t("Success / Fail", "成功 / 失败")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.tasks.map((k) => {
                      const rec = session.tasks[k.id as keyof RecordedSession["tasks"]];
                      return (
                        <tr key={k.id} className="border-t border-line align-top">
                          <td className="px-3 py-2.5">
                            <span className="font-semibold">{k.id.toUpperCase()}</span> {t(k.text, k.textZh)}
                          </td>
                          <td className="px-3 py-2.5 font-mono">{rec.time}</td>
                          <td className="px-3 py-2.5">{rec.behaviors}</td>
                          <td className="px-3 py-2.5 italic">“{rec.thoughts}”</td>
                          <td className="px-3 py-2.5">
                            <ResultBadge result={rec.result} />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}

          <div className="mt-5 rounded-[12px] bg-bg p-4">
            <p className="text-label font-bold">{t("Other notes", "其他记录")}</p>
            <p className="mt-1 text-body">{session.notes}</p>
          </div>
        </div>

        <SusTable sus={session.sus} tester={session.id} />
        <p className="mt-2 text-caption text-muted">{t("Notes and quotes are recorded in English, as said in the sessions.", "行为记录和用户原话按测试时的英文记录保留。")}</p>
      </Section>

      {/* ------------------------------------------------------------------ */}
      <Section title="4. Results summary" sub={t(undefined, "结果汇总")}>
        <Summary />
      </Section>
    </DocPage>
  );
}

// ---------------------------------------------------------------------------
function ResultBadge({ result }: { result: Result }) {
  const { t } = useLang();
  const r = RESULT_STYLE[result];
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-semibold", r.cls)}>
      <r.Icon className="size-3.5" aria-hidden /> {t(r.en, r.zh)}
    </span>
  );
}

function SusTable({ sus, tester }: { sus: number[]; tester: string }) {
  const { t } = useLang();
  return (
    <div className="mt-4 rounded-card border border-line bg-surface p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-h5 font-bold">{t(`SUS questionnaire — ${tester}`, `SUS 问卷——${tester}`)}</h3>
        <p className="text-label">
          {t("Score", "得分")}: <strong className="text-h5 text-primary-pressed">{susScoreOf(sus)} / 100</strong>
        </p>
      </div>
      <p className="mt-1 text-caption text-muted">{t("1 = Strongly disagree · 5 = Strongly agree", "1 = 非常不同意 · 5 = 非常同意")}</p>
      <ol className="mt-3 divide-y divide-line">
        {SUS_ITEMS.map((q, i) => (
          <li key={q} className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-body">
              {i + 1}. {t(q, SUS_ITEMS_ZH[i])}
            </span>
            <span className="flex shrink-0 gap-1.5" aria-label={t(`Answer: ${sus[i]}`, `回答：${sus[i]}`)}>
              {[1, 2, 3, 4, 5].map((v) => (
                <span
                  key={v}
                  aria-hidden
                  className={cx(
                    "flex size-9 items-center justify-center rounded-[10px] border-[1.5px] text-label font-bold",
                    sus[i] === v ? "border-primary bg-primary text-white" : "border-line text-muted/60",
                  )}
                >
                  {v}
                </span>
              ))}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Summary() {
  const { t } = useLang();
  const rows = TEST_RESULTS.map((r) => {
    const res = taskIds.map((id) => r.tasks[id].result);
    return {
      r,
      success: res.filter((x) => x === "success").length,
      help: res.filter((x) => x === "help").length,
      fail: res.filter((x) => x === "fail").length,
      total: taskIds.reduce((a, id) => a + toSeconds(r.tasks[id].time), 0),
      sus: susScoreOf(r.sus),
    };
  });
  const done = rows.length * taskIds.length;
  const success = rows.reduce((a, x) => a + x.success, 0);
  const avgSus = Math.round((rows.reduce((a, x) => a + x.sus, 0) / rows.length) * 10) / 10;
  const perTask = TASKS.map((k) => ({ k, ok: TEST_RESULTS.filter((r) => r.tasks[k.id as keyof RecordedSession["tasks"]].result === "success").length }));

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={t("Participants tested", "已测试人数")} value={`${rows.length} / 5`} />
        <Stat label={t("Tasks completed without help", "无需帮助完成的任务")} value={`${success} / ${done} · ${Math.round((success / done) * 1000) / 10}%`} />
        <Stat label={t("Average SUS score", "SUS 平均分")} value={`${avgSus} / 100`} />
      </div>
      <div className="overflow-x-auto rounded-card border border-line bg-surface">
        <table className="w-full min-w-[640px] text-left text-label">
          <thead className="bg-bg">
            <tr>
              {[t("Participant", "参与者"), t("Type", "类型"), t("Success", "成功"), t("With help", "需要帮助"), t("Fail", "失败"), t("Total time", "总用时"), "SUS"].map((h) => (
                <th key={h} className="px-3 py-2 font-semibold">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((x) => (
              <tr key={x.r.id} className="border-t border-line">
                <th scope="row" className="px-3 py-2 font-semibold">
                  {x.r.id}
                </th>
                <td className="px-3 py-2 text-muted">{x.r.type === "Classmate" ? t("Classmate", "同学") : t("Not classmate", "非同学")}</td>
                <td className="px-3 py-2">{x.success}</td>
                <td className="px-3 py-2">{x.help}</td>
                <td className="px-3 py-2">{x.fail}</td>
                <td className="px-3 py-2 font-mono">{fmt(x.total)}</td>
                <td className="px-3 py-2 font-semibold">{x.sus}</td>
              </tr>
            ))}
            <tr className="border-t-2 border-line bg-bg font-bold">
              <th scope="row" className="px-3 py-2">
                {t("Total / avg.", "合计 / 平均")}
              </th>
              <td className="px-3 py-2" />
              <td className="px-3 py-2">{success}</td>
              <td className="px-3 py-2">{rows.reduce((a, x) => a + x.help, 0)}</td>
              <td className="px-3 py-2">{rows.reduce((a, x) => a + x.fail, 0)}</td>
              <td className="px-3 py-2" />
              <td className="px-3 py-2">{avgSus}</td>
            </tr>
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
            {perTask.map(({ k, ok }) => (
              <tr key={k.id} className="border-t border-line">
                <td className="px-3 py-2">
                  <span className="font-semibold">{k.id.toUpperCase()}</span> {t(k.text, k.textZh)}
                </td>
                <td className={cx("px-3 py-2", ok / TEST_RESULTS.length < 0.6 && "font-bold text-warning")}>
                  {ok} / {TEST_RESULTS.length}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-label text-muted">
        {t("Findings and the resulting improvements are listed on the", "测试发现和对应的改进见")}{" "}
        <Link to="/process#usability" className="font-semibold text-primary-pressed hover:underline">
          {t("Research & process page", "研究与过程页")}
        </Link>
        .
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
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

function Steps({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5 rounded-[14px] border border-line p-3">
      {items.map((x) => (
        <li key={x} className="flex items-start gap-2.5 text-label">
          <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
          {x}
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
