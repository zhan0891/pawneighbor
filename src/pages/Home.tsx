import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Bell, CalendarDays, Clock, Dog, Footprints, Home as HomeIcon, MapPin, PawPrint, Search, ShieldCheck, Zap } from "lucide-react";
import { Screen } from "../components/layout";
import { Button, IconButton, SectionTitle, Select, cx } from "../components/ui";
import { BookingCard, MiniSitterCard } from "../components/cards";
import { DEFAULT_FILTERS, WINDOWS, filtersToParams, searchProviders } from "../lib/availability";
import { OWNER, PROVIDERS, SERVICES } from "../lib/mock-data";
import { useStore } from "../lib/store";
import { dayLabel, greeting } from "../lib/time";
import type { ServiceId, TimeWindow } from "../lib/types";
import { PetAvatar } from "../components/art";

const SHORT_WINDOW: Record<TimeWindow, string> = { any: "Any time", afternoon: "Afternoon 12–5", evening: "Evening 6–9", late: "Late 9–11" };

const SERVICE_ICON: Record<ServiceId, typeof Dog> = { "drop-in": HomeIcon, "dog-walk": Footprints, "pet-sitting": PawPrint };

export default function Home() {
  const { state, now, toast } = useStore();
  const navigate = useNavigate();
  const [service, setService] = useState<ServiceId>(DEFAULT_FILTERS.service);
  const [day, setDay] = useState(0);
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("evening");

  const active = state.bookings.filter((b) => b.status === "pending" || b.status === "confirmed");
  const tonightCount = searchProviders({ ...DEFAULT_FILTERS, service }).length;

  const search = (overrides: Partial<typeof DEFAULT_FILTERS> = {}) =>
    navigate(`/search?${filtersToParams({ ...DEFAULT_FILTERS, service, day, window: timeWindow, ...overrides })}`);

  return (
    <Screen
      nav="owner"
      header={
        <header className="flex shrink-0 items-center justify-between bg-bg px-5 pt-[max(12px,env(safe-area-inset-top))] pb-2">
          <div>
            <p className="text-label text-muted">{greeting(now())},</p>
            <h1 className="text-h2 font-extrabold">{OWNER.name.split(" ")[0]} 👋</h1>
          </div>
          <IconButton label="Notifications (demo — none yet)" onClick={() => toast("No new notifications")} className="border border-line bg-surface">
            <Bell className="size-5" aria-hidden />
          </IconButton>
        </header>
      }
    >
      <div className="flex flex-col gap-7 px-5 pt-2 pb-8">
        {/* Search card */}
        <section aria-labelledby="find-care" className="rounded-[20px] bg-primary p-4 text-white shadow-card">
          <h2 id="find-care" className="text-h4 font-bold">
            Find care near you
          </h2>
          <p className="mt-0.5 flex items-center gap-1 text-label text-white/85">
            <MapPin className="size-4" aria-hidden /> {OWNER.city} · for {OWNER.pets.map((p) => p.name).join(" & ")}
          </p>
          <form
            className="mt-4 flex flex-col gap-3 rounded-card bg-surface p-3 text-ink"
            onSubmit={(e) => {
              e.preventDefault();
              search();
            }}
          >
            <fieldset>
              <legend className="mb-2 text-label font-medium">Service</legend>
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
                        "flex min-h-[76px] flex-col items-center justify-center gap-1.5 rounded-field border px-1 text-center text-caption font-semibold transition-colors",
                        sel ? "border-primary bg-secondary text-primary-pressed" : "border-line bg-surface text-ink hover:border-primary/60",
                      )}
                    >
                      <Icon className="size-6" aria-hidden strokeWidth={1.75} />
                      {s.name}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div className="grid grid-cols-[1fr_1.35fr] gap-2">
              <div>
                <label htmlFor="home-day" className="mb-1 flex items-center gap-1 text-label font-medium">
                  <CalendarDays className="size-4 text-muted" aria-hidden /> Date
                </label>
                <Select id="home-day" value={day} onChange={(e) => setDay(Number(e.target.value))}>
                  {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                    <option key={d} value={d}>
                      {d === 0 ? "Today" : dayLabel(d)}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label htmlFor="home-time" className="mb-1 flex items-center gap-1 text-label font-medium">
                  <Clock className="size-4 text-muted" aria-hidden /> Time
                </label>
                <Select id="home-time" value={timeWindow} onChange={(e) => setTimeWindow(e.target.value as TimeWindow)}>
                  {(Object.keys(WINDOWS) as TimeWindow[]).map((w) => (
                    <option key={w} value={w}>
                      {SHORT_WINDOW[w]}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
            <p className="-mt-1 text-caption text-muted">Times are PM, Ottawa time.</p>
            <Button type="submit" size="lg" block icon={<Search className="size-5" aria-hidden />}>
              Find care
            </Button>
          </form>
        </section>

        {/* Same-day callout */}
        <section aria-labelledby="same-day" className="flex items-center gap-3 rounded-card border border-[#F5D08A] bg-accent-soft p-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-ink">
            <Zap className="size-5" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="same-day" className="text-h6 font-bold text-ink">
              Working late tonight?
            </h2>
            <p className="text-label text-ink/80">{tonightCount} trusted sitters can visit this evening.</p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => search({ day: 0, window: "evening" })} className="shrink-0 bg-surface">
            See who
          </Button>
        </section>

        {active.length > 0 && (
          <section aria-labelledby="upcoming">
            <SectionTitle id="upcoming" action={<Link to="/bookings" className="text-label font-semibold text-primary hover:underline">See all</Link>}>
              Upcoming
            </SectionTitle>
            <BookingCard b={active[0]} to={`/bookings/${active[0].id}`} />
          </section>
        )}

        <section aria-labelledby="nearby">
          <SectionTitle id="nearby" action={<Link to={`/search?${filtersToParams({ ...DEFAULT_FILTERS, window: "any", pets: [] })}`} className="text-label font-semibold text-primary hover:underline">See all</Link>}>
            Recommended nearby
          </SectionTitle>
          <ul className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-2" aria-label="Recommended sitters">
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

        <section aria-labelledby="pets" className="rounded-card border border-line bg-surface p-4">
          <div className="flex items-center justify-between">
            <h2 id="pets" className="text-h6 font-bold">
              Your pets
            </h2>
            <Link to="/profile" className="text-label font-semibold text-primary hover:underline">
              Manage
            </Link>
          </div>
          <ul className="mt-3 flex gap-4">
            {OWNER.pets.map((p) => (
              <li key={p.id} className="flex items-center gap-2">
                <PetAvatar kind={p.kind} size={40} />
                <span className="text-label">
                  <span className="block font-semibold">{p.name}</span>
                  <span className="text-muted">{p.kind === "cat" ? "Cat" : "Small dog"}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <p className="flex items-start gap-2 text-caption text-muted">
          <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
          Every booking includes a photo update after the visit. Verification badges and reviews in this prototype are fictional.
        </p>
      </div>
    </Screen>
  );
}

