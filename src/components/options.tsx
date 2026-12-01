// Shared option lists for the custom Dropdown / DayStrip controls.
import { Clock, Footprints, Home, Moon, PawPrint, Sun, Sunset } from "lucide-react";
import type { DropdownOption } from "./controls";
import { SERVICES } from "../lib/mock-data";
import { dayLabel, dayOffsetISO, formatDate } from "../lib/time";
import type { ServiceId, SortKey, TimeWindow } from "../lib/types";

const i = "size-[18px]";

export const SERVICE_ICON: Record<ServiceId, typeof Home> = { "drop-in": Home, "dog-walk": Footprints, "pet-sitting": PawPrint };

export const serviceOptions = (available?: (id: ServiceId) => boolean): DropdownOption<ServiceId>[] =>
  SERVICES.map((s) => {
    const Icon = SERVICE_ICON[s.id];
    const off = available ? !available(s.id) : false;
    return {
      value: s.id,
      label: s.name,
      sub: off ? "Not offered" : s.durationMin >= 60 ? `${s.durationMin / 60} hours` : `${s.durationMin} min`,
      icon: <Icon className={i} aria-hidden />,
      disabled: off,
    };
  });

export const WINDOW_OPTIONS: DropdownOption<TimeWindow>[] = [
  { value: "any", label: "Any time", sub: "Whenever sitters are free", icon: <Clock className={i} aria-hidden /> },
  { value: "afternoon", label: "Afternoon", sub: "12–5 PM", icon: <Sun className={i} aria-hidden /> },
  { value: "evening", label: "Evening", sub: "6–9 PM", icon: <Sunset className={i} aria-hidden /> },
  { value: "late", label: "Late", sub: "9–11 PM", icon: <Moon className={i} aria-hidden /> },
];

export const dayOptions = (): DropdownOption<number>[] =>
  [0, 1, 2, 3, 4, 5, 6].map((d) => ({
    value: d,
    label: d === 0 ? "Today" : d === 1 ? "Tomorrow" : formatDate(dayOffsetISO(d), { weekday: "short" }),
    sub: formatDate(dayOffsetISO(d), { weekday: "short", month: "short", day: "numeric" }),
  }));

export const dayStrip = (disabled?: (d: number) => boolean) =>
  [0, 1, 2, 3, 4, 5, 6].map((d) => ({
    value: d,
    top: d === 0 ? "Today" : formatDate(dayOffsetISO(d), { weekday: "short" }),
    main: formatDate(dayOffsetISO(d), { day: "numeric" }),
    disabled: disabled?.(d),
    note: d > 1 ? dayLabel(d) : undefined,
  }));

export const SORT_OPTIONS: DropdownOption<SortKey>[] = [
  { value: "recommended", label: "Recommended", sub: "Verified & well-reviewed first" },
  { value: "price", label: "Lowest price" },
  { value: "rating", label: "Highest rated" },
  { value: "distance", label: "Closest" },
];
