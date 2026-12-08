import { useState } from "react";
import { CalendarX } from "lucide-react";
import { Screen } from "../components/layout";
import { BookingCard } from "../components/cards";
import { ButtonLink, EmptyState, cx } from "../components/ui";
import { useStore } from "../lib/store";
import { useLang } from "../lib/i18n";

export default function Bookings() {
  const { state } = useStore();
  const { t } = useLang();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const upcoming = state.bookings.filter((b) => b.status === "pending" || b.status === "confirmed");
  const past = state.bookings
    .filter((b) => b.status === "completed" || b.status === "cancelled")
    .sort((a, b) => (b.dateISO + b.start).localeCompare(a.dateISO + a.start));
  const list = tab === "upcoming" ? upcoming : past;

  return (
    <Screen title={t("Bookings", "预约")} nav="owner">
      <div className="px-5 pt-4 pb-8">
        <div role="tablist" aria-label={t("Bookings", "预约")} className="grid grid-cols-2 rounded-field bg-disabled-bg/70 p-1">
          {(["upcoming", "past"] as const).map((k) => (
            <button
              key={k}
              role="tab"
              id={`tab-${k}`}
              aria-selected={tab === k}
              aria-controls="bookings-panel"
              onClick={() => setTab(k)}
              className={cx(
                "min-h-10 rounded-[9px] text-label font-semibold transition-colors",
                tab === k ? "bg-surface text-ink shadow-sm" : "text-muted hover:text-ink",
              )}
            >
              {k === "upcoming" ? t("Upcoming", "即将到来") : t("Past", "已结束")} ({k === "upcoming" ? upcoming.length : past.length})
            </button>
          ))}
        </div>
        <div id="bookings-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-4">
          {list.length ? (
            <ul className="flex flex-col gap-3">
              {list.map((b) => (
                <li key={b.id}>
                  <BookingCard b={b} to={`/bookings/${b.id}`} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              icon={<CalendarX className="size-7" aria-hidden />}
              title={tab === "upcoming" ? t("No upcoming bookings", "暂无即将到来的预约") : t("No past bookings", "暂无历史预约")}
              action={tab === "upcoming" && <ButtonLink to="/home">{t("Find care", "找照护")}</ButtonLink>}
            >
              {tab === "upcoming" ? t("When you request care, it shows up here with live status.", "提交预约后，会在这里显示实时状态。") : t("Completed and cancelled visits appear here.", "已完成和已取消的上门会显示在这里。")}
            </EmptyState>
          )}
        </div>
      </div>
    </Screen>
  );
}
