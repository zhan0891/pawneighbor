import { useEffect, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { BookOpen, CalendarCheck, ChevronLeft, ClipboardList, LayoutGrid, MessageCircle, Palette, RotateCcw, Search, User, ArrowLeftRight, CheckCircle2 } from "lucide-react";
import { useStore, unreadCount } from "../lib/store";
import { Logo } from "./brand";
import { IconButton, cx } from "./ui";
import { formatInstantTime } from "../lib/time";

/** Centered phone frame on desktop, full-bleed on mobile, plus a desktop side panel. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#E9EEEB] md:flex md:items-center md:justify-center md:gap-12 md:p-8">
      <DesktopPanel />
      <div
        className={cx(
          "relative mx-auto flex h-dvh w-full max-w-[430px] flex-col overflow-hidden bg-bg",
          "md:mx-0 md:h-[844px] md:max-h-[calc(100dvh-4rem)] md:w-[390px] md:shrink-0 md:rounded-[44px] md:border-[10px] md:border-[#16201D] md:shadow-phone",
        )}
      >
        {children}
        <Toasts />
      </div>
    </div>
  );
}

function DesktopPanel() {
  const { reset, toast, state, now } = useStore();
  const nav = useNavigate();
  return (
    <aside className="hidden w-[300px] shrink-0 flex-col gap-6 md:flex" aria-label="About this prototype">
      <Logo size={40} />
      <div>
        <p className="text-caption font-semibold tracking-wide text-primary uppercase">MAD9034 · Assignment 6</p>
        <h1 className="mt-1 text-h2 font-extrabold">Clickable high-fidelity prototype</h1>
        <p className="mt-2 text-body text-muted">A local pet care marketplace for busy owners in Ottawa. All people, prices, reviews and messages are fictional demo data.</p>
      </div>
      <div className="rounded-card bg-surface p-4 shadow-card">
        <p className="text-label font-bold">Test task</p>
        <p className="mt-1 text-label text-muted">
          “You unexpectedly need to work late tonight. Find and book a trustworthy nearby pet sitter who is available this evening. Make sure the sitter knows how to care for your pets, then check the care update.”
        </p>
        <p className="mt-3 text-caption text-muted">Demo clock: {formatInstantTime(now())} · Ottawa</p>
      </div>
      <nav className="flex flex-col gap-1" aria-label="Project documentation">
        <PanelLink to="/design-system" icon={<Palette className="size-5" aria-hidden />}>
          Design system
        </PanelLink>
        <PanelLink to="/process" icon={<BookOpen className="size-5" aria-hidden />}>
          Research, decisions &amp; test log
        </PanelLink>
        <button
          type="button"
          onClick={() => {
            reset();
            nav("/home");
            toast("Demo data reset");
          }}
          className="flex min-h-11 items-center gap-3 rounded-field px-3 text-label font-medium text-ink hover:bg-surface"
        >
          <RotateCcw className="size-5 text-muted" aria-hidden /> Reset demo data
          <span className="ml-auto text-caption text-muted">{state.bookings.filter((b) => !b.seeded).length} new</span>
        </button>
      </nav>
    </aside>
  );
}

function PanelLink({ to, icon, children }: { to: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Link to={to} className="flex min-h-11 items-center gap-3 rounded-field px-3 text-label font-medium text-ink hover:bg-surface">
      <span className="text-muted">{icon}</span>
      {children}
    </Link>
  );
}

export function useBack(fallback: string) {
  const navigate = useNavigate();
  return () => {
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (idx > 0) navigate(-1);
    else navigate(fallback);
  };
}

export function Screen({
  title,
  back,
  right,
  header,
  children,
  footer,
  nav,
  bodyClass,
}: {
  title?: string;
  back?: string;
  right?: ReactNode;
  header?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  nav?: "owner" | "provider";
  bodyClass?: string;
}) {
  const goBack = useBack(back ?? "/home");
  const { pathname } = useLocation();
  useEffect(() => {
    if (title) document.title = `${title} · PawNeighbor`;
  }, [title, pathname]);
  return (
    <div className="flex h-full min-h-0 flex-col">
      {header ??
        (title && (
          <header className="z-10 flex min-h-14 shrink-0 items-center gap-1 bg-bg/95 px-2 pt-[env(safe-area-inset-top)] backdrop-blur">
            {back ? (
              <IconButton label="Back" onClick={goBack} className="border border-line bg-surface">
                <ChevronLeft className="size-6" aria-hidden />
              </IconButton>
            ) : (
              <span className="w-3" />
            )}
            <h1 className="min-w-0 flex-1 truncate pl-1.5 text-h4 font-extrabold">{title}</h1>
            <div className="flex items-center">{right}</div>
          </header>
        ))}
      <main id="main" className={cx("min-h-0 flex-1 overflow-y-auto overscroll-contain", bodyClass)}>
        {children}
      </main>
      {footer && <div className="pb-safe z-10 shrink-0 border-t border-line bg-surface/95 px-5 pt-3 shadow-float backdrop-blur">{footer}</div>}
      {nav === "owner" && <OwnerNav />}
      {nav === "provider" && <ProviderNav />}
    </div>
  );
}

function OwnerNav() {
  const { state } = useStore();
  const unread = state.conversations.reduce((n, c) => n + unreadCount(c), 0);
  const upcoming = state.bookings.filter((b) => b.status === "pending" || b.status === "confirmed").length;
  return (
    <nav aria-label="Main" className="pb-safe z-10 shrink-0 border-t border-line bg-surface/95 pt-2 backdrop-blur">
      <ul className="grid grid-cols-4">
        <NavItem to="/home" icon={Search} label="Find Care" match={["/home", "/find", "/search", "/sitters", "/booking/"]} />
        <NavItem to="/bookings" icon={CalendarCheck} label="Bookings" badge={upcoming} match={["/bookings"]} />
        <NavItem to="/messages" icon={MessageCircle} label="Messages" badge={unread} badgeLabel="unread" match={["/messages"]} />
        <NavItem to="/profile" icon={User} label="Profile" match={["/profile"]} />
      </ul>
    </nav>
  );
}

function ProviderNav() {
  const { setRole } = useStore();
  const navigate = useNavigate();
  return (
    <nav aria-label="Provider" className="pb-safe z-10 shrink-0 border-t border-line bg-surface/95 pt-2 backdrop-blur">
      <ul className="grid grid-cols-2">
        <NavItem to="/provider" icon={ClipboardList} label="Requests" match={["/provider"]} />
        <li>
          <button
            type="button"
            onClick={() => {
              setRole("owner");
              navigate("/profile");
            }}
            className="flex min-h-13 w-full flex-col items-center justify-center gap-1 text-caption font-semibold text-muted hover:text-ink"
          >
            <span className="flex h-8 w-14 items-center justify-center">
              <ArrowLeftRight className="size-[22px]" aria-hidden strokeWidth={1.85} />
            </span>
            Owner view
          </button>
        </li>
      </ul>
    </nav>
  );
}

function NavItem({
  to,
  icon: Icon,
  label,
  badge,
  badgeLabel = "active",
  match,
}: {
  to: string;
  icon: typeof LayoutGrid;
  label: string;
  badge?: number;
  badgeLabel?: string;
  match: string[];
}) {
  const { pathname } = useLocation();
  const active = match.some((m) => pathname.startsWith(m));
  return (
    <li>
      <NavLink
        to={to}
        aria-current={active ? "page" : undefined}
        className={cx(
          "relative flex min-h-13 flex-col items-center justify-center gap-1 rounded-field text-caption font-semibold transition-colors",
          active ? "text-primary-pressed" : "text-muted hover:text-ink",
        )}
      >
        <span className={cx("relative flex h-8 w-14 items-center justify-center rounded-full transition-colors", active && "bg-secondary")}>
          <Icon className="size-[22px]" aria-hidden strokeWidth={active ? 2.25 : 1.85} />
          {!!badge && (
            <span className="absolute -top-1 right-1 min-w-5 rounded-full bg-error px-1 text-center text-[11px] leading-5 font-bold text-white ring-2 ring-surface">
              {badge}
              <span className="sr-only"> {badgeLabel}</span>
            </span>
          )}
        </span>
        <span className={cx(active && "font-bold")}>{label}</span>
      </NavLink>
    </li>
  );
}

function Toasts() {
  const { toasts } = useStore();
  return (
    <div aria-live="polite" role="status" className="pointer-events-none absolute inset-x-0 bottom-24 z-50 flex flex-col items-center gap-2 px-4">
      {toasts.map((t) => (
        <div key={t.id} className="flex animate-fade-up items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-label font-medium text-white shadow-lg">
          <CheckCircle2 className="size-4 text-secondary-strong" aria-hidden /> {t.text}
        </div>
      ))}
    </div>
  );
}

/** Plain page wrapper for documentation routes (outside the phone frame). */
export function DocPage({ title, intro, children }: { title: string; intro: ReactNode; children: ReactNode }) {
  useEffect(() => {
    document.title = `${title} · PawNeighbor`;
  }, [title]);
  return (
    <div className="min-h-dvh bg-bg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <Link to="/home" aria-label="PawNeighbor prototype home">
            <Logo size={32} />
          </Link>
          <nav aria-label="Documentation" className="flex flex-wrap gap-1 text-label font-medium">
            <DocLink to="/home">Prototype</DocLink>
            <DocLink to="/design-system">Design system</DocLink>
            <DocLink to="/process">Process</DocLink>
            <DocLink to="/testing">Testing</DocLink>
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-5xl px-5 pt-8 pb-20">
        <h1 className="text-h1 font-extrabold sm:text-[36px] sm:leading-[44px]">{title}</h1>
        <div className="mt-3 max-w-3xl text-body text-muted">{intro}</div>
        {children}
      </main>
    </div>
  );
}

function DocLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) => cx("rounded-full px-3 py-2", isActive ? "bg-secondary text-primary-pressed" : "text-ink hover:bg-surface")}
    >
      {children}
    </NavLink>
  );
}
