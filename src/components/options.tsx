// Shared option lists for the custom Dropdown / DayStrip controls.
// These are functions so the labels follow the current language (see lib/i18n).
import { Clock, Footprints, Home, Moon, PawPrint, Sun, Sunset } from "lucide-react";
import type { DropdownOption } from "./controls";
import { SERVICES } from "../lib/mock-data";
import { lService } from "../lib/mock-data-zh";
import { tr } from "../lib/i18n";
import { dayLabel, dayOffsetISO, formatDate } from "../lib/time";
import type { ServiceId, SortKey, TimeWindow } from "../lib/types";

const i = "size-[18px]";

export const SERVICE_ICON: Record<ServiceId, typeof Home> = { "drop-in": Home, "dog-walk": Footprints, "pet-sitting": PawPrint };

export const serviceOptions = (available?: (id: ServiceId) => boolean): DropdownOption<ServiceId>[] =>
  SERVICES.map((raw) => {
    const s = lService(raw);
    const Icon = SERVICE_ICON[s.id];
    const off = available ? !available(s.id) : false;
    const dur = s.durationMin >= 60 ? tr(`${s.durationMin / 60} hours`, `${s.durationMin / 60} 小时`) : tr(`${s.durationMin} min`, `${s.durationMin} 分钟`);
    return {
      value: s.id,
      label: s.name,
      sub: off ? tr("Not offered", "不提供") : dur,
      icon: <Icon className={i} aria-hidden />,
      disabled: off,
    };
  });

export const windowOptions = (): DropdownOption<TimeWindow>[] => [
  { value: "any", label: tr("Any time", "任何时间"), sub: tr("Whenever sitters are free", "保姆有空就行"), icon: <Clock className={i} aria-hidden /> },
  { value: "afternoon", label: tr("Afternoon", "下午"), sub: tr("12–5 PM", "12:00–17:00"), icon: <Sun className={i} aria-hidden /> },
  { value: "evening", label: tr("Evening", "傍晚"), sub: tr("6–9 PM", "18:00–21:00"), icon: <Sunset className={i} aria-hidden /> },
  { value: "late", label: tr("Late", "深夜"), sub: tr("9–11 PM", "21:00–23:00"), icon: <Moon className={i} aria-hidden /> },
];

export const dayOptions = (): DropdownOption<number>[] =>
  [0, 1, 2, 3, 4, 5, 6].map((d) => ({
    value: d,
    label: d === 0 ? tr("Today", "今天") : d === 1 ? tr("Tomorrow", "明天") : formatDate(dayOffsetISO(d), { weekday: "short" }),
    sub: formatDate(dayOffsetISO(d), { weekday: "short", month: "short", day: "numeric" }),
  }));

export const dayStrip = (disabled?: (d: number) => boolean) =>
  [0, 1, 2, 3, 4, 5, 6].map((d) => ({
    value: d,
    top: d === 0 ? tr("Today", "今天") : formatDate(dayOffsetISO(d), { weekday: "short" }),
    main: formatDate(dayOffsetISO(d), { day: "numeric" }).replace("日", ""),
    disabled: disabled?.(d),
    note: d > 1 ? dayLabel(d) : undefined,
  }));

export const sortOptions = (): DropdownOption<SortKey>[] => [
  { value: "recommended", label: tr("Recommended", "推荐"), sub: tr("Verified & well-reviewed first", "已认证、好评优先") },
  { value: "price", label: tr("Lowest price", "价格最低") },
  { value: "rating", label: tr("Highest rated", "评分最高") },
  { value: "distance", label: tr("Closest", "距离最近") },
];
