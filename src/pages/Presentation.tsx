import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, Camera, Check, Maximize, MessageCircle, NotebookPen, Search } from "lucide-react";
import { LogoMark, Wordmark } from "../components/brand";
import { Avatar, MayaPhoto, PetAvatar } from "../components/art";
import { providerById } from "../lib/mock-data";
import { useLang } from "../lib/i18n";
import { cx } from "../components/ui";
import { TEST_RESULTS, susScoreOf } from "../data/test-results";
import { SiteFrame } from "../components/layout";
import { SCRIPT, serializeScript, totalSeconds, wordCount, type ScriptLine } from "../data/presentation-script";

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
  const [notes, setNotesState] = useState(() => sessionStorage.getItem("pn:notes") === "1");
  const setNotes = useCallback((f: (v: boolean) => boolean) => setNotesState((v) => {
    const n = f(v);
    sessionStorage.setItem("pn:notes", n ? "1" : "0");
    return n;
  }), []);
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
        <span className="hidden text-caption text-muted lg:inline">{t("← → to move · F full screen · N script", "← → 翻页 · F 全屏 · N 逐字稿")}</span>
        <span className="ml-auto text-label text-muted" aria-live="polite">
          {i + 1} / {slides.length}
        </span>
        <IconBtn label={t("Script (N)", "逐字稿（N）")} onClick={() => setNotes((v) => !v)} active={notes}>
          <NotebookPen className="size-4" aria-hidden />
        </IconBtn>
        <IconBtn label={t("Full screen (F)", "全屏（F）")} onClick={toggleFullscreen}>
          <Maximize className="size-4" aria-hidden />
        </IconBtn>
      </header>

      <main className="flex min-h-0 flex-1 items-center justify-center gap-4 px-4 pb-4">
        <section
          ref={stage}
          aria-roledescription="slide"
          aria-label={`${i + 1} / ${slides.length}: ${s.title}`}
          className="relative aspect-video w-full min-w-0 max-w-[min(1280px,calc((100dvh-150px)*16/9))] overflow-hidden rounded-[24px] bg-surface shadow-phone [container-type:inline-size] fullscreen:max-w-none fullscreen:rounded-none"
        >
          <div key={i} className="absolute inset-0 flex animate-fade-up flex-col p-[4.5%] text-[clamp(9px,1.55cqw,22px)] leading-[1.35]">
            {s.kicker && <p className="text-[0.8em] font-bold tracking-[0.12em] text-primary uppercase">{s.kicker}</p>}
            {s.title && !s.bare && <h1 className="mt-[0.3em] font-heading text-[2.2em] leading-[1.15] font-extrabold text-ink">{s.title}</h1>}
            <div className={cx("min-h-0 flex-1", !s.bare && "mt-[1.6em]")}>{s.body}</div>
            <div className="pointer-events-none absolute right-[3%] bottom-[3%] flex items-center gap-2 opacity-70">
              <LogoMark size={22} />
              <span className="text-[0.7em] text-muted">{i + 1}</span>
            </div>
          </div>
        </section>
        {notes && <ScriptPanel i={i} />}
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

    </div>
    </SiteFrame>
  );
}

const fmt = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

