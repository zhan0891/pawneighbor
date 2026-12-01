import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { BadgeCheck, Bell, CalendarDays, Camera, MapPin, Search, ShieldCheck } from "lucide-react";
import { Screen } from "../components/layout";
import { LogoMark } from "../components/brand";
import { Button, Chip, Dropdown, IconButton, SectionTitle, cx } from "../components/ui";
import { BookingCard, MiniSitterCard, SitterCard } from "../components/cards";
import { PetAvatar } from "../components/art";
import { SERVICE_ICON, WINDOW_OPTIONS, dayOptions } from "../components/options";
import { DEFAULT_FILTERS, filtersToParams, searchProviders } from "../lib/availability";
import { OWNER, PROVIDERS, SERVICES } from "../lib/mock-data";
import { useStore } from "../lib/store";
import { greeting } from "../lib/time";
import type { SearchFilters, ServiceId, TimeWindow } from "../lib/types";

export default function Home() {
  const { state, now, toast } = useStore();
  const navigate = useNavigate();
  const [service, setService] = useState<ServiceId>(DEFAULT_FILTERS.service);
  const [day, setDay] = useState(0);
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("evening");

  const active = state.bookings.filter((b) => b.status === "pending" || b.status === "confirmed");
  const tonight = searchProviders({ ...DEFAULT_FILTERS, service: "drop-in" });

  const go = (overrides: Partial<SearchFilters> = {}) =>
    navigate(`/search?${filtersToParams({ ...DEFAULT_FILTERS, service, day, window: timeWindow, ...overrides })}`);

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
        {/* Search hero */}
        <section aria-labelledby="find-care" className="rounded-hero bg-primary p-4 text-white shadow-[0_14px_30px_-14px_rgb(14_124_107/0.6)]">
          <h2 id="find-care" className="text-h3 font-extrabold">
            Find care near you
          </h2>
          <p className="mt-0.5 flex items-center gap-1 text-label text-white/90">
            <MapPin className="size-4" aria-hidden /> {OWNER.city} · for {OWNER.pets.map((p) => p.name).join(" & ")}
          </p>
          <form
            className="mt-4 flex flex-col gap-3.5 rounded-[20px] bg-surface p-3.5 text-ink"
            onSubmit={(e) => {
              e.preventDefault();
              go();
            }}
          >
            <fieldset>
              <legend className="sr-only">Service</legend>
              <div className="grid grid-cols-3 gap-2">
                {SERVICES.map((s) => {
                  const Icon = SERVICE_ICON[s.id];
                  const sel = s.id === service;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-pressed={sel}
                      onClick={() => setService(s.id)}
                      className={cx(
                        "flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-[16px] border-[1.5px] px-1 text-center text-caption font-bold transition-colors focus-visible:ring-4 focus-visible:ring-primary/20 focus-visible:outline-none",
                        sel ? "border-primary bg-secondary text-primary-pressed" : "border-line bg-surface text-ink hover:border-primary/50",
                      )}
                    >
                      <Icon className="size-[22px]" aria-hidden strokeWidth={1.9} />
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div className="grid grid-cols-[1fr_1.2fr] gap-2">
              <div>
                <p id="home-day-label" className="mb-1.5 text-caption font-bold text-ink">
                  Date
                </p>
                <Dropdown id="home-day" labelledBy="home-day-label" value={day} onChange={setDay} options={dayOptions()} icon={<CalendarDays className="size-[18px]" aria-hidden />} menuWidth="210px" />
              </div>
              <div>
                <p id="home-time-label" className="mb-1.5 text-caption font-bold text-ink">
                  Time
                </p>
                <Dropdown id="home-time" labelledBy="home-time-label" value={timeWindow} onChange={setTimeWindow} options={WINDOW_OPTIONS} menuWidth="220px" align="right" />
              </div>
            </div>
            <Button type="submit" size="lg" block icon={<Search className="size-5" aria-hidden />}>
              Find care
            </Button>
          </form>
        </section>

        {/* Quick filters */}
        <div className="no-scrollbar -mx-5 -mt-1 flex gap-2 overflow-x-auto px-5" role="group" aria-label="Quick searches">
          <Chip onClick={() => go({ verifiedOnly: true })} icon={<BadgeCheck className="size-4" aria-hidden />}>
            Verified only
          </Chip>
          <Chip onClick={() => go({ maxPrice: 30 })}>Under $30</Chip>
          <Chip onClick={() => go({ pets: ["cat"] })}>Cats</Chip>
          <Chip onClick={() => go({ service: "dog-walk", pets: ["small-dog"] })}>Dog walks</Chip>
        </div>

        {active.length > 0 && (
          <section aria-labelledby="upcoming">
            <SectionTitle id="upcoming" action={<Link to="/bookings" className="text-label font-bold text-primary-pressed hover:underline">See all</Link>}>
              Upcoming
            </SectionTitle>
            <BookingCard b={active[0]} to={`/bookings/${active[0].id}`} />
          </section>
        )}

        <section aria-labelledby="tonight">
          <SectionTitle
            id="tonight"
            action={
              <button type="button" onClick={() => go({ service: "drop-in", day: 0, window: "evening" })} className="text-label font-bold text-primary-pressed hover:underline">
                See all {tonight.length}
              </button>
            }
          >
            Available tonight
          </SectionTitle>
          <ul className="flex flex-col gap-3">
            {tonight.slice(0, 2).map((p) => (
              <li key={p.id}>
                <SitterCard p={p} service="drop-in" to={`/sitters/${p.id}?${filtersToParams(DEFAULT_FILTERS)}`} />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="nearby">
          <SectionTitle id="nearby">Verified neighbours</SectionTitle>
          <ul className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-2" aria-label="Verified sitters nearby">
            {[...PROVIDERS]
              .filter((p) => p.verified)
              .sort((a, b) => a.distanceKm - b.distanceKm)
              .map((p) => (
                <li key={p.id}>
                  <MiniSitterCard p={p} />
                </li>
              ))}
          </ul>
        </section>

        <section aria-labelledby="pets" className="rounded-card bg-surface p-4 shadow-card">
          <div className="flex items-center justify-between">
            <h2 id="pets" className="text-h5 font-extrabold">
              Your pets
            </h2>
            <Link to="/profile" className="text-label font-bold text-primary-pressed hover:underline">
              Manage
            </Link>
          </div>
          <ul className="mt-3 flex gap-5">
            {OWNER.pets.map((p) => (
              <li key={p.id} className="flex items-center gap-2.5">
                <PetAvatar kind={p.kind} size={44} />
                <span className="text-label">
                  <span className="block font-bold">{p.name}</span>
                  <span className="text-muted">{p.kind === "cat" ? "Cat" : "Small dog"}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex items-start gap-3 rounded-card bg-secondary/60 p-4">
          <Camera className="mt-0.5 size-5 shrink-0 text-primary-pressed" aria-hidden />
          <p className="text-label text-primary-pressed">
            <span className="font-bold">Photo updates included.</span> Every visit ends with a photo, checklist and note from your sitter.
          </p>
        </div>
        <p className="-mt-2 flex items-start gap-2 text-caption text-muted">
          <ShieldCheck className="size-4 shrink-0" aria-hidden />
          Prototype: sitters, reviews and verification badges are fictional demo content.
        </p>
      </div>
    </Screen>
  );
}
