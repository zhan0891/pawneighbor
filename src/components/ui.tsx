import { forwardRef, useEffect, useId, useRef, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router";
import { AlertCircle, BadgeCheck, CheckCircle2, ChevronDown, Clock, Loader2, ShieldAlert, Star, X, XCircle } from "lucide-react";
import type { BookingStatus } from "../lib/types";

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

// ---------- Buttons ----------
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "destructive";
export type ButtonSize = "md" | "lg" | "sm";

const base =
  "inline-flex select-none items-center justify-center gap-2 rounded-btn font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed aria-disabled:cursor-not-allowed";
const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover active:bg-primary-pressed disabled:bg-disabled-bg disabled:text-disabled-text aria-disabled:bg-disabled-bg aria-disabled:text-disabled-text",
  secondary:
    "border border-primary bg-surface text-primary hover:bg-secondary active:bg-[#99f0dd] disabled:border-line disabled:bg-disabled-bg disabled:text-disabled-text",
  tertiary: "text-primary hover:bg-secondary/70 active:bg-secondary disabled:text-disabled-text",
  destructive: "bg-error text-white hover:bg-[#991b1b] active:bg-[#7f1d1d] disabled:bg-disabled-bg disabled:text-disabled-text",
};
const sizes: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3 text-label",
  md: "min-h-11 px-4 text-label",
  lg: "min-h-13 px-5 text-[16px] leading-6",
};

export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", block = false, extra = "") {
  return cx(base, variants[variant], sizes[size], block && "w-full", extra);
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  loading?: boolean;
  icon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", block, loading, icon, className, children, disabled, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonClass(variant, size, block, className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Loader2 className="size-5 animate-spin" aria-hidden /> : icon}
      {children}
    </button>
  );
});

export function ButtonLink({
  variant = "primary",
  size = "md",
  block,
  icon,
  className,
  children,
  ...rest
}: LinkProps & { variant?: ButtonVariant; size?: ButtonSize; block?: boolean; icon?: ReactNode }) {
  return (
    <Link className={buttonClass(variant, size, block, className as string)} {...rest}>
      {icon}
      {children}
    </Link>
  );
}

export function IconButton({ label, children, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex size-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 active:bg-ink/10 disabled:text-disabled-text",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

// ---------- Form fields ----------
export function Field({
  label,
  helper,
  error,
  children,
  htmlFor,
  optional,
}: {
  label: string;
  helper?: ReactNode;
  error?: string;
  children: ReactNode;
  htmlFor: string;
  optional?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-label font-medium text-ink">
        {label}
        {optional && <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="flex items-center gap-1.5 text-caption font-medium text-error" role="alert">
          <AlertCircle className="size-4 shrink-0" aria-hidden /> {error}
        </p>
      ) : helper ? (
        <p id={`${htmlFor}-help`} className="text-caption text-muted">
          {helper}
        </p>
      ) : null}
    </div>
  );
}

const fieldBase =
  "w-full rounded-field border bg-surface px-3.5 text-body text-ink placeholder:text-muted/80 transition-colors focus:outline-none focus:ring-2 focus:ring-focus/30 focus:border-focus disabled:bg-disabled-bg disabled:text-disabled-text disabled:border-line";

export const TextInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(function TextInput(
  { invalid, className, ...rest },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cx(fieldBase, "min-h-12", invalid ? "border-error" : "border-line-strong", className)}
      {...rest}
    />
  );
});

export const TextArea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(function TextArea(
  { invalid, className, ...rest },
  ref,
) {
  return (
    <textarea
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cx(fieldBase, "min-h-28 py-3", invalid ? "border-error" : "border-line-strong", className)}
      {...rest}
    />
  );
});

export function Select({ invalid, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }) {
  return (
    <div className="relative">
      <select
        aria-invalid={invalid || undefined}
        className={cx(fieldBase, "min-h-12 appearance-none pr-10", invalid ? "border-error" : "border-line-strong", className)}
        {...rest}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2 text-muted" aria-hidden />
    </div>
  );
}