function ScriptPanel({ i }: { i: number }) {
  const { t } = useLang();
  const slide = SCRIPT[i];
  const [editing, setEditing] = useState(false);
  const [time, setTime] = useState(slide?.time ?? "");
  const [lines, setLines] = useState<ScriptLine[]>(slide?.lines ?? []);
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  useEffect(() => {
    setEditing(false);
    setTime(SCRIPT[i]?.time ?? "");
    setLines(SCRIPT[i]?.lines ?? []);
  }, [i]);

  const draft = SCRIPT.map((s, n) => (n === i ? { ...s, time, lines } : s));
  const setLine = (n: number, patch: Partial<ScriptLine>) => setLines((ls) => ls.map((l, k) => (k === n ? { ...l, ...patch } : l)));

  const save = async () => {
    setStatus("saving");
    try {
      const r = await fetch("/__save-script", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: serializeScript(draft) }) });
      if (!r.ok) throw new Error();
      setStatus("idle");
      setEditing(false);
    } catch {
      setStatus("error");
    }
  };

  const field = "w-full resize-y rounded-[10px] border border-white/15 bg-white/5 px-2.5 py-1.5 text-white outline-none focus:border-secondary-strong";
  return (
    <aside className="flex w-[360px] shrink-0 flex-col self-stretch overflow-hidden rounded-card bg-ink text-white print:hidden" aria-label={t("Script", "逐字稿")}>
      <div className="flex items-start justify-between gap-2 px-5 pt-4">
        <p className="text-caption font-bold tracking-wide text-secondary-strong uppercase">
          {t("Script", "逐字稿")} · {slide?.title ?? "—"} · {slide?.time ?? ""}
        </p>
        {import.meta.env.DEV && !editing && slide && (
          <button type="button" onClick={() => setEditing(true)} className="shrink-0 rounded-full bg-white/10 px-3 py-1 text-caption font-bold hover:bg-white/20">
            {t("Edit", "编辑")}
          </button>
        )}
      </div>

      {!editing ? (
        <ol className="mt-3 flex-1 space-y-3 overflow-y-auto px-5 pb-4">
          {(slide?.lines ?? []).map((l, n) => (
            <li key={n}>
              <p className="text-[17px] leading-7">{l.en}</p>
            </li>
          ))}
        </ol>
      ) : (
        <>
          <div className="mt-3 flex-1 space-y-3 overflow-y-auto px-5 pb-3">
            <label className="flex items-center gap-2 text-caption text-white/70">
              {t("Time", "时间")}
              <input value={time} onChange={(e) => setTime(e.target.value)} className={cx(field, "!w-20 font-mono")} aria-label={t("Suggested time", "建议时间")} />
            </label>
            {lines.map((l, n) => (
              <div key={n} className="space-y-1">
                <div className="flex items-center justify-between text-caption text-white/50">
                  <span>{t("Sentence", "句子")} {n + 1}</span>
                  <button type="button" onClick={() => setLines((ls) => ls.filter((_, k) => k !== n))} className="rounded px-1.5 hover:bg-white/10 hover:text-white">
                    {t("Delete", "删除")}
                  </button>
                </div>
                <textarea rows={3} value={l.en} onChange={(e) => setLine(n, { en: e.target.value })} className={cx(field, "text-[15px] leading-6")} aria-label={`${t("English", "英文")} ${n + 1}`} />
                <textarea rows={2} value={l.zh} onChange={(e) => setLine(n, { zh: e.target.value })} placeholder={t("Chinese (optional, PDF only)", "中文（可选，只用于 PDF）")} className={cx(field, "text-label text-white/70")} aria-label={`${t("Chinese", "中文")} ${n + 1}`} />
              </div>
            ))}
            <button type="button" onClick={() => setLines((ls) => [...ls, { en: "", zh: "" }])} className="w-full rounded-[10px] border border-dashed border-white/25 py-2 text-label hover:bg-white/5">
              + {t("Add sentence", "加一句")}
            </button>
          </div>
          <div className="border-t border-white/10 px-5 py-3">
            <p className="text-caption text-white/60">
              {t("Whole talk", "全部")}: {wordCount(draft)} {t("words", "词")} · {fmt(totalSeconds(draft))}
              {totalSeconds(draft) > 480 && <span className="font-bold text-warning"> · {t("over 8 min!", "超过 8 分钟！")}</span>}
            </p>
            {status === "error" && <p className="mt-1 text-caption font-bold text-warning">{t("Could not save. Is the local server running?", "保存失败，本地服务器在运行吗？")}</p>}
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={save} disabled={status === "saving"} className="flex-1 rounded-full bg-primary py-2 text-label font-bold hover:bg-primary-pressed disabled:opacity-60">
                {status === "saving" ? t("Saving…", "保存中…") : t("Save", "保存")}
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(false);
                  setTime(slide?.time ?? "");
                  setLines(slide?.lines ?? []);
                  setStatus("idle");
                }}
                className="rounded-full bg-white/10 px-4 py-2 text-label font-bold hover:bg-white/20"
              >
                {t("Cancel", "取消")}
              </button>
            </div>
          </div>
        </>
      )}
    </aside>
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
        "flex size-10 items-center justify-center rounded-full shadow-card disabled:opacity-40",
        active ? "bg-primary text-white hover:bg-primary-hover" : "bg-surface text-ink hover:bg-secondary",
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
  bare?: boolean;
}

