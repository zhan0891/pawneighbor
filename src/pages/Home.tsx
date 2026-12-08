import { Link } from "react-router";
import { Camera, ChevronRight, ClipboardCheck, Search, Sparkles, Zap } from "lucide-react";
import { Screen } from "../components/layout";
import { useLang } from "../lib/i18n";
import { LogoMark } from "../components/brand";
import { ButtonLink } from "../components/ui";
import { PetAvatar } from "../components/art";
import { BookingCard, CareUpdateCard } from "../components/cards";
import { DEFAULT_FILTERS, filtersToParams, searchProviders } from "../lib/availability";
import { OWNER, providerById } from "../lib/mock-data";
import { useStore } from "../lib/store";
import { formatTime, greeting } from "../lib/time";
import type { Booking } from "../lib/types";

/** Simple, guided home: one primary action, one shortcut, and what to do next. */
export default function Home() {
  const { state, now } = useStore();
  const { t } = useLang();
  const active = state.bookings.filter((b) => b.status === "pending" || b.status === "confirmed");
  // After testing: surface the newest care update right at the top of Home.
  const withUpdate = state.bookings.find((b) => !b.seeded && b.updates.length > 0);
  const tonightCount = searchProviders(DEFAULT_FILTERS).length;
  const petNames = OWNER.pets.map((p) => p.name).join(t(" & ", " 和 "));

  return (
    <Screen
      nav="owner"
      header={
        <header className="flex shrink-0 items-center justify-between bg-bg px-5 pt-[max(14px,env(safe-area-inset-top))] pb-2">
          <div className="flex items-center gap-3">
            <LogoMark size={40} />
            <div>
              <p className="text-caption text-muted">
                {greeting(now())}
                {t(",", "，")}
              </p>
              <h1 className="text-h3 leading-6 font-extrabold">{OWNER.name.split(" ")[0]}</h1>
            </div>
          </div>
        </header>
      }
    >
      <div className="flex flex-col gap-6 px-5 pt-3 pb-8">
        {withUpdate && (
          <section aria-label={t("Latest care update", "最新照护动态")}>
            <CareUpdateCard b={withUpdate} />
          </section>
        )}
        {/* 1 · Primary action */}
        <section aria-labelledby="hero" className="rounded-hero bg-primary p-5 text-white shadow-[0_14px_30px_-14px_rgb(14_124_107/0.6)]">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 py-1 pr-3 pl-1 text-label font-semibold">
            <span className="flex -space-x-2" aria-hidden>
              {OWNER.pets.map((p) => (
                <PetAvatar key={p.id} kind={p.kind} size={26} className="ring-2 ring-primary" />
              ))}
            </span>
            {t(`For ${petNames}`, `为 ${petNames}`)}
          </p>
          <h2 id="hero" className="mt-3 text-h2 font-extrabold">
            {t("Who’s looking after your pets?", "谁来照顾你的宠物？")}
          </h2>
          <p className="mt-1.5 text-label text-white/90">{t("Answer 3 quick questions and we’ll show trusted sitters near you.", "回答 3 个简单问题，我们会为你推荐附近可信赖的保姆。")}</p>
          <ButtonLink
            to="/find"
            size="lg"
            block
            className="mt-5 bg-white! text-primary-pressed! shadow-none! hover:bg-secondary! active:bg-secondary-strong!"
            icon={<Search className="size-5" aria-hidden />}
          >
            {t("Find a sitter", "找保姆")}
          </ButtonLink>
        </section>

        {/* 2 · One-tap shortcut for the same-day scenario */}
        <Link
          to={`/search?${filtersToParams(DEFAULT_FILTERS)}`}
          className="-mt-2 flex items-center gap-3 rounded-card bg-surface p-4 shadow-card ring-1 ring-line hover:ring-primary/50"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent-soft text-warning">
            <Zap className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-h6 font-bold">{t("Need care tonight?", "今晚就需要照顾？")}</span>
            <span className="block text-label text-muted">
              {t(`Drop-in, 6–9 PM · ${tonightCount} sitters free`, `上门探访，18:00–21:00 · ${tonightCount} 位保姆有空`)}
            </span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
        </Link>

        {/* 3 · What to do next (only when there is a booking) */}
        {active.length > 0 && (
          <section aria-labelledby="next">
            <h2 id="next" className="mb-3 text-h4 font-extrabold">
              {t("Your booking", "你的预约")}
            </h2>
            <BookingCard b={active[0]} to={`/bookings/${active[0].id}`} />
            <NextStep b={active[0]} />
          </section>
        )}

        {/* 4 · How it works (first-time guidance) */}
        {active.length === 0 && (
          <section aria-labelledby="how" className="rounded-card bg-surface p-5 shadow-card">
            <h2 id="how" className="text-h4 font-extrabold">
              {t("How PawNeighbor works", "PawNeighbor 怎么用")}
            </h2>
            <ol className="mt-4 flex flex-col gap-4">
              {[
                { icon: Search, title: t("Tell us what you need", "告诉我们你的需求"), text: t("Service, time and which pets.", "服务、时间和宠物。") },
                { icon: ClipboardCheck, title: t("Pick a trusted sitter", "选择可信赖的保姆"), text: t("Compare verification, reviews and price, then book.", "比较认证、评价和价格，然后预约。") },
                { icon: Camera, title: t("Get a photo update", "收到照片动态"), text: t("Your sitter sends a photo and checklist after each visit.", "每次上门后，保姆都会发送照片和清单。") },
              ].map((s, i) => (
                <li key={s.title} className="flex items-start gap-3">
                  <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary-pressed">
                    <s.icon className="size-5" aria-hidden />
                    <span className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">{i + 1}</span>
                  </span>
                  <span>
                    <span className="block text-h6 font-bold">{s.title}</span>
                    <span className="block text-label text-muted">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <p className="flex items-start gap-2 text-caption text-muted">
          <Sparkles className="size-4 shrink-0" aria-hidden />
          {t("Prototype: sitters, reviews and verification badges are fictional demo content.", "原型说明：保姆、评价和认证标识均为虚构的演示内容。")}
        </p>
      </div>
    </Screen>
  );
}

function NextStep({ b }: { b: Booking }) {
  const p = providerById(b.providerId)!;
  const { t } = useLang();
  const text =
    b.status === "pending"
      ? t(`Next: ${p.firstName} reviews your care instructions and accepts.`, `下一步：${p.firstName} 查看你的照护说明并接受预约。`)
      : t(`Next: ${p.firstName} visits at ${formatTime(b.start)}. You’ll get a photo update afterwards.`, `下一步：${p.firstName} 会在 ${formatTime(b.start)} 上门，之后你会收到照片动态。`);
  return (
    <p className="mt-2 flex items-start gap-2 rounded-field bg-secondary/60 px-3.5 py-2.5 text-label text-primary-pressed">
      <ChevronRight className="mt-0.5 size-4 shrink-0" aria-hidden />
      {text}
    </p>
  );
}