export function Checkbox({ label, description, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & { label: ReactNode; description?: ReactNode }) {
  const id = useId();
  return (
    <label htmlFor={rest.id ?? id} className={cx("flex min-h-11 cursor-pointer items-start gap-3 py-2", rest.disabled && "cursor-not-allowed opacity-60", className)}>
      <input id={rest.id ?? id} type="checkbox" className="mt-0.5 size-5 shrink-0 accent-primary" {...rest} />
      <span className="flex flex-col">
        <span className="text-body text-ink">{label}</span>
        {description && <span className="text-caption text-muted">{description}</span>}
      </span>
    </label>
  );
}

export function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  const id = useId();
  return (
    <div className="flex min-h-11 items-center justify-between gap-4 py-1">
      <span className="flex flex-col">
        <span id={id} className="text-body text-ink">
          {label}
        </span>
        {description && <span className="text-caption text-muted">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        onClick={() => onChange(!checked)}
        className={cx(
          "relative inline-flex h-8 w-13 shrink-0 items-center rounded-full border transition-colors",
          checked ? "border-primary bg-primary" : "border-line-strong bg-disabled-bg",
        )}
      >
        <span className={cx("inline-block size-6 rounded-full bg-white shadow transition-transform", checked ? "translate-x-6" : "translate-x-0.5")} />
      </button>
    </div>
  );
}

export function Chip({
  selected,
  children,
  icon,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean; icon?: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cx(
        "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-label font-medium whitespace-nowrap transition-colors",
        selected
          ? "border-primary bg-secondary text-primary-pressed"
          : "border-line-strong/60 bg-surface text-ink hover:border-primary hover:bg-secondary/40",
        "disabled:border-line disabled:bg-disabled-bg disabled:text-disabled-text",
        className,
      )}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}

// ---------- Display ----------
export function Card({ className, children, as: As = "div", ...rest }: { className?: string; children: ReactNode; as?: "div" | "section" | "article" | "li" } & Record<string, unknown>) {
  return (
    <As className={cx("rounded-card border border-line bg-surface shadow-card", className)} {...rest}>
      {children}
    </As>
  );
}

export function Rating({ rating, count, size = "sm" }: { rating: number; count?: number; size?: "sm" | "md" }) {
  return (
    <span className={cx("inline-flex items-center gap-1", size === "md" ? "text-body" : "text-label")}>
      <Star className={cx("fill-accent text-[#B45309]", size === "md" ? "size-5" : "size-4")} aria-hidden strokeWidth={1.5} />
      <span className="font-semibold text-ink">{rating.toFixed(1)}</span>
      {count != null && <span className="text-muted">({count} reviews)</span>}
      <span className="sr-only">out of 5 stars</span>
    </span>
  );
}

export function VerifiedBadge({ verified, compact }: { verified: boolean; compact?: boolean }) {
  return verified ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-0.5 text-caption font-semibold text-primary-pressed">
      <BadgeCheck className="size-3.5" aria-hidden /> {compact ? "Verified" : "ID verified"}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-disabled-bg px-2 py-0.5 text-caption font-medium text-[#4B5563]">
      <ShieldAlert className="size-3.5" aria-hidden /> Not verified
    </span>
  );
}

const statusStyles: Record<BookingStatus, { label: string; cls: string; Icon: typeof Clock }> = {
  pending: { label: "Awaiting sitter", cls: "bg-warning-soft text-warning", Icon: Clock },
  confirmed: { label: "Confirmed", cls: "bg-secondary text-primary-pressed", Icon: CheckCircle2 },
  completed: { label: "Completed", cls: "bg-success-soft text-success", Icon: CheckCircle2 },
  cancelled: { label: "Cancelled", cls: "bg-error-soft text-error", Icon: XCircle },
};

export function StatusBadge({ status, providerView }: { status: BookingStatus; providerView?: boolean }) {
  const s = statusStyles[status];
  const label = providerView && status === "pending" ? "New request" : s.label;
  return (
    <span className={cx("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-caption font-semibold", s.cls)}>
      <s.Icon className="size-3.5" aria-hidden /> {label}
    </span>
  );
}

export function SectionTitle({ children, action, id }: { children: ReactNode; action?: ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex items-end justify-between gap-3">
      <h2 id={id} className="text-h4 font-bold text-ink">
        {children}
      </h2>
      {action}
    </div>
  );
}

export function EmptyState({ icon, title, children, action }: { icon: ReactNode; title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-10 text-center">
      <div className="mb-4 flex size-16 items-center justify-center rounded-full bg-secondary text-primary">{icon}</div>
      <h3 className="text-h4 font-bold">{title}</h3>
      {children && <div className="mt-1.5 max-w-xs text-body text-muted">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function DemoNote({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cx("rounded-field border border-dashed border-line-strong/50 bg-bg px-3 py-2 text-caption text-muted", className)}>
      <span className="font-semibold text-ink">Demo · </span>
      {children}
    </p>
  );
}

// ---------- Modal (native <dialog>: focus trap, Esc, inert background for free) ----------
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  sheet = true,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  sheet?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={cx(
        "m-0 w-full max-w-[430px] bg-surface p-0 text-ink shadow-2xl backdrop:bg-ink/45 open:animate-fade-up",
        sheet
          ? "top-auto right-0 bottom-0 left-0 mx-auto max-h-[88dvh] rounded-t-[24px] md:top-1/2 md:bottom-auto md:-translate-y-1/2 md:rounded-[24px]"
          : "inset-0 m-auto max-w-[360px] rounded-[20px]",
      )}
    >
      {open && (
        <div className="flex max-h-[88dvh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
            <h2 id={titleId} className="text-h4 font-bold">
              {title}
            </h2>
            <IconButton label="Close" onClick={onClose} className="-mr-2">
              <X className="size-5" aria-hidden />
            </IconButton>
          </div>
          <div className="overflow-y-auto px-5 py-4">{children}</div>
          {footer && <div className="pb-safe border-t border-line px-5 pt-3">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cx("skeleton rounded-md", className)} aria-hidden />;
}