function useSlides(tests: TestSummary): Slide[] {
  const { t } = useLang();
  const alex = providerById("alex")!;
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
  const taskName: Record<string, string> = {
    t1: t("Find a sitter tonight", "找到今晚的保姆"),
    t2: t("Book with care notes", "预约并写照护说明"),
    t3: t("Say the total price", "说出总价"),
    t4: t("Find the photo update", "找到照片动态"),
    t5: t("Open a sitter’s profile", "打开保姆资料"),
    t6: t("Send a question", "发送问题"),
    t7: t("Find the reply", "找到回复"),
  };

  return [
    // 1 ---------------------------------------------------------------------
    {
      bare: true,
      title: "PawNeighbor",
      body: (
        <div className="flex h-full items-center justify-between gap-[4%] rounded-[1.2em] bg-primary p-[6%] text-white">
          <div>
            <LogoMark size={96} inverted className="h-auto w-[5em]" />
            <h1 className="mt-[0.6em] text-[3.4em] leading-none">
              <Wordmark tone="light" />
            </h1>
            <p className="mt-[0.5em] text-[1.5em] text-white/90">{t("Find a pet sitter you can trust, close to home.", "在家附近，找到值得信任的宠物保姆。")}</p>
            <p className="mt-[2em] text-[0.95em] text-white/85">Viggo (Wei Zhang) · MAD9034 · Algonquin College</p>
          </div>
          <div className="flex shrink-0 -space-x-[1em]">
            <PetAvatar kind="cat" size={150} className="h-auto w-[8em] ring-[0.3em] ring-primary" />
            <PetAvatar kind="small-dog" size={150} className="mt-[3em] h-auto w-[8em] ring-[0.3em] ring-primary" />
          </div>
        </div>
      ),
    },
    // 2 ---------------------------------------------------------------------
    {
      kicker: t("Research", "研究"),
      title: t("Trust is the most important thing", "信任最重要"),
      body: (
        <div className="flex h-full flex-col gap-[1.2em]">
          <div className="grid flex-1 grid-cols-3 gap-[3%]">
            {[
              ["Emily", t("Cat owner", "养猫"), t("“Reliability matters most.”", "“可靠最重要。”")],
              ["Jason", t("Dog owner", "养狗"), t("“I’d feel safer with ID checks.”", "“有身份认证我会更放心。”")],
              ["Sarah", t("Cat + small dog", "猫 + 小狗"), t("“I want photos after each visit.”", "“希望每次上门后有照片。”")],
            ].map(([who, ctx, q]) => (
              <figure key={who} className="flex flex-col justify-between rounded-[1em] bg-bg p-[1.3em]">
                <figcaption>
                  <p className="text-[1.4em] font-extrabold">{who}</p>
                  <p className="text-[0.95em] text-muted">{ctx}</p>
                </figcaption>
                <blockquote className="border-l-[0.25em] border-primary pl-[0.8em] text-[1.2em] italic">{q}</blockquote>
              </figure>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-[3%] text-center">
            {[
              ["3 / 3", t("care most about trust", "最在乎信任")],
              ["3 / 3", t("want reviews & ID checks", "想看评价和认证")],
              ["2 / 3", t("want photo updates", "想要照片动态")],
            ].map(([n, label]) => (
              <div key={label} className="rounded-[1em] bg-secondary py-[0.7em] text-primary-pressed">
                <p className="font-heading text-[2em] leading-tight font-extrabold">{n}</p>
                <p className="text-[0.95em] font-semibold">{label}</p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    // 3 ---------------------------------------------------------------------
    {
      kicker: t("Persona & scenario", "用户画像与场景"),
      title: t("Maya has to work late tonight", "Maya 今晚要加班"),
      body: (
        <div className="grid h-full grid-cols-[1fr_1.2fr] gap-[4%]">
          <div className="flex flex-col items-center justify-center rounded-[1em] bg-bg p-[1.4em] text-center">
            <MayaPhoto className="size-[7em] ring-[0.25em] ring-secondary" alt={t("Persona photo of Maya Chen", "用户画像 Maya Chen 的照片")} />
            <p className="mt-[0.6em] text-[1.6em] font-extrabold">Maya Chen, 30</p>
            <p className="text-[1em] text-muted">{t("Office worker · Ottawa", "上班族 · 渥太华")}</p>
            <div className="mt-[0.8em] flex items-center gap-[0.5em] text-[1em]">
              <PetAvatar kind="cat" size={40} className="h-auto w-[2.2em]" /> Milo
              <PetAvatar kind="small-dog" size={40} className="ml-[0.6em] h-auto w-[2.2em]" /> Coco
            </div>
          </div>
          <ol className="flex flex-col justify-center gap-[1em] text-[1.3em]">
            {[
              t("Her boss asks her to work late", "老板让她加班"),
              t("Her friend can’t help", "朋友帮不上忙"),
              t("She needs a sitter tonight", "今晚需要找保姆"),
              t("She must trust them with her key", "要放心把钥匙交给对方"),
            ].map((x, n) => (
              <li key={x} className="flex items-center gap-[0.7em]">
                <span className="flex size-[1.8em] shrink-0 items-center justify-center rounded-full bg-primary text-[0.75em] font-bold text-white">{n + 1}</span>
                {x}
              </li>
            ))}
          </ol>
        </div>
      ),
    },
    // 4 ---------------------------------------------------------------------
    {
      kicker: t("Paper prototype", "纸面原型"),
      title: t("Feedback on the paper prototype", "纸面原型的测试反馈"),
      body: (
        <div className="grid h-full grid-cols-[1fr_1.15fr] gap-[4%]">
          <div className="flex min-h-0 items-center justify-center rounded-[1em] bg-[#f4f2ee] p-[0.6em]">
            <img src={asset("process/a5/a5-paper-prototype.jpg")} alt={t("Paper prototype: six hand-drawn screens", "纸面原型：6 张手绘界面")} className="h-full rounded-[0.6em] object-contain" />
          </div>
          <ul className="flex flex-col justify-center gap-[0.9em]">
            {[
              ["Rachel", t("Couldn’t find Book", "找不到预约按钮"), t("Book button stays at the bottom", "预约按钮固定在底部")],
              ["Jack", t("Total price unclear", "总价不清楚"), t("Show price + fee + total", "列出价格 + 服务费 + 总价")],
              ["Elv", t("Didn’t know about photos", "不知道有照片动态"), t("Tell users about photo updates early", "更早告诉用户有照片动态")],
            ].map(([who, problem, fix]) => (
              <li key={who} className="rounded-[1em] bg-bg p-[1em]">
                <p className="text-[1.05em]">
                  <span className="font-extrabold">{who}:</span> <span className="text-muted">{problem}</span>
                </p>
                <p className="mt-[0.3em] flex items-center gap-[0.4em] text-[1.15em] font-bold text-primary-pressed">
                  <ArrowRight className="size-[1em] shrink-0" aria-hidden /> {fix}
                </p>
              </li>
            ))}
          </ul>
        </div>
      ),
    },
    // 5 ---------------------------------------------------------------------
    {
      kicker: t("High-fidelity prototype", "高保真原型"),
      title: t("From paper to a clickable app", "从纸面草图到可点击的 App"),
      body: (
        <div className="grid h-full grid-cols-[1.5fr_1fr] gap-[4%]">
          <div className="flex min-h-0 items-center justify-center gap-[3%] rounded-[1em] bg-[#E9EEEB] p-[0.8em]">
            <figure className="flex h-full min-h-0 flex-col items-center">
              <img src={asset("process/a5/a5-3-profile.jpg")} alt={t("Paper sketch of the sitter profile", "保姆资料页的纸面草图")} className="min-h-0 flex-1 rounded-[0.8em] object-contain" />
              <figcaption className="mt-[0.4em] text-[0.85em] font-semibold text-muted">{t("Paper (A5)", "纸面（第 5 次作业）")}</figcaption>
            </figure>
            <ArrowRight className="size-[2em] shrink-0 text-primary" aria-hidden />
            <figure className="flex h-full min-h-0 flex-col items-center">
              <img src={asset("process/after/booking-button.png")} alt={t("Sitter profile in the high-fidelity prototype", "高保真原型中的保姆资料页")} className="min-h-0 flex-1 rounded-[0.8em] object-contain shadow-card" />
              <figcaption className="mt-[0.4em] text-[0.85em] font-semibold text-primary-pressed">{t("High-fidelity", "高保真")}</figcaption>
            </figure>
          </div>
          <div className="flex flex-col justify-center gap-[1.1em]">
            <div className="flex items-center gap-[0.8em] rounded-[1em] bg-bg p-[1em]">
              <LogoMark size={64} className="h-auto w-[3.2em]" />
              <Wordmark className="text-[1.6em]" />
            </div>
            <div className="grid grid-cols-4 gap-[0.5em]">
              {["#0E7C6B", "#D7F3EC", "#F6F8F5", "#16201D"].map((c) => (
                <div key={c} className="aspect-square rounded-[0.6em] ring-1 ring-ink/10" style={{ background: c }} title={c} />
              ))}
            </div>
            <ul className="space-y-[0.5em] text-[1.1em]">
              {[t("Calm mint green = safe, trust", "安静的薄荷绿 = 安全、信任"), t("Easy-to-read colours", "颜色对比清楚，容易看"), t("Same buttons and menus everywhere", "按钮和菜单风格统一")].map((x) => (
                <li key={x} className="flex items-start gap-[0.5em]">
                  <BadgeCheck className="mt-[0.15em] size-[1.1em] shrink-0 text-primary" aria-hidden /> {x}
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-[0.6em]">
              <span className="rounded-full bg-secondary px-[0.9em] py-[0.35em] text-[0.9em] font-semibold text-primary-pressed">{t("Built with Claude Code", "用 Claude Code 制作")}</span>
              <a
                href={`${import.meta.env.BASE_URL}design-system`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-[0.4em] rounded-full bg-primary px-[1em] py-[0.35em] text-[0.9em] font-bold text-white hover:bg-primary-pressed"
              >
                {t("Open design system", "打开设计系统")} <ArrowRight className="size-[1em]" aria-hidden />
              </a>
            </div>
          </div>
        </div>
      ),
    },
    // 6 ---------------------------------------------------------------------
    {
      kicker: t("High-fidelity feedback", "高保真原型的反馈"),
      title: t("Jack: “Too complicated” → one question at a time", "Jack：“太复杂” → 一次只问一个问题"),
      body: (
        <div className="grid h-full grid-cols-[1.4fr_1fr] gap-[4%]">
          <div className="grid min-h-0 grid-cols-2 gap-[0.8em] rounded-[1em] bg-bg p-[0.9em]">
            {[
              ["before-home.png", t("Before: one big form", "改动前：一个大表单"), false],
              ["after-step1.png", t("After: step 1 of 3", "改动后：第 1/3 步"), true],
            ].map(([f, cap, after]) => (
              <figure key={String(f)} className="flex min-h-0 flex-col">
                <figcaption className={cx("mb-[0.3em] text-[0.8em] font-bold uppercase", after ? "text-primary" : "text-muted")}>{cap}</figcaption>
                <img src={asset(`process/jack-feedback/${f}`)} alt={String(cap)} className={cx("min-h-0 flex-1 rounded-[0.6em] object-contain object-top", after && "ring-2 ring-primary")} />
              </figure>
            ))}
          </div>
          <div className="flex flex-col justify-center gap-[1em]">
            <ol className="space-y-[0.7em] text-[1.25em]">
              {[t("What do you need?", "需要什么服务？"), t("When?", "什么时候？"), t("Which pets?", "哪只宠物？")].map((q, n) => (
                <li key={q} className="flex items-center gap-[0.6em] rounded-[0.8em] bg-bg px-[0.9em] py-[0.5em]">
                  <span className="text-[0.75em] font-bold text-primary">{t(`Step ${n + 1}`, `第 ${n + 1} 步`)}</span> {q}
                </li>
              ))}
            </ol>
            <p className="rounded-[0.8em] bg-success-soft px-[1em] py-[0.7em] text-[1.15em] font-bold text-success">
              {t("Result: 5 / 5 found a sitter without help", "结果：5 / 5 人无需帮助找到保姆")}
            </p>
          </div>
        </div>
      ),
    },
    // 7 ---------------------------------------------------------------------
    {
      kicker: t("Usability testing", "可用性测试"),
      title: t("5 people · 7 tasks · SUS survey", "5 个人 · 7 个任务 · SUS 问卷"),
      body: (
        <div className="grid h-full grid-cols-[1fr_1.5fr] gap-[4%]">
          <div className="flex flex-col gap-[0.8em]">
            <Stat label={t("Tasks done without help", "无需帮助完成的任务")} value={`${pct(tests.tasksSuccess, tests.tasksDone)}%`} />
            <Stat label={t("Average SUS score (average = 68)", "SUS 平均分（平均水平 = 68）")} value={`${tests.avgSus}`} />
            <Stat label={t("2 classmates + 3 outside class", "2 位同学 + 3 位班外")} value={`${tests.tested}`} />
          </div>
          <div className="flex flex-col justify-center gap-[0.6em] rounded-[1em] bg-bg p-[1.3em]">
            {tests.perTask.map((r) => {
              const low = r.ok / r.n < 0.6;
              return (
                <div key={r.id} className={cx("grid grid-cols-[1fr_8em_3em] items-center gap-[0.7em] text-[1em]", low && "font-bold text-warning")}>
                  <span className="truncate">{taskName[r.id]}</span>
                  <span className="h-[0.75em] overflow-hidden rounded-full bg-chip">
                    <span className={cx("block h-full rounded-full", low ? "bg-warning" : "bg-primary")} style={{ width: `${pct(r.ok, r.n)}%` }} />
                  </span>
                  <span className="text-right font-mono">
                    {r.ok}/{r.n}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ),
    },
    // 8 ---------------------------------------------------------------------
    {
      kicker: t("Problems & fixes", "问题与修改"),
      title: t("Two problems found — both fixed", "发现两个问题——都已修改"),
      body: (
        <div className="grid h-full grid-cols-2 gap-[3%]">
          {[
            [t("Photo update hard to find (2 / 5)", "照片动态不好找（2 / 5）"), "after-home.png", t("New “View care update” card on Home + button in chat", "首页新增「查看照护动态」卡片 + 聊天里的按钮")],
            [t("Total price unclear", "总价不清楚"), "after-price.png", t("Total is the biggest number, fee included", "总价最醒目，写明已含服务费")],
          ].map(([problem, img, fix]) => (
            <div key={img} className="flex min-h-0 flex-col rounded-[1em] bg-bg p-[1em]">
              <p className="text-[1.15em] font-bold">{problem}</p>
              <div className="my-[0.6em] flex min-h-0 flex-1 items-center justify-center">
                <img src={asset(`process/testing-fixes/${img}`)} alt={String(fix)} className="h-full rounded-[0.7em] object-contain object-top ring-2 ring-primary" />
              </div>
              <p className="flex items-start gap-[0.4em] text-[1.05em] font-semibold text-primary-pressed">
                <Check className="mt-[0.15em] size-[1em] shrink-0" aria-hidden /> {fix}
              </p>
            </div>
          ))}
        </div>
      ),
    },
    // 9 · Live demo ------------------------------------------------------
    {
      kicker: t("Live demo", "现场演示"),
      title: t("Let me show you the app", "现场演示这个 App"),
      body: (
        <div className="grid h-full grid-cols-[1.4fr_1fr] gap-[3%]">
          <ol className="flex flex-col justify-center gap-[0.7em]">
            {[
              [<Search key="s" className="size-[1.2em]" aria-hidden />, t("Find a sitter for tonight", "找今晚的保姆"), t("3 simple questions → sitters nearby", "3 个简单问题 → 附近的保姆")],
              [<BadgeCheck key="b" className="size-[1.2em]" aria-hidden />, t("Check Alex’s profile", "查看 Alex 的主页"), t("ID check, reviews, experience", "身份认证、评价、经验")],
              [<NotebookPen key="n" className="size-[1.2em]" aria-hidden />, t("Book with care notes", "预约并写照护说明"), t("See the total price before paying", "付款前看到总价")],
              [<Camera key="c" className="size-[1.2em]" aria-hidden />, t("Get the photo update", "收到照片动态"), t("Card on Home + button in chat", "首页卡片 + 聊天按钮")],
            ].map(([icon, step, detail], n) => (
              <li key={n} className="flex items-center gap-[0.9em] rounded-[1em] bg-bg px-[1.1em] py-[0.75em]">
                <span className="flex size-[2.2em] shrink-0 items-center justify-center rounded-full bg-primary font-bold text-white">{n + 1}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[1.2em] font-bold">{step}</span>
                  <span className="block text-[0.95em] text-muted">{detail}</span>
                </span>
                <span className="text-primary-pressed">{icon}</span>
              </li>
            ))}
          </ol>
          <div className="flex flex-col items-center justify-center gap-[1em] rounded-[1.2em] bg-secondary p-[1.5em] text-center">
            <MayaPhoto className="size-[5em] ring-[0.25em] ring-surface" />
            <p className="text-[1.25em] font-bold text-primary-pressed">{t("Maya, 4:20 pm, working late", "Maya，下午 4:20，要加班")}</p>
            <a
              href={`${import.meta.env.BASE_URL}home`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-[0.5em] rounded-full bg-primary px-[1.4em] py-[0.6em] text-[1.1em] font-bold text-white hover:bg-primary-pressed"
            >
              {t("Open the prototype", "打开原型")} <ArrowRight className="size-[1em]" aria-hidden />
            </a>
            <p className="font-mono text-[0.9em] text-primary-pressed">zhan0891.github.io/pawneighbor</p>
          </div>
        </div>
      ),
    },
    // 10 · Maya’s goals ---------------------------------------------------
    {
      kicker: t("Maya’s goals & lessons", "Maya 的目标与收获"),
      title: t("Does it work for Maya?", "这个 App 适合 Maya 吗？"),
      body: (
        <div className="flex h-full flex-col gap-[1.2em]">
          <div className="grid flex-1 grid-cols-3 gap-[3%]">
            {[
              [<Search key="s" className="size-[1.4em]" aria-hidden />, t("Find a trusted sitter", "找到可信的保姆"), t("Worked well", "做得很好"), true],
              [<MessageCircle key="m" className="size-[1.4em]" aria-hidden />, t("Talk before booking", "预约前先沟通"), t("Worked well", "做得很好"), true],
              [<Camera key="c" className="size-[1.4em]" aria-hidden />, t("Know the pets are OK", "确认宠物一切都好"), t("Partly → fixed", "部分做到 → 已修改"), false],
            ].map(([icon, goal, status, ok]) => (
              <div key={String(goal)} className="flex flex-col items-center justify-center gap-[0.6em] rounded-[1em] bg-bg p-[1.2em] text-center">
                <span className="flex size-[2.8em] items-center justify-center rounded-full bg-secondary text-primary-pressed">{icon}</span>
                <p className="text-[1.25em] font-bold">{goal}</p>
                <span className={cx("rounded-full px-[0.8em] py-[0.25em] text-[0.95em] font-bold", ok ? "bg-success-soft text-success" : "bg-warning-soft text-warning")}>{status}</span>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-[3%]">
            <p className="rounded-[1em] bg-secondary px-[1.2em] py-[0.9em] text-[1.1em] text-primary-pressed">
              <span className="font-bold">{t("Lesson:", "收获：")}</span> {t("real users found more problems than classmates.", "真实用户比同学发现了更多问题。")}
            </p>
            <p className="rounded-[1em] bg-bg px-[1.2em] py-[0.9em] text-[1.1em]">
              <span className="font-bold">{t("Next:", "下一步：")}</span> {t("test the new design again, add a map.", "再次测试新设计，增加地图。")}
            </p>
          </div>
        </div>
      ),
    },
    // 11 --------------------------------------------------------------------
    {
      bare: true,
      title: t("Thank you", "谢谢"),
      body: (
        <div className="flex h-full flex-col items-center justify-center text-center">
          <div className="flex -space-x-[0.8em]">
            <MayaPhoto className="size-[5.5em] ring-[0.25em] ring-surface" />
            <Avatar style={alex.avatar} size={96} className="ring-[0.25em] ring-surface" />
          </div>
          <h1 className="mt-[0.6em] font-heading text-[3.2em] font-extrabold">{t("Thank you!", "谢谢！")}</h1>
          <p className="mt-[0.3em] text-[1.3em] text-muted">{t("Questions?", "有什么问题吗？")}</p>
          <p className="mt-[1.5em] rounded-full bg-secondary px-[1.2em] py-[0.5em] font-mono text-[1.05em] text-primary-pressed">zhan0891.github.io/pawneighbor</p>
        </div>
      ),
    },
  ];
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-1 flex-col justify-center rounded-[1em] bg-bg px-[1.2em]">
      <p className="font-heading text-[2.6em] leading-[1.1] font-extrabold text-primary-pressed">{value}</p>
      <p className="mt-[0.2em] text-[0.95em] text-muted">{label}</p>
    </div>
  );
}
