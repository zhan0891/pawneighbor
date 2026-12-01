import { Link } from "react-router";
import { Bell, Camera, ChevronRight, ClipboardCheck, Search, Sparkles, Zap } from "lucide-react";
import { Screen } from "../components/layout";
import { LogoMark } from "../components/brand";
import { ButtonLink, IconButton } from "../components/ui";
import { PetAvatar } from "../components/art";
import { BookingCard } from "../components/cards";
import { DEFAULT_FILTERS, filtersToParams, searchProviders } from "../lib/availability";
import { OWNER, providerById } from "../lib/mock-data";
import { useStore } from "../lib/store";
import { formatTime, greeting } from "../lib/time";
import type { Booking } from "../lib/types";

/** Simple, guided home: one primary action, one shortcut, and what to do next. */
export default function Home() {
  const { state, now, toast } = useStore();
  const active = state.bookings.filter((b) => b.status === "pending" || b.status === "confirmed");
  const tonightCount = searchProviders(DEFAULT_FILTERS).length;
  const petNames = OWNER.pets.map((p) => p.name).join(" & ");

  return (
    <Screen
      nav="owner"
      header={
        <header className="flex shrink-0 items-center justify-between bg-bg px-5 pt-[max(14px,env(safe-area-inset-top))] pb-2">
          <div className="flex items-center gap-3">
            <LogoMark size={40} />
            <div>
              <p className="text-caption text-muted">{greeting(now())},</p>
              <h1 className="text-h3 leading-6 font-extrabold">{OWNER.name.split(" ")[0]}</h1>
            </div>
          </div>
          <IconButton label="Notifications (demo — none yet)" onClick={() => toast("No new notifications")} className="border border-line bg-surface">
            <Bell className="size-5" aria-hidden />
          </IconButton>
        </header>
      }
    >
      <div className="flex flex-col gap-6 px-5 pt-3 pb-8">
        {/* 1 · Primary action */}
        <section aria-labelledby="hero" className="rounded-hero bg-primary p-5 text-white shadow-[0_14px_30px_-14px_rgb(14_124_107/0.6)]">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 py-1 pr-3 pl-1 text-label font-semibold">
            <span className="flex -space-x-2" aria-hidden>
              {OWNER.pets.map((p) => (
                <PetAvatar key={p.id} kind={p.kind} size={26} className="ring-2 ring-primary" />
              ))}
            </span>
            For {petNames}
          </p>
          <h2 id="hero" className="mt-3 text-h2 font-extrabold">
            Who’s looking after your pets?
          </h2>
          <p className="mt-1.5 text-label text-white/90">Answer 3 quick questions and we’ll show trusted sitters near you.</p>
          <ButtonLink
            to="/find"
            size="lg"
            block
            className="mt-5 bg-white! text-primary-pressed! shadow-none! hover:bg-secondary! active:bg-secondary-strong!"
            icon={<Search className="size-5" aria-hidden />}
          >
            Find a sitter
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
            <span className="block text-h6 font-bold">Need care tonight?</span>
            <span className="block text-label text-muted">
              Drop-in, 6–9 PM · {tonightCount} sitters free
            </span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-muted" aria-hidden />
        </Link>

        {/* 3 · What to do next (only when there is a booking) */}
        {active.length > 0 && (
          <section aria-labelledby="next">
            <h2 id="next" className="mb-3 text-h4 font-extrabold">
              Your booking
            </h2>
            <BookingCard b={active[0]} to={`/bookings/${active[0].id}`} />
            <NextStep b={active[0]} />
          </section>
        )}

        {/* 4 · How it works (first-time guidance) */}
        {active.length === 0 && (
          <section aria-labelledby="how" className="rounded-card bg-surface p-5 shadow-card">
            <h2 id="how" className="text-h4 font-extrabold">
              How PawNeighbor works
            </h2>
            <ol className="mt-4 flex flex-col gap-4">
              {[
                { icon: Search, title: "Tell us what you need", text: "Service, time and which pets." },
                { icon: ClipboardCheck, title: "Pick a trusted sitter", text: "Compare verification, reviews and price, then book." },
                { icon: Camera, title: "Get a photo update", text: "Your sitter sends a photo and checklist after each visit." },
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
          Prototype: sitters, reviews and verification badges are fictional demo content.
        </p>
      </div>
    </Screen>
  );
}

function NextStep({ b }: { b: Booking }) {
  const p = providerById(b.providerId)!;
  const text =
    b.status === "pending"
      ? `Next: ${p.firstName} reviews your care instructions and accepts.`
      : `Next: ${p.firstName} visits at ${formatTime(b.start)}. You’ll get a photo update afterwards.`;
  return (
    <p className="mt-2 flex items-start gap-2 rounded-field bg-secondary/60 px-3.5 py-2.5 text-label text-primary-pressed">
      <ChevronRight className="mt-0.5 size-4 shrink-0" aria-hidden />
      {text}
    </p>
  );
}
