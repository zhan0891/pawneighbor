// Custom form controls (replace browser-default <select>, range, checkbox, radio, date).
// Each follows the matching WAI-ARIA pattern: listbox, slider, radiogroup, checkbox.
import { useEffect, useId, useLayoutEffect, useRef, useState, type InputHTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { Check, ChevronDown } from "lucide-react";
import { tr } from "../lib/i18n";

function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

// ---------------------------------------------------------------------------
// Dropdown (button + listbox popover)
// ---------------------------------------------------------------------------
export interface DropdownOption<T extends string | number> {
  value: T;
  label: string;
  sub?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export function Dropdown<T extends string | number>({
  id: idProp,
  value,
  onChange,
  options,
  icon,
  variant = "field",
  ariaLabel,
  labelledBy,
  invalid,
  disabled,
  className,
  menuWidth,
  align = "left",
}: {
  id?: string;
  value: T;
  onChange: (v: T) => void;
  options: DropdownOption<T>[];
  icon?: ReactNode;
  variant?: "field" | "chip";
  /** Prefix for the accessible name when there is no visible label, e.g. "Sort by". */
  ariaLabel?: string;
  /** id of a visible label element. */
  labelledBy?: string;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
  menuWidth?: string;
  align?: "left" | "right";
}) {
  const autoId = useId();
  const id = idProp ?? `dd${autoId.replace(/:/g, "")}`;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [placeUp, setPlaceUp] = useState(false);
  const [maxH, setMaxH] = useState(280);
  const [side, setSide] = useState<"left" | "right">(align);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === value));
  const selected = options[selectedIndex];

  const enabled = (i: number) => !options[i]?.disabled;
  const step = (from: number, dir: 1 | -1) => {
    let i = from;
    for (let n = 0; n < options.length; n++) {
      i = (i + dir + options.length) % options.length;
      if (enabled(i)) return i;
    }
    return from;
  };

  const openMenu = (at = selectedIndex) => {
    if (disabled) return;
    setActive(enabled(at) ? at : step(at, 1));
    setOpen(true);
  };
  const close = (focusTrigger = true) => {
    setOpen(false);
    if (focusTrigger) btnRef.current?.focus();
  };
  const choose = (i: number) => {
    if (!enabled(i)) return;
    onChange(options[i].value);
    close();
  };

  // Place below, or flip above when there isn't room (also inside scrolling sheets).
  useLayoutEffect(() => {
    if (!open || !btnRef.current) return;
    const r = btnRef.current.getBoundingClientRect();
    let bottomLimit = window.innerHeight;
    let topLimit = 0;
    for (let el = btnRef.current.parentElement; el; el = el.parentElement) {
      const s = getComputedStyle(el);
      if (/(auto|scroll|hidden)/.test(s.overflowY)) {
        const pr = el.getBoundingClientRect();
        bottomLimit = Math.min(bottomLimit, pr.bottom);
        topLimit = Math.max(topLimit, pr.top);
        break;
      }
    }
    const below = bottomLimit - r.bottom - 12;
    const above = r.top - topLimit - 12;
    const want = Math.min(options.length * 48 + 12, 300);
    const up = below < want && above > below;
    setPlaceUp(up);
    setMaxH(Math.max(140, Math.min(300, up ? above : below)));
    // Keep the menu inside the screen horizontally: prefer `align`, flip if it would overflow.
    const menuW = listRef.current?.offsetWidth ?? r.width;
    const frame = (btnRef.current.closest("main, dialog") ?? document.body).getBoundingClientRect();
    const fitsLeft = r.left + menuW <= frame.right - 8;
    const fitsRight = r.right - menuW >= frame.left + 8;
    setSide(align === "right" ? (fitsRight ? "right" : "left") : fitsLeft ? "left" : "right");
    listRef.current?.focus({ preventScroll: true });
  }, [open, options.length, align]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (open) listRef.current?.querySelector<HTMLElement>(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const onTriggerKey = (e: KeyboardEvent) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openMenu(e.key === "ArrowUp" ? step(selectedIndex, -1) : selectedIndex);
    }
  };
  const onListKey = (e: KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActive((a) => step(a, 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActive((a) => step(a, -1));
        break;
      case "Home":
        e.preventDefault();
        setActive(step(options.length - 1, 1));
        break;
      case "End":
        e.preventDefault();
        setActive(step(0, -1));
        break;
      case "Enter":
      case " ":
        e.preventDefault();
        choose(active);
        break;
      case "Escape":
        e.preventDefault();
        e.stopPropagation(); // don't also close a parent <dialog>
        close();
        break;
      case "Tab":
        setOpen(false);
        break;
      default:
        if (e.key.length === 1) {
          const k = e.key.toLowerCase();
          const start = active + 1;
          for (let n = 0; n < options.length; n++) {
            const i = (start + n) % options.length;
            if (enabled(i) && options[i].label.toLowerCase().startsWith(k)) {
              setActive(i);
              break;
            }
          }
        }
    }
  };

  const valueId = `${id}-value`;
  return (
    <div ref={wrapRef} className={cx("relative", variant === "chip" ? "inline-block shrink-0" : "w-full", className)}>
      <button
        ref={btnRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        aria-labelledby={labelledBy ? `${labelledBy} ${valueId}` : undefined}
        aria-label={!labelledBy && ariaLabel ? `${ariaLabel}: ${selected?.label ?? ""}` : undefined}
        aria-invalid={invalid || undefined}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onTriggerKey}
        className={cx(
          "flex items-center gap-2 text-left transition-[border-color,box-shadow,background-color] duration-150 focus-visible:outline-none",
          variant === "field"
            ? cx(
                "min-h-12 w-full rounded-field border-[1.5px] bg-surface px-3.5 text-body font-medium text-ink",
                invalid ? "border-error" : open ? "border-primary ring-4 ring-primary/15" : "border-line-strong hover:border-ink/50",
                "focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/20",
                "disabled:cursor-not-allowed disabled:border-line disabled:bg-disabled-bg disabled:text-disabled-text",
              )
            : cx(
                "min-h-10 rounded-full border-[1.5px] bg-surface pr-2.5 pl-3.5 text-label font-semibold text-ink",
                open ? "border-primary ring-4 ring-primary/15" : "border-line hover:border-primary/50",
                "focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/20",
              ),
        )}
      >
        {(selected?.icon ?? icon) && <span className="flex shrink-0 text-muted">{selected?.icon ?? icon}</span>}
        <span id={valueId} className="min-w-0 flex-1 truncate">
          {selected?.label}
        </span>
        <ChevronDown className={cx("size-4 shrink-0 text-muted transition-transform duration-150", open && "rotate-180 text-primary")} aria-hidden strokeWidth={2.4} />
      </button>

      {open && (
        <ul
          ref={listRef}
          id={`${id}-list`}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={labelledBy ?? id}
          aria-activedescendant={`${id}-opt-${active}`}
          onKeyDown={onListKey}
          style={{ maxHeight: maxH, width: menuWidth }}
          className={cx(
            "absolute z-40 animate-menu overflow-y-auto rounded-[16px] bg-surface p-1.5 shadow-pop focus:outline-none",
            menuWidth ? "" : variant === "field" ? "inset-x-0" : "min-w-full",
            side === "right" ? "right-0" : "left-0",
            placeUp ? "bottom-full mb-2 origin-bottom" : "top-full mt-2 origin-top",
          )}
        >
          {options.map((o, i) => {
            const sel = o.value === value;
            return (
              <li
                key={String(o.value)}
                id={`${id}-opt-${i}`}
                data-i={i}
                role="option"
                aria-selected={sel}
                aria-disabled={o.disabled || undefined}
                onPointerEnter={() => enabled(i) && setActive(i)}
                onClick={() => choose(i)}
                className={cx(
                  "flex min-h-11 cursor-pointer items-center gap-2.5 rounded-[11px] px-3 py-2 text-body select-none",
                  o.disabled && "cursor-not-allowed text-disabled-text",
                  sel ? "bg-secondary font-semibold text-primary-pressed" : i === active ? "bg-chip" : "",
                  sel && i === active && "ring-2 ring-primary/30 ring-inset",
                )}
              >
                {o.icon && <span className={cx("flex shrink-0", sel ? "text-primary-pressed" : "text-muted")}>{o.icon}</span>}
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{o.label}</span>
                  {o.sub && <span className={cx("block text-caption font-normal", sel ? "text-primary-pressed/90" : "text-muted")}>{o.sub}</span>}
                </span>
                {sel && <Check className="size-4 shrink-0" strokeWidth={3} aria-hidden />}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Day strip (radiogroup with roving focus) — replaces date <select>/<input type=date>
// ---------------------------------------------------------------------------
export function DayStrip({
  days,
  value,
  onChange,
  label,
}: {
  days: { value: number; top: string; main: string; disabled?: boolean; note?: string }[];
  value: number;
  onChange: (v: number) => void;
  label: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (from: number, dir: 1 | -1) => {
    let i = from;
    for (let n = 0; n < days.length; n++) {
      i = (i + dir + days.length) % days.length;
      if (!days[i].disabled) return i;
    }
    return from;
  };
  const onKey = (e: KeyboardEvent, i: number) => {
    const map: Record<string, () => number> = {
      ArrowRight: () => move(i, 1),
      ArrowDown: () => move(i, 1),
      ArrowLeft: () => move(i, -1),
      ArrowUp: () => move(i, -1),
    };
    const fn = map[e.key];
    if (!fn) return;
    e.preventDefault();
    const n = fn();
    onChange(days[n].value);
    refs.current[n]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={label} className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 py-1">
      {days.map((d, i) => {
        const sel = d.value === value;
        return (
          <button
            key={d.value}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={sel}
            aria-disabled={d.disabled || undefined}
            aria-label={`${d.top} ${d.main}${d.note ? `, ${d.note}` : ""}`}
            tabIndex={sel ? 0 : -1}
            onClick={() => !d.disabled && onChange(d.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cx(
              "flex min-h-[68px] w-[60px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[16px] border-[1.5px] transition-colors",
              sel
                ? "border-primary bg-primary text-white shadow-card"
                : d.disabled
                  ? "cursor-not-allowed border-line bg-chip text-disabled-text"
                  : "border-line bg-surface text-ink hover:border-primary/60",
            )}
          >
            <span className={cx("text-caption font-semibold", sel ? "text-white/90" : d.disabled ? "" : "text-muted")}>{d.top}</span>
            <span className="font-heading text-h4 font-extrabold">{d.main}</span>
            {d.disabled && <span className="text-[10px] leading-3">{tr("Full", "已满")}</span>}
          </button>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Slider (role=slider) — replaces <input type=range>
// ---------------------------------------------------------------------------
export function Slider({
  value,
  min,
  max,
  step = 1,
  onChange,
  labelledBy,
  valueText,
}: {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (v: number) => void;
  labelledBy: string;
  valueText: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const pct = ((value - min) / (max - min)) * 100;
  const clamp = (v: number) => Math.min(max, Math.max(min, Math.round(v / step) * step));
  const fromPointer = (clientX: number) => {
    const r = trackRef.current!.getBoundingClientRect();
    onChange(clamp(min + ((clientX - r.left) / r.width) * (max - min)));
  };
  return (
    <div
      ref={trackRef}
      className="relative flex h-11 cursor-pointer touch-none items-center"
      onPointerDown={(e) => {
        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
        setDragging(true);
        fromPointer(e.clientX);
        (e.currentTarget.querySelector("[role=slider]") as HTMLElement | null)?.focus();
      }}
      onPointerMove={(e) => dragging && fromPointer(e.clientX)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
    >
      <div className="h-1.5 w-full rounded-full bg-chip">
        <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      <div
        role="slider"
        tabIndex={0}
        aria-labelledby={labelledBy}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={valueText}
        onKeyDown={(e) => {
          const big = (max - min) / 10;
          const map: Record<string, number> = {
            ArrowRight: value + step,
            ArrowUp: value + step,
            ArrowLeft: value - step,
            ArrowDown: value - step,
            PageUp: value + big,
            PageDown: value - big,
            Home: min,
            End: max,
          };
          if (e.key in map) {
            e.preventDefault();
            onChange(clamp(map[e.key]));
          }
        }}
        className={cx(
          "absolute top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary bg-white shadow-md transition-transform focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none",
          dragging && "scale-110",
        )}
        style={{ left: `${pct}%` }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Checkbox & Radio — native inputs kept for semantics, visuals are custom.
// ---------------------------------------------------------------------------
export function Checkbox({
  label,
  description,
  className,
  ...rest
}: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; description?: ReactNode }) {
  const id = useId();
  const inputId = rest.id ?? id;
  return (
    <label htmlFor={inputId} className={cx("flex min-h-11 cursor-pointer items-center gap-3 py-2", rest.disabled && "cursor-not-allowed opacity-60", className)}>
      <input id={inputId} type="checkbox" className="peer sr-only" {...rest} />
      <span
        aria-hidden
        className="flex size-[22px] shrink-0 items-center justify-center rounded-[7px] border-[1.5px] border-line-strong bg-surface text-transparent transition-colors peer-checked:border-primary peer-checked:bg-primary peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-primary/25"
      >
        <Check className="size-3.5" strokeWidth={3.5} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-body text-ink">{label}</span>
        {description && <span className="text-caption text-muted">{description}</span>}
      </span>
    </label>
  );
}

export function RadioDot() {
  return (
    <span
      aria-hidden
      className="flex size-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-line-strong bg-surface transition-colors peer-checked:border-primary peer-checked:[&>span]:scale-100 peer-focus-visible:ring-4 peer-focus-visible:ring-primary/25 peer-disabled:border-line peer-disabled:bg-disabled-bg"
    >
      <span className="size-3 scale-0 rounded-full bg-primary transition-transform" />
    </span>
  );
}
