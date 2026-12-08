import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, Camera, Check, Maximize, MessageCircle, NotebookPen, Search } from "lucide-react";
import { LogoMark, Wordmark } from "../components/brand";
import { Avatar, PetAvatar } from "../components/art";
import { providerById } from "../lib/mock-data";
import { useLang } from "../lib/i18n";
import { cx } from "../components/ui";
import { KEY_FINDINGS, TEST_RESULTS, susScoreOf } from "../data/test-results";
import { SiteFrame } from "../components/layout";

// Assignment 8 — Final presentation (6–8 min), built as slides inside the project.
// ← / → or Space to move, F for full screen, N for speaker notes.
// The testing slide reads the results recorded on /testing (same browser).

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;
const TASK_IDS = ["t1", "t2", "t3", "t4", "t5", "t6", "t7"] as const;

interface TestSummary {
  tested: number;
  tasksDone: number;
  tasksSuccess: number;
  help: number;
  fail: number;
  avgSus: number | null;
  perTask: { id: string; n: number; ok: number }[];
  perTester: { id: string; type: string; ok: number; sus: number }[];
}

/** Results come from the recorded data file, so the deck shows them on any computer. */
function readTests(): TestSummary {
  const all = TEST_RESULTS.flatMap((r) => TASK_IDS.map((id) => r.tasks[id].result));
  const sus = TEST_RESULTS.map((r) => susScoreOf(r.sus));
  return {
    tested: TEST_RESULTS.length,
    tasksDone: all.length,
    tasksSuccess: all.filter((x) => x === "success").length,
    help: all.filter((x) => x === "help").length,
    fail: all.filter((x) => x === "fail").length,
    avgSus: sus.length ? Math.round((sus.reduce((a, b) => a + b, 0) / sus.length) * 10) / 10 : null,
    perTask: TASK_IDS.map((id) => ({ id, n: TEST_RESULTS.length, ok: TEST_RESULTS.filter((r) => r.tasks[id].result === "success").length })),
    perTester: TEST_RESULTS.map((r) => ({ id: r.id, type: r.type, ok: TASK_IDS.filter((id) => r.tasks[id].result === "success").length, sus: susScoreOf(r.sus) })),
  };
}

