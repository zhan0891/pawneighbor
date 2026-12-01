import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { ArrowUpDown, BadgeCheck, SearchX, SlidersHorizontal } from "lucide-react";
import { Screen } from "../components/layout";
import { Button, Chip, Modal, Select, Skeleton, Toggle } from "../components/ui";
import { SitterCard } from "../components/cards";
import {
  DEFAULT_FILTERS,
  PRICE_MAX,
  PRICE_MIN,
  WINDOWS,
  filtersToParams,
  paramsToFilters,
  searchProviders,
} from "../lib/availability";
import { PET_KIND_LABEL, SERVICES, serviceById } from "../lib/mock-data";
import { money } from "../lib/pricing";
import { dayLabel } from "../lib/time";
import type { PetKind, SearchFilters, SortKey, TimeWindow } from "../lib/types";

const SORT_LABEL: Record<SortKey, string> = {
  recommended: "Recommended",
  price: "Price: low to high",
  rating: "Highest rated",
  distance: "Closest",
};

export default function Search() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => paramsToFilters(params), [params]);
  const results = useMemo(() => searchProviders(filters), [filters]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const key = params.toString();

  // Brief loading state on each new search (simulated latency, no network).
  useEffect(() => {
    setLoading(true);
    const t = window.setTimeout(() => setLoading(false), 450);
    return () => window.clearTimeout(t);
  }, [key]);

  // replace: true so Back from results goes to the previous screen, not each filter tweak.
  const update = (patch: Partial<SearchFilters>) => setParams(filtersToParams({ ...filters, ...patch }), { replace: true });

  const dayText = filters.day === 0 ? "Tonight" : dayLabel(filters.day);
  const petText = filters.pets.length ? filters.pets.map((k) => PET_KIND_LABEL[k].replace(/s$/, "")).join(" + ") : "Any pet";
  const activeCount =
    Number(filters.verifiedOnly) + Number(filters.maxPrice !== DEFAULT_FILTERS.maxPrice) + Number(filters.window !== DEFAULT_FILTERS.window);

  return (
    <Screen title="Available sitters" back="/home" nav="owner">
      <div className="sticky top-0 z-10 border-b border-line bg-bg/95 px-5 pt-3 pb-3 backdrop-blur">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          className="flex w-full items-center gap-3 rounded-field border border-line-strong/50 bg-surface px-3.5 py-2.5 text-left hover:border-primary"
          aria-label={`Edit search: ${serviceById(filters.service).name}, ${dayText}, ${WINDOWS[filters.window].label}, ${petText}`}
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-h6 font-bold">{serviceById(filters.service).name}</span>
            <span className="block truncate text-caption text-muted">
              {dayText} · {WINDOWS[filters.window].label} · {petText}
            </span>
          </span>
          <span className="text-label font-semibold text-primary">Edit</span>
        </button>
        <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5" role="group" aria-label="Quick filters">
          <Chip selected={activeCount > 0} onClick={() => setSheetOpen(true)} icon={<SlidersHorizontal className="size-4" aria-hidden />}>
            Filters{activeCount > 0 && ` · ${activeCount}`}
          </Chip>
          <Chip selected={filters.verifiedOnly} onClick={() => update({ verifiedOnly: !filters.verifiedOnly })} icon={<BadgeCheck className="size-4" aria-hidden />}>
            Verified only
          </Chip>
          <label className="relative inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-line-strong/60 bg-surface pr-3 pl-3.5 text-label font-medium focus-within:ring-2 focus-within:ring-focus">
            <ArrowUpDown className="size-4" aria-hidden />
            <span className="sr-only">Sort by</span>
            <select
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value as SortKey })}
              className="appearance-none bg-transparent pr-1 focus:outline-none"
            >
              {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
                <option key={k} value={k}>
                  {SORT_LABEL[k]}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="px-5 pt-4 pb-8">
        <p className="mb-3 text-label text-muted" aria-live="polite">
          {loading ? "Searching…" : `${results.length} ${results.length === 1 ? "sitter" : "sitters"} available · prices in CAD`}
        </p>
        {loading ? (
          <ul className="flex flex-col gap-3" aria-hidden>
            {[0, 1, 2].map((i) => (
              <li key={i} className="rounded-card border border-line bg-surface p-4">
                <div className="flex gap-3">
                  <Skeleton className="size-[60px] rounded-full" />
                  <div className="flex flex-1 flex-col gap-2">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-5 w-24 rounded-full" />
                  </div>
                </div>
                <Skeleton className="mt-4 h-3 w-3/4" />
              </li>
            ))}
          </ul>
        ) : results.length ? (
          <ul className="flex flex-col gap-3">
            {results.map((p) => (
              <li key={p.id}>
                <SitterCard p={p} service={filters.service} day={filters.day} to={`/sitters/${p.id}?${filtersToParams(filters)}`} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="rounded-card border border-line bg-surface">
            <div className="flex flex-col items-center px-6 py-10 text-center">
              <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-secondary text-primary">
                <SearchX className="size-7" aria-hidden />
              </div>
              <h2 className="text-h4 font-bold">No sitters match</h2>
              <p className="mt-1.5 max-w-xs text-body text-muted">Try a wider time window, a higher price limit, or turn off “Verified only”.</p>
              <Button className="mt-5" variant="secondary" onClick={() => setParams(filtersToParams({ ...DEFAULT_FILTERS, service: filters.service, day: filters.day }), { replace: true })}>
                Reset filters
              </Button>
            </div>
          </div>
        )}
      </div>

      <FilterSheet
        open={sheetOpen}
        initial={filters}
        onClose={() => setSheetOpen(false)}
        onApply={(f) => {
          setParams(filtersToParams(f), { replace: true });
          setSheetOpen(false);
        }}
      />
    </Screen>
  );
}

function FilterSheet({
  open,
  initial,
  onClose,
  onApply,
}: {
  open: boolean;
  initial: SearchFilters;
  onClose: () => void;
  onApply: (f: SearchFilters) => void;
}) {
  const [f, setF] = useState(initial);
  useEffect(() => {
    if (open) setF(initial);
  }, [open, initial]);
  const preview = searchProviders(f).length;
  const togglePet = (k: PetKind) => setF((x) => ({ ...x, pets: x.pets.includes(k) ? x.pets.filter((p) => p !== k) : [...x.pets, k] }));

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Filters"
      footer={
        <div className="flex gap-3">
          <Button variant="tertiary" onClick={() => setF({ ...DEFAULT_FILTERS })}>
            Reset
          </Button>
          <Button block onClick={() => onApply(f)}>
            Show {preview} {preview === 1 ? "sitter" : "sitters"}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-6">
        <fieldset>
          <legend className="mb-2 text-h6 font-bold">Service</legend>
          <div className="flex flex-wrap gap-2">
            {SERVICES.map((s) => (
              <Chip key={s.id} selected={f.service === s.id} onClick={() => setF({ ...f, service: s.id })}>
                {s.name}
              </Chip>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-[1fr_1.4fr]">
          <div>
            <label htmlFor="f-day" className="mb-1.5 block text-h6 font-bold">
              Date
            </label>
            <Select id="f-day" value={f.day} onChange={(e) => setF({ ...f, day: Number(e.target.value) })}>
              {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                <option key={d} value={d}>
                  {d === 0 ? "Today" : dayLabel(d)}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label htmlFor="f-time" className="mb-1.5 block text-h6 font-bold">
              Time
            </label>
            <Select id="f-time" value={f.window} onChange={(e) => setF({ ...f, window: e.target.value as TimeWindow })}>
              {(Object.keys(WINDOWS) as TimeWindow[]).map((w) => (
                <option key={w} value={w}>
                  {WINDOWS[w].label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <fieldset>
          <legend className="mb-1 text-h6 font-bold">Must care for</legend>
          <p className="mb-2 text-caption text-muted">Sitters must accept every pet you select.</p>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(PET_KIND_LABEL) as PetKind[]).map((k) => (
              <Chip key={k} selected={f.pets.includes(k)} onClick={() => togglePet(k)}>
                {PET_KIND_LABEL[k]}
              </Chip>
            ))}
          </div>
        </fieldset>

        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <label htmlFor="f-price" className="text-h6 font-bold">
              Max price per visit
            </label>
            <span className="text-label font-semibold">{money(f.maxPrice)} CAD</span>
          </div>
          <input
            id="f-price"
            type="range"
            min={PRICE_MIN}
            max={PRICE_MAX}
            step={1}
            value={f.maxPrice}
            onChange={(e) => setF({ ...f, maxPrice: Number(e.target.value) })}
            className="h-11 w-full accent-primary"
            aria-valuetext={`${f.maxPrice} dollars`}
          />
          <div className="flex justify-between text-caption text-muted">
            <span>{money(PRICE_MIN)}</span>
            <span>{money(PRICE_MAX)}</span>
          </div>
        </div>

        <div className="border-t border-line pt-3">
          <Toggle
            checked={f.verifiedOnly}
            onChange={(v) => setF({ ...f, verifiedOnly: v })}
            label="ID-verified sitters only"
            description="Hide sitters who haven't completed (demo) ID checks."
          />
        </div>

        <div>
          <label htmlFor="f-sort" className="mb-1.5 block text-h6 font-bold">
            Sort by
          </label>
          <Select id="f-sort" value={f.sort} onChange={(e) => setF({ ...f, sort: e.target.value as SortKey })}>
            {(Object.keys(SORT_LABEL) as SortKey[]).map((k) => (
              <option key={k} value={k}>
                {SORT_LABEL[k]}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </Modal>
  );
}
