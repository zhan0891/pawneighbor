import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { ArrowUpDown, BadgeCheck, SearchX } from "lucide-react";
import { Screen } from "../components/layout";
import { Button, Chip, Dropdown, Skeleton } from "../components/ui";
import { sortOptions } from "../components/options";
import { SitterCard } from "../components/cards";
import { DEFAULT_FILTERS, WINDOWS, filtersToParams, paramsToFilters, searchProviders } from "../lib/availability";
import { serviceById } from "../lib/mock-data";
import { lService, petKindLabel } from "../lib/mock-data-zh";
import { useLang } from "../lib/i18n";
import { dayLabel } from "../lib/time";
import type { SearchFilters } from "../lib/types";


export default function Search() {
  const [params, setParams] = useSearchParams();
  const { t } = useLang();
  const filters = useMemo(() => paramsToFilters(params), [params]);
  const results = useMemo(() => searchProviders(filters), [filters]);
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

  const dayText = filters.day === 0 ? t("Tonight", "今晚") : dayLabel(filters.day);
  const serviceName = lService(serviceById(filters.service)).name;
  const petText = filters.pets.length ? filters.pets.map((k) => petKindLabel(k, false)).join(" + ") : t("Any pet", "任何宠物");

  return (
    <Screen title={t("Available sitters", "可预约的保姆")} back="/home" nav="owner">
      <div className="sticky top-0 z-10 border-b border-line bg-bg/95 px-5 pt-3 pb-3 backdrop-blur">
        <Link
          to="/find"
          className="flex w-full items-center gap-3 rounded-[16px] bg-surface px-4 py-3 text-left shadow-card ring-1 ring-line hover:ring-primary/50 focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none"
          aria-label={`${t("Edit search", "修改搜索")}: ${serviceName}, ${dayText}, ${WINDOWS[filters.window].label}, ${petText}`}
        >
          <span className="min-w-0 flex-1">
            <span className="block truncate text-h6 font-bold">{serviceName}</span>
            <span className="block truncate text-caption text-muted">
              {dayText} · {WINDOWS[filters.window].label} · {petText}
            </span>
          </span>
          <span className="rounded-full bg-secondary px-3 py-1.5 text-label font-bold text-primary-pressed">{t("Edit", "修改")}</span>
        </Link>
        <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5" role="group" aria-label={t("Quick filters", "快速筛选")}>
          <Chip selected={filters.verifiedOnly} onClick={() => update({ verifiedOnly: !filters.verifiedOnly })} icon={<BadgeCheck className="size-4" aria-hidden />}>
            {t("Verified only", "只看已认证")}
          </Chip>
        </div>
      </div>

      <div className="px-5 pt-4 pb-8">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-label text-muted" aria-live="polite">
            {loading ? t("Searching…", "搜索中…") : t(`${results.length} ${results.length === 1 ? "sitter" : "sitters"} · CAD`, `${results.length} 位保姆 · 加元`)}
          </p>
          <Dropdown
            variant="chip"
            ariaLabel={t("Sort by", "排序方式")}
            value={filters.sort}
            onChange={(v) => update({ sort: v })}
            options={sortOptions()}
            icon={<ArrowUpDown className="size-4" aria-hidden />}
            menuWidth="240px"
            align="right"
          />
        </div>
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
              <h2 className="text-h4 font-bold">{t("No sitters match", "没有符合条件的保姆")}</h2>
              <p className="mt-1.5 max-w-xs text-body text-muted">{t("Try a different time, or turn off “Verified only”.", "试试换个时间，或关闭“只看已认证”。")}</p>
              <Button className="mt-5" variant="secondary" onClick={() => setParams(filtersToParams({ ...DEFAULT_FILTERS, service: filters.service, day: filters.day }), { replace: true })}>
                {t("Reset filters", "重置筛选")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </Screen>
  );
}