export default function Presentation() {
  const { t } = useLang();
  const tests = useMemo(readTests, []);
  const slides = useSlides(tests);
  const [i, setI] = useState(() => {
    const n = Number(new URLSearchParams(location.search).get("s"));
    return Number.isInteger(n) && n >= 1 && n <= slides.length ? n - 1 : 0;
  });
  const [notes, setNotes] = useState(false);
  const stage = useRef<HTMLElement>(null);
  const toggleFullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen();
    else stage.current?.requestFullscreen?.();
  }, []);
  const go = useCallback((n: number) => setI(Math.max(0, Math.min(slides.length - 1, n))), [slides.length]);

  useEffect(() => {
    document.title = `${t("Final presentation", "期末展示")} · PawNeighbor`;
    const url = new URL(location.href);
    url.searchParams.set("s", String(i + 1));
    history.replaceState(history.state, "", url);
  }, [i, t]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest("input, textarea")) return;
      if (["ArrowRight", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        go(i + 1);
      } else if (["ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        go(i - 1);
      } else if (e.key === "Home") go(0);
      else if (e.key === "End") go(slides.length - 1);
      else if (e.key.toLowerCase() === "f") toggleFullscreen();
      else if (e.key.toLowerCase() === "n") setNotes((v) => !v);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go, slides.length, toggleFullscreen]);

  const s = slides[i];
  return (
    <SiteFrame>
    <div className="flex min-h-dvh flex-1 flex-col bg-[#E9EEEB]">
      <header className="flex items-center gap-3 px-4 py-2.5 print:hidden">
        <h1 className="text-h5 font-extrabold">{t("Final presentation", "期末展示")}</h1>
        <span className="hidden text-caption text-muted lg:inline">{t("← → to move · F full screen · N notes", "← → 翻页 · F 全屏 · N 备注")}</span>
        <span className="ml-auto text-label text-muted" aria-live="polite">
          {i + 1} / {slides.length}
        </span>
        <IconBtn label={t("Speaker notes (N)", "演讲备注（N）")} onClick={() => setNotes((v) => !v)} active={notes}>
          <NotebookPen className="size-4" aria-hidden />
        </IconBtn>
        <IconBtn label={t("Full screen (F)", "全屏（F）")} onClick={toggleFullscreen}>
          <Maximize className="size-4" aria-hidden />
        </IconBtn>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-4">
        <section
          ref={stage}
          aria-roledescription="slide"
          aria-label={`${i + 1} / ${slides.length}: ${s.title}`}
          className="relative aspect-video w-full max-w-[min(1280px,calc((100dvh-150px)*16/9))] overflow-hidden rounded-[24px] bg-surface shadow-phone fullscreen:max-w-none fullscreen:rounded-none"
        >
          <div key={i} className="absolute inset-0 flex animate-fade-up flex-col p-[4.5%] text-[clamp(11px,1.35vw,18px)]">
            {s.kicker && <p className="text-[0.8em] font-bold tracking-[0.12em] text-primary uppercase">{s.kicker}</p>}
            {s.title && !s.bare && <h1 className="mt-[0.3em] font-heading text-[2.2em] leading-[1.15] font-extrabold text-ink">{s.title}</h1>}
            <div className={cx("min-h-0 flex-1", !s.bare && "mt-[1.6em]")}>{s.body}</div>
            <div className="pointer-events-none absolute right-[3%] bottom-[3%] flex items-center gap-2 opacity-70">
              <LogoMark size={22} />
              <span className="text-[0.7em] text-muted">{i + 1}</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="flex items-center justify-center gap-3 pb-4 print:hidden">
        <IconBtn label={t("Previous slide", "上一页")} onClick={() => go(i - 1)} disabled={i === 0}>
          <ArrowLeft className="size-5" aria-hidden />
        </IconBtn>
        <div className="flex gap-1.5" role="tablist" aria-label={t("Slides", "幻灯片")}>
          {slides.map((x, n) => (
            <button
              key={n}
              role="tab"
              aria-selected={n === i}
              aria-label={`${n + 1}: ${x.title}`}
              onClick={() => go(n)}
              className={cx("h-2 rounded-full transition-all", n === i ? "w-6 bg-primary" : "w-2 bg-line-strong/40 hover:bg-line-strong")}
            />
          ))}
        </div>
        <IconBtn label={t("Next slide", "下一页")} onClick={() => go(i + 1)} disabled={i === slides.length - 1}>
          <ArrowRight className="size-5" aria-hidden />
        </IconBtn>
      </footer>

      {notes && (
        <aside className="mx-auto mb-4 w-full max-w-[1280px] rounded-card bg-ink px-5 py-4 text-body text-white print:hidden" aria-label={t("Speaker notes", "演讲备注")}>
          <p className="text-caption font-bold tracking-wide text-secondary-strong uppercase">
            {t("Speaker notes", "演讲备注")} · {s.time}
          </p>
          <p className="mt-1">{s.notes}</p>
        </aside>
      )}
    </div>
    </SiteFrame>
  );
}

function IconBtn({ label, onClick, children, disabled, active }: { label: string; onClick: () => void; children: ReactNode; disabled?: boolean; active?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={cx(
        "flex size-10 items-center justify-center rounded-full bg-surface text-ink shadow-card hover:bg-secondary disabled:opacity-40",
        active && "bg-primary text-white hover:bg-primary-hover",
      )}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
interface Slide {
  kicker?: string;
  title: string;
  body: ReactNode;
  notes: string;
  time: string;
  bare?: boolean;
}

function useSlides(tests: TestSummary): Slide[] {
  const { t } = useLang();
  const alex = providerById("alex")!;
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
  const taskName: Record<string, string> = {
    t1: t("Find a sitter tonight", "找到今晚有空的保姆"),
    t2: t("Book with care instructions", "预约并写照护说明"),
    t3: t("Say the total price", "说出总价"),
    t4: t("Find the photo update", "找到照片动态"),
    t5: t("Open a sitter’s profile", "打开保姆资料"),
    t6: t("Send a question", "发送问题"),
    t7: t("Find the reply", "找到回复"),
  };

  return [
    {
      bare: true,
      title: "PawNeighbor",
      time: "0:20",
      notes: t(
        "Hi, I’m Viggo. PawNeighbor helps busy pet owners in Ottawa find trusted care close to home. I’ll walk through how research, testing and feedback shaped it.",
        "大家好，我是 Viggo。PawNeighbor 帮助渥太华的忙碌宠物主人在附近找到可信赖的照护。我会讲研究、测试和反馈是怎么一步步塑造这个产品的。",
      ),
      body: (
        <div className="flex h-full items-center justify-between gap-[4%] rounded-[1.2em] bg-primary p-[6%] text-white">
          <div>
            <LogoMark size={96} inverted className="h-auto w-[5em]" />
            <h1 className="mt-[0.6em] text-[3.4em] leading-none">
              <Wordmark tone="light" />
            </h1>
            <p className="mt-[0.5em] text-[1.4em] text-white/90">{t("Trusted care, close to home.", "放心的照护，就在家附近。")}</p>
            <p className="mt-[2em] text-[0.95em] text-white/85">
              Viggo (Wei Zhang) · MAD9034 {t("User Experience Design", "用户体验设计")} · Algonquin College
            </p>
          </div>
          <div className="flex shrink-0 -space-x-[1em]">
            <PetAvatar kind="cat" size={150} className="h-auto w-[8em] ring-[0.3em] ring-primary" />
            <PetAvatar kind="small-dog" size={150} className="mt-[3em] h-auto w-[8em] ring-[0.3em] ring-primary" />
          </div>
        </div>
      ),
    },
    {
      kicker: t("1 · Research", "1 · 研究"),
      title: t("Pet owners need trust before convenience", "宠物主人先要信任，再谈方便"),
      time: "0:50",
      notes: t(
        "I interviewed three pet owners. All three put trust and safety first — they wanted evidence like reviews, verification and experience — and two asked for photo updates. Price mattered, but less.",
        "我访谈了三位宠物主人。三个人都把信任和安全放在第一位，想看到评价、认证和经验这类证据；两位想要照片动态。价格重要，但没那么重要。",
      ),
      body: (
        <div className="grid h-full grid-cols-3 gap-[3%]">
          {[
            ["Emily, 24", t("Cat · weekend trip", "养猫 · 周末出行"), t("“Reliability matters most. It’s even better if they have experience with cats.”", "“可靠最重要。如果有照顾猫的经验就更好了。”")],
            ["Jason, 29", t("Golden retriever · overtime", "金毛 · 经常加班"), t("“I’d feel safer if there were identity verification, and I’d prefer to meet the person first.”", "“如果有身份认证我会更放心，我也希望先见见对方。”")],
            ["Sarah, 32", t("Cat + small dog · gives a key", "猫 + 小狗 · 要交钥匙"), t("“I want photos or a short update after each visit.”", "“希望每次上门后能收到照片或简短的更新。”")],
          ].map(([who, ctx, q]) => (
            <figure key={who} className="flex flex-col rounded-[1em] bg-bg p-[1.2em]">
              <figcaption>
                <p className="text-[1.2em] font-bold">{who}</p>
                <p className="text-[0.85em] text-muted">{ctx}</p>
              </figcaption>
              <blockquote className="mt-auto border-l-[0.25em] border-primary pl-[0.8em] text-[1.05em] italic">{q}</blockquote>
            </figure>
          ))}
          <p className="col-span-3 self-end rounded-[0.8em] bg-secondary px-[1em] py-[0.7em] text-[1em] font-semibold text-primary-pressed">
            {t("Themes: trust & safety (3/3) · evidence: reviews, verification, experience (3/3) · photo updates · clear instructions", "主题：信任与安全（3/3）· 证据：评价、认证、经验（3/3）· 照片动态 · 清晰的照护说明")}
          </p>
        </div>
      ),
    },
    {
      kicker: t("2 · Persona & scenario", "2 · 用户画像与场景"),
      title: t("Maya has to work late — tonight", "Maya 今晚临时要加班"),
      time: "0:40",
      notes: t(
        "Our primary persona is Maya, 30, a hybrid office worker with a cat and a small dog. The key scenario: she learns at work she must stay late and needs someone trustworthy to visit tonight.",
        "主要用户画像是 Maya，30 岁，混合办公，养了一只猫和一只小狗。核心场景：她在公司得知要加班，需要今晚找一个可信的人上门照顾。",
      ),
      body: (
        <div className="grid h-full grid-cols-[1fr_1.3fr] gap-[4%]">
          <div className="flex flex-col items-start rounded-[1em] bg-bg p-[1.4em]">
            <span className="flex size-[3.4em] items-center justify-center rounded-full bg-secondary font-heading text-[1.4em] font-extrabold text-primary-pressed">MC</span>
            <p className="mt-[0.6em] text-[1.4em] font-extrabold">Maya Chen, 30</p>
            <p className="text-[0.95em] text-muted">{t("Office professional · Ottawa · Milo (cat) + Coco (small dog)", "上班族 · 渥太华 · Milo（猫）+ Coco（小狗）")}</p>
            <p className="mt-auto text-[1.05em] italic">
              {t("“I need someone I can trust with my pets and my home, especially when plans change at the last minute.”", "“我需要一个能放心托付宠物和家门钥匙的人，尤其是计划临时有变的时候。”")}
            </p>
          </div>
          <ol className="flex flex-col justify-center gap-[0.8em] text-[1.15em]">
            {[
              t("Find a trusted sitter nearby, available tonight", "找到附近、今晚有空、可信的保姆"),
              t("Compare reviews, verification and price", "比较评价、认证和价格"),
              t("Book and share care instructions", "预约并告诉保姆照护说明"),
              t("Get a photo update after the visit", "上门后收到照片动态"),
            ].map((x, n) => (
              <li key={x} className="flex items-center gap-[0.7em]">
                <span className="flex size-[1.8em] shrink-0 items-center justify-center rounded-full bg-primary text-[0.8em] font-bold text-white">{n + 1}</span>
                {x}
              </li>
            ))}
          </ol>
        </div>
      ),
    },
    {
      kicker: t("3 · Low-fidelity prototype", "3 · 低保真原型"),
      title: t("Paper prototype: the whole flow in 6 screens", "纸面原型：6 屏走完整个流程"),
      time: "0:40",
      notes: t(
        "In Assignment 5 I sketched the full flow on paper and tested it with classmates. Rachel, Jack and Elv gave three key pieces of feedback that I’ll come back to.",
        "第 5 次作业我在纸上画出了完整流程，并请同学测试。Rachel、Jack 和 Elv 给了三条关键反馈，后面会讲到怎么改的。",
      ),
      body: (
        <div className="grid h-full grid-cols-6 gap-[1.5%]">
          {["a5-1-home", "a5-2-results", "a5-3-profile", "a5-4-booking", "a5-5-confirmed", "a5-6-update"].map((f, n) => (
            <figure key={f} className="flex flex-col overflow-hidden rounded-[0.8em] bg-[#f4f2ee]">
              <img src={asset(`process/a5/${f}.jpg`)} alt={t(`Assignment 5 sketch ${n + 1}`, `第 5 次作业草图 ${n + 1}`)} className="min-h-0 flex-1 object-contain" />
              <figcaption className="bg-surface px-[0.5em] py-[0.4em] text-[0.75em] font-semibold">
                {[t("Home", "首页"), t("Results", "结果"), t("Profile", "资料"), t("Booking", "预约"), t("Confirmed", "已确认"), t("Care update", "照护动态")][n]}
              </figcaption>
            </figure>
          ))}
        </div>
      ),
    },
    {
      kicker: t("4 · Changes from feedback", "4 · 根据反馈做的改动"),
      title: t("Three fixes from classmate feedback", "根据同学反馈做的三处改动"),
      time: "1:10",
      notes: t(
        "Rachel couldn’t easily find Book — now it’s a sticky button with the price. Jack wasn’t sure what the total included — now the price is itemised before confirming. Elv didn’t know updates were automatic — now it’s stated on the profile, booking form and progress tracker.",
        "Rachel 不容易找到预约按钮——现在它固定在底部并显示价格。Jack 不清楚总价包含什么——现在确认前会列出明细。Elv 不知道照片动态是自动发送的——现在资料页、预约表单和进度条上都写明了。",
      ),
      body: (
        <div className="grid h-full grid-cols-3 gap-[3%]">
          {[
            ["Rachel", t("Book button hard to find", "预约按钮不好找"), t("Sticky “Book · $28” button", "固定在底部的“预约 · $28”按钮"), "a5-3-profile.jpg", "booking-button.png"],
            ["Jack", t("Total & fees unclear", "总价和费用不清楚"), t("$28 + $3 fee = $31 CAD, shown before booking", "$28 + $3 服务费 = $31 加元，预约前显示"), "a5-4-booking.jpg", "price-breakdown.png"],
            ["Elv", t("Photo updates not obvious", "照片动态不明显"), t("“Photo update included” throughout the flow", "整个流程都写明“含照片动态”"), "a5-6-update.jpg", "photo-update.png"],
          ].map(([who, before, after, b, a]) => (
            <div key={who} className="flex min-h-0 flex-col rounded-[1em] bg-bg p-[0.9em]">
              <p className="text-[0.85em] text-muted">
                <span className="font-bold text-ink">{who}:</span> {before}
              </p>
              <div className="my-[0.6em] grid min-h-0 flex-1 grid-cols-2 gap-[0.5em]">
                <img src={asset(`process/a5/${b}`)} alt={t(`Before: ${before}`, `改动前：${before}`)} className="h-full w-full rounded-[0.5em] bg-[#f4f2ee] object-contain" />
                <img src={asset(`process/after/${a}`)} alt={t(`After: ${after}`, `改动后：${after}`)} className="h-full w-full rounded-[0.5em] object-contain" />
              </div>
              <p className="flex items-start gap-[0.4em] text-[0.9em] font-semibold text-primary-pressed">
                <Check className="mt-[0.15em] size-[1em] shrink-0" aria-hidden /> {after}
              </p>
            </div>
          ))}
        </div>
      ),
    },
    {
      kicker: t("5 · High-fidelity design", "5 · 高保真设计"),
      title: t("Calm, trustworthy, and simple", "安静、可信、简单"),
      time: "0:50",
      notes: t(
        "I explored four visual directions and chose Mint Calm: a soft teal, rounded type and a simple paw logo, because trust and calm came up again and again. Every control is custom and accessible — contrast checked against WCAG AA.",
        "我探索了四个视觉方向，最后选了“薄荷清新”：柔和的青绿色、圆润的字体和简洁的爪印 logo，因为“信任”和“安心”在研究里反复出现。所有控件都是自己做的，并按 WCAG AA 检查了对比度。",
      ),
      body: (
        <div className="grid h-full grid-cols-[1fr_1fr] gap-[4%]">
          <div className="flex flex-col gap-[1em]">
            <div className="flex items-center gap-[1em] rounded-[1em] bg-bg p-[1.2em]">
              <LogoMark size={80} className="h-auto w-[4em]" />
              <div>
                <Wordmark className="text-[1.8em]" />
                <p className="text-[0.85em] text-muted">{t("Rounded paw · Nunito + Inter", "圆润爪印 · Nunito + Inter")}</p>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-[0.5em]">
              {["#0E7C6B", "#D7F3EC", "#F6F8F5", "#16201D", "#F59E0B"].map((c) => (
                <div key={c} className="text-center">
                  <div className="aspect-square rounded-[0.6em] ring-1 ring-ink/10" style={{ background: c }} />
                  <p className="mt-[0.3em] font-mono text-[0.65em] text-muted">{c}</p>
                </div>
              ))}
            </div>
            <ul className="space-y-[0.4em] text-[0.95em]">
              {[
                t("White on primary: 5.1:1 contrast (WCAG AA)", "主色上的白字对比度 5.1:1（WCAG AA）"),
                t("Custom dropdowns, day picker, slider — keyboard accessible", "自定义下拉、日期选择、滑块——支持键盘操作"),
                t("Status always shown with icon + text, not colour alone", "状态始终用图标 + 文字表示，不只靠颜色"),
              ].map((x) => (
                <li key={x} className="flex items-start gap-[0.5em]">
                  <BadgeCheck className="mt-[0.15em] size-[1.1em] shrink-0 text-primary" aria-hidden /> {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex min-h-0 items-center justify-center rounded-[1em] bg-[#E9EEEB] p-[0.8em]">
            <img src={asset("process/after/booking-button.png")} alt={t("Sitter profile in the final design", "最终设计中的保姆资料页")} className="h-full rounded-[0.8em] object-contain shadow-card" />
          </div>
        </div>
      ),
    },
    {
      kicker: t("6 · Feedback on the first high-fidelity version", "6 · 对第一版高保真原型的反馈"),
      title: t("Jack: one question at a time", "Jack：一次只问一个问题"),
      time: "0:50",
      notes: t(
        "My first high-fidelity Home put service, date, time, quick filters and a sitter list on one screen. Jack said Home felt too complicated and should guide him step by step, so I rebuilt it as a guided search that asks one question per screen, kept a one-tap ‘Need care tonight?’ shortcut, and removed features nobody needed for the task — the sitter-side app, the big filter panel, favourites and notifications. In testing, everyone found a sitter for tonight without help.",
        "第一版高保真首页把服务、日期、时间、快捷筛选和保姆列表都放在一屏。Jack 反馈首页太复杂，希望更简单、一步步引导，所以我改成了分步搜索，每屏只问一个问题，同时保留一键直达的“今晚需要照护？”入口，并删掉了任务用不到的功能——保姆端、复杂的筛选面板、收藏和通知。测试中所有人都无需帮助就找到了今晚的保姆。",
      ),
      body: (
        <div className="grid h-full grid-cols-[1.5fr_1fr] gap-[3%]">
          <div className="grid min-h-0 grid-cols-2 gap-[0.8em] rounded-[1em] bg-bg p-[0.9em]">
            {[
              ["before-home.png", t("Before: one-page form", "改动前：一页表单"), false],
              ["after-step1.png", t("After: guided step 1 of 3", "改动后：分步引导第 1/3 步"), true],
            ].map(([f, cap, after]) => (
              <figure key={String(f)} className="flex min-h-0 flex-col">
                <figcaption className={cx("mb-[0.3em] text-[0.75em] font-bold uppercase", after ? "text-primary" : "text-muted")}>{cap}</figcaption>
                <img
                  src={asset(`process/jack-feedback/${f}`)}
                  alt={String(cap)}
                  className={cx("min-h-0 flex-1 rounded-[0.6em] object-contain object-top", after && "ring-2 ring-primary")}
                />
              </figure>
            ))}
          </div>
          <div className="flex flex-col gap-[0.8em]">
            <div className="rounded-[1em] bg-secondary p-[1em] text-primary-pressed">
              <p className="text-[0.8em] font-bold uppercase">{t("Feedback from Jack", "Jack 的反馈")}</p>
              <p className="mt-[0.3em] text-[1.05em] font-semibold">{t("Home felt too complicated — make it simpler and guide me step by step.", "首页太复杂了，希望更简单、一步步引导。")}</p>
              <p className="mt-[0.2em] text-[0.7em] opacity-80">{t("(summarised, not a verbatim quote)", "（概述，非原话）")}</p>
            </div>
            <ul className="space-y-[0.5em] text-[0.92em]">
              {[
                t("One main action on Home: “Find a sitter”", "首页只有一个主要操作：“找保姆”"),
                t("Guided search: service → when → pets, with progress", "分步搜索：服务 → 时间 → 宠物，带进度"),
                t("“Need care tonight?” stays one tap", "“今晚需要照护？”仍然一步直达"),
                t("Removed: sitter-side app, filter panel, favourites, notifications", "删掉：保姆端、筛选面板、收藏、通知"),
              ].map((x) => (
                <li key={x} className="flex items-start gap-[0.5em]">
                  <Check className="mt-[0.2em] size-[1em] shrink-0 text-primary" aria-hidden /> {x}
                </li>
              ))}
            </ul>
            <p className="mt-auto rounded-[0.8em] bg-success-soft px-[1em] py-[0.6em] text-[0.95em] font-bold text-success">
              {t("Result: T1 “find a sitter for tonight” 5/5 without help", "结果：T1“找到今晚的保姆”5/5 无需帮助")}
            </p>
          </div>
        </div>
      ),
    },
    {
      kicker: t("7 · Usability testing", "7 · 可用性测试"),
      title: t("5 participants · 2 scenarios · 7 tasks", "5 位参与者 · 2 个场景 · 7 个任务"),
      time: "1:10",
      notes: t(
        `I tested with two classmates and three people outside class, about 20 minutes each, think-aloud, then the SUS questionnaire. ${tests.tasksSuccess} of ${tests.tasksDone} tasks were completed without help, and the average SUS score was ${tests.avgSus} — above the usual benchmark of 68. Finding, booking and messaging worked well. The weak spot was T4: only 2 of 5 found the photo update on their own.`,
        `我测了两位同学和三位班外的人，每人约 20 分钟，出声思考，最后填 SUS 问卷。${tests.tasksDone} 个任务中有 ${tests.tasksSuccess} 个无需帮助完成，SUS 平均分 ${tests.avgSus}，高于常用基准 68。找保姆、预约和发消息都很顺利；最弱的是 T4，5 人中只有 2 人自己找到了照片动态。`,
      ),
      body: (
        <div className="grid h-full grid-cols-[1fr_1.6fr] gap-[4%]">
          <div className="flex flex-col gap-[0.8em]">
            <Stat label={t("Tasks completed without help", "无需帮助完成的任务")} value={`${pct(tests.tasksSuccess, tests.tasksDone)}%`} sub={t(`${tests.tasksSuccess} / ${tests.tasksDone} · ${tests.help} with help · ${tests.fail} failed`, `${tests.tasksSuccess} / ${tests.tasksDone} · ${tests.help} 次需要帮助 · ${tests.fail} 次失败`)} />
            <Stat label={t("Average SUS score", "SUS 平均分")} value={`${tests.avgSus}`} sub={t("Benchmark ≈ 68 · range 62.5–87.5", "基准约 68 · 范围 62.5–87.5")} />
            <Stat label={t("Participants", "参与者")} value={`${tests.tested}`} sub={t("2 classmates · 3 outside class", "2 位同学 · 3 位班外")} />
          </div>
          <div className="flex flex-col justify-center gap-[0.55em] rounded-[1em] bg-bg p-[1.2em]">
            <p className="mb-[0.3em] text-[0.85em] font-bold text-muted">{t("Completed without help, per task", "各任务无需帮助完成的人数")}</p>
            {tests.perTask.map((r) => (
              <div key={r.id} className="grid grid-cols-[2.2em_1fr_9em_3.4em] items-center gap-[0.6em] text-[0.9em]">
                <span className="font-bold">{r.id.toUpperCase()}</span>
                <span className="truncate">{taskName[r.id]}</span>
                <span className="h-[0.7em] overflow-hidden rounded-full bg-chip">
                  <span className={cx("block h-full rounded-full", r.ok / r.n < 0.6 ? "bg-warning" : "bg-primary")} style={{ width: `${pct(r.ok, r.n)}%` }} />
                </span>
                <span className={cx("text-right font-mono", r.ok / r.n < 0.6 && "font-bold text-warning")}>
                  {r.ok}/{r.n}
                </span>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      kicker: t("8 · Findings → improvements", "8 · 发现 → 改进"),
      title: t("What testing told us to fix", "测试告诉我们要改什么"),
      time: "1:00",
      notes: t(
        "The biggest issue: the care update was hard to find — people looked in Messages or on Home. Second, a few people weren’t sure whether the price shown was the total. Medium priority: more sitter detail, distance and a map, and getting back to a conversation.",
        "最大的问题是照护动态不好找——有人去消息页或首页找。其次，有几个人不确定看到的价格是不是总价。中等优先级：更多保姆信息、距离和地图、回到之前的对话。",
      ),
      body: (
        <div className="flex h-full flex-col gap-[0.6em]">
          {KEY_FINDINGS.map((f) => (
            <div key={f.finding} className="grid grid-cols-[1fr_1fr_6.5em] items-center gap-[1em] rounded-[0.8em] bg-bg px-[1em] py-[0.55em]">
              <div>
                <p className="text-[1em] font-bold">{t(f.finding, f.findingZh)}</p>
                <p className="text-[0.75em] text-muted">{f.evidence}</p>
              </div>
              <p className="flex items-start gap-[0.4em] text-[0.95em] text-primary-pressed">
                <ArrowRight className="mt-[0.2em] size-[1em] shrink-0" aria-hidden /> {t(f.improvement, f.improvementZh)}
              </p>
              <span
                className={cx(
                  "justify-self-end rounded-full px-[0.7em] py-[0.2em] text-[0.75em] font-bold whitespace-nowrap",
                  f.done ? "bg-success-soft text-success" : f.priority === "High" ? "bg-warning-soft text-warning" : "bg-chip text-muted",
                )}
              >
                {f.done ? t("✓ Done", "✓ 已完成") : f.priority === "High" ? t("High", "高") : t("Medium", "中")}
              </span>
            </div>
          ))}
        </div>
      ),
    },
    {
      kicker: t("8b · Changes after testing", "8b · 测试后的改动"),
      title: t("Fixed the two high-priority issues", "修复了两个高优先级问题"),
      time: "0:50",
      notes: t(
        "I fixed both high-priority issues straight away. The care update now appears as a highlighted card at the top of Home and on the booking, and the sitter’s chat message links to it — where testers actually looked. The total is now the biggest line in the price box and says it includes the fee and is for one visit.",
        "两个高优先级问题我马上做了修改。照护动态现在会以醒目的卡片出现在首页顶部和预约详情里，保姆在聊天里的消息也能直接点进去——正好是测试者去找的地方。总价现在是价格区最醒目的一行，并写明已含服务费、是一次上门的价格。",
      ),
      body: (
        <div className="grid h-full grid-cols-2 gap-[3%]">
          {[
            [t("Care update hard to find (T4: 2/5)", "照护动态不好找（T4：2/5）"), "before-home.png", "after-home.png", t("Highlighted card on Home + link in chat", "首页醒目卡片 + 聊天里的入口")],
            [t("Total price unclear (T3: 4/5)", "总价不清楚（T3：4/5）"), "before-price.png", "after-price.png", t("“Total you pay” is the biggest line, fee included", "「你需支付的总额」最醒目，已含服务费")],
          ].map(([issue, b, a, fix]) => (
            <div key={b} className="flex min-h-0 flex-col rounded-[1em] bg-bg p-[0.9em]">
              <p className="text-[0.95em] font-bold">{issue}</p>
              <div className="my-[0.6em] grid min-h-0 flex-1 grid-cols-2 gap-[0.6em]">
                <figure className="flex min-h-0 flex-col">
                  <figcaption className="mb-[0.3em] text-[0.7em] font-bold text-muted uppercase">{t("Before", "改动前")}</figcaption>
                  <img src={asset(`process/testing-fixes/${b}`)} alt={t(`Before: ${issue}`, `改动前：${issue}`)} className="min-h-0 flex-1 rounded-[0.6em] object-contain object-top" />
                </figure>
                <figure className="flex min-h-0 flex-col">
                  <figcaption className="mb-[0.3em] text-[0.7em] font-bold text-primary uppercase">{t("After", "改动后")}</figcaption>
                  <img src={asset(`process/testing-fixes/${a}`)} alt={t(`After: ${fix}`, `改动后：${fix}`)} className="min-h-0 flex-1 rounded-[0.6em] object-contain object-top ring-2 ring-primary" />
                </figure>
              </div>
              <p className="flex items-start gap-[0.4em] text-[0.9em] font-semibold text-primary-pressed">
                <Check className="mt-[0.15em] size-[1em] shrink-0" aria-hidden /> {fix}
              </p>
            </div>
          ))}
        </div>
      ),
    },
    {
      kicker: t("9 · Validation with Maya’s goals", "9 · 对照 Maya 的目标验证"),
      title: t("Does PawNeighbor meet Maya’s goals?", "PawNeighbor 满足 Maya 的目标了吗？"),
      time: "1:00",
      notes: t(
        "Mostly yes. Finding a trusted sitter worked for everyone, and people outside class clearly valued verification, reviews and asking before booking. Knowing the pets are OK is the goal we only partly met — the update itself was loved, but it was hard to find. That is why I fixed it first.",
        "大部分满足。找到可信的保姆这一步所有人都完成了，班外的参与者明显看重认证、评价和预约前先沟通。「确认宠物一切都好」只部分满足——大家很喜欢照护动态本身，但不好找，所以我第一个修复了它。",
      ),
      body: (
        <div className="grid h-full grid-cols-3 gap-[3%]">
          {[
            [<Search key="s" className="size-[1.4em]" aria-hidden />, t("Find trusted care fast", "快速找到可信的照护"), t("Met", "已满足"), "T1 5/5", t("“I’d rather choose someone verified.” — Tester 4", "“我更愿意选认证过的。”——Tester 4"), true, t("Everyone found a sitter for tonight; the guided search and verification badges did their job.", "所有人都找到了今晚的保姆；分步搜索和认证标识发挥了作用。")],
            [<MessageCircle key="m" className="size-[1.4em]" aria-hidden />, t("Communicate before booking", "预约前先沟通"), t("Met", "已满足"), "T5–T7 14/15", t("“I’d definitely ask before booking.” — Tester 4", "“预约前我一定会先问。”——Tester 4"), true, t("Messaging felt familiar. One person struggled to find the conversation again.", "消息功能用起来很熟悉；有一人回到对话时遇到困难。")],
            [<Camera key="c" className="size-[1.4em]" aria-hidden />, t("Know the pets are OK", "确认宠物一切都好"), t("Partly met", "部分满足"), "T4 2/5", t("“The photo updates are reassuring” — but “I’m not sure where to look.” — Testers 4, 5", "“照片动态让人安心”——但“我不知道该去哪找”。——Tester 4、5"), false, t("Fixed after testing: a highlighted “View care update” card on Home, on the booking and in chat.", "测试后已修复：首页、预约详情和聊天里都有醒目的“查看照护动态”入口。")],
          ].map(([icon, goal, status, stat, quote, ok, desc]) => (
            <div key={String(goal)} className="flex flex-col rounded-[1em] bg-bg p-[1.2em]">
              <div className="flex items-center justify-between">
                <span className="flex size-[2.6em] items-center justify-center rounded-full bg-secondary text-primary-pressed">{icon}</span>
                <span className={cx("rounded-full px-[0.7em] py-[0.2em] text-[0.8em] font-bold", ok ? "bg-success-soft text-success" : "bg-warning-soft text-warning")}>{status}</span>
              </div>
              <p className="mt-[0.7em] text-[1.15em] font-bold">{goal}</p>
              <p className="mt-[0.2em] font-mono text-[0.9em] text-primary-pressed">{stat}</p>
              <p className="mt-[0.8em] text-[0.95em]">{desc}</p>
              <p className="mt-auto text-[0.9em] text-muted italic">{quote}</p>
            </div>
          ))}
        </div>
      ),
    },
    {
      bare: true,
      title: t("Thank you", "谢谢"),
      time: "0:20",
      notes: t("Thank the audience and open for questions. Offer to show the live prototype.", "致谢并开放提问，可以现场演示原型。"),
      body: (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <Avatar style={alex.avatar} size={120} className="h-auto w-[6em]" />
          <h1 className="mt-[0.6em] font-heading text-[3em] font-extrabold">{t("Thank you!", "谢谢！")}</h1>
          <p className="mt-[0.4em] text-[1.2em] text-muted">{t("Questions?", "有什么问题吗？")}</p>
          <p className="mt-[1.5em] rounded-full bg-secondary px-[1.2em] py-[0.5em] font-mono text-[1em] text-primary-pressed">zhan0891.github.io/pawneighbor</p>
        </div>
      ),
    },
  ];
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-1 flex-col justify-center rounded-[1em] bg-bg px-[1.2em]">
      <p className="text-[0.85em] text-muted">{label}</p>
      {sub && <p className="order-last text-[0.75em] text-muted">{sub}</p>}
      <p className="mt-[0.2em] font-heading text-[2.2em] leading-[1.1] font-extrabold text-primary-pressed">{value}</p>
    </div>
  );
}
