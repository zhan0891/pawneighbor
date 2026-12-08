import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router";
import { BookOpen, CalendarCheck, ChevronLeft, ClipboardList, LayoutGrid, Menu, MessageCircle, Palette, Presentation, RotateCcw, Search, Smartphone, User, CheckCircle2 } from "lucide-react";
import { useStore, unreadCount } from "../lib/store";
import { tr, useLang } from "../lib/i18n";
import { Logo } from "./brand";
import { IconButton, Modal, cx } from "./ui";
import { formatInstantTime } from "../lib/time";

/** Left sidebar on desktop + centered phone frame; full-bleed app on mobile. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-[#E9EEEB] md:flex">
      <SiteSidebar showTask />
      <div className="md:flex md:min-h-dvh md:flex-1 md:items-center md:justify-center md:p-8">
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
    </div>
  );
}

const DOC_ROUTES = ["/design-system", "/process", "/testing", "/presentation"];

function useSiteLinks() {
  return [
    { to: "/home", label: tr("Prototype", "原型"), icon: Smartphone, app: true },
    { to: "/design-system", label: tr("Design system", "设计系统"), icon: Palette },
    { to: "/process", label: tr("Research & process", "研究与过程"), icon: BookOpen },
    { to: "/testing", label: tr("Usability testing", "可用性测试"), icon: ClipboardList },
    { to: "/presentation", label: tr("Final presentation", "期末展示"), icon: Presentation },
  ];
}

function SiteNavList({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation();
  const links = useSiteLinks();
  return (
    <nav aria-label={tr("Project", "项目")}>
      <ul className="flex flex-col gap-1">
        {links.map((l) => {
          const active = l.app ? !DOC_ROUTES.some((r) => pathname.startsWith(r)) : pathname.startsWith(l.to);
          return (
            <li key={l.to}>
              <Link
                to={l.to}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cx(
                  "flex min-h-11 items-center gap-3 rounded-[12px] px-3 text-label font-semibold transition-colors",
                  active ? "bg-secondary text-primary-pressed" : "text-ink hover:bg-chip",
                )}
              >
                <l.icon className={cx("size-5", active ? "text-primary-pressed" : "text-muted")} aria-hidden />
                {l.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function SidebarFooter() {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-line pt-4">
      <span className="text-caption font-semibold text-muted">{tr("Language", "语言")}</span>
      <LangSwitch />
    </div>
  );
}

/** Prototype-only: restore the demo to its starting state before the next tester. */
function ResetDemoButton() {
  const { reset, toast, state } = useStore();
  const nav = useNavigate();
  const added = state.bookings.filter((b) => !b.seeded).length;
  return (
    <button
      type="button"
      onClick={() => {
        reset();
        nav("/home");
        toast(tr("Prototype reset — ready for the next tester", "原型已重置，可以开始下一位测试"));
      }}
      className="mt-3 flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-line bg-surface px-3 text-label font-semibold text-ink hover:border-primary/50 hover:bg-secondary/40"
    >
      <RotateCcw className="size-4 text-primary" aria-hidden /> {tr("Reset for next tester", "重置，换下一位测试者")}
      {added > 0 && <span className="text-caption font-normal text-muted">({tr(`${added} new booking${added > 1 ? "s" : ""}`, `${added} 个新预约`)})</span>}
    </button>
  );
}

/** Desktop left sidebar shared by every page. */
function SiteSidebar({ showTask }: { showTask?: boolean }) {
  const { now } = useStore();
  return (
    <aside
      className="sticky top-0 hidden h-dvh w-[252px] shrink-0 flex-col gap-5 overflow-y-auto border-r border-line bg-surface p-4 md:flex print:hidden"
      aria-label={tr("Site navigation", "网站导航")}
    >
      <Link to="/home" className="px-1 pt-1" aria-label={tr("PawNeighbor prototype home", "PawNeighbor 原型首页")}>
        <Logo size={34} />
      </Link>
      <p className="-mt-3 px-1 text-caption text-muted">MAD9034 · Viggo (Wei Zhang)</p>
      <SiteNavList />
      {showTask && (
        <div className="rounded-card bg-bg p-3.5">
          <p className="text-caption font-bold tracking-wide text-primary uppercase">{tr("Test task", "测试任务")}</p>
          <p className="mt-1 text-caption leading-[18px] text-muted">
            {tr(
              "You need to work late tonight. Find and book a trustworthy sitter for this evening, make sure they know how to care for your pets, then check the care update.",
              "你今晚要加班。请找到并预约一位今晚有空、可信的保姆，确保他知道怎么照顾你的宠物，然后查看照护动态。",
            )}
          </p>
          <p className="mt-2 text-caption text-muted">
            {tr("Demo clock", "演示时钟")}: {formatInstantTime(now())} · {tr("Ottawa", "渥太华")}
          </p>
          <ResetDemoButton />
        </div>
      )}
      <div className="mt-auto">
        <SidebarFooter />
      </div>
    </aside>
  );
}

/** Mobile top bar with a menu drawer (doc pages and the presentation). */
function MobileTopBar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-bg/95 px-4 py-2.5 backdrop-blur md:hidden print:hidden">
      <Link to="/home" aria-label={tr("PawNeighbor prototype home", "PawNeighbor 原型首页")}>
        <Logo size={30} />
      </Link>
      <IconButton label={tr("Open menu", "打开菜单")} onClick={() => setOpen(true)} className="border border-line bg-surface">
        <Menu className="size-5" aria-hidden />
      </IconButton>
      <Modal open={open} onClose={() => setOpen(false)} title={tr("Menu", "菜单")}>
        <div className="flex flex-col gap-4">
          <SiteNavList onNavigate={() => setOpen(false)} />
          <SidebarFooter />
        </div>
      </Modal>
    </header>
  );
}

/** Page frame for non-app pages: left sidebar on desktop, top bar + menu on mobile. */
export function SiteFrame({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh bg-bg md:flex">
      <SiteSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileTopBar />
        {children}
      </div>
    </div>
  );
}

/** EN | 中文 segmented switch. */
export function LangSwitch({ className }: { className?: string }) {
  const { lang, setLang } = useLang();
  return (
    <div role="group" aria-label="Language / 语言" className={cx("inline-flex rounded-full bg-chip p-0.5 text-caption font-bold", className)}>
      {(
        [
          ["en", "EN", "English"],
          ["zh", "中文", "简体中文"],
        ] as const
      ).map(([v, label, full]) => (
        <button
          key={v}
          type="button"
          aria-pressed={lang === v}
          aria-label={full}
          onClick={() => setLang(v)}
          className={cx(
            "min-h-8 min-w-11 rounded-full px-2.5 transition-colors focus-visible:ring-4 focus-visible:ring-primary/25 focus-visible:outline-none",
            lang === v ? "bg-surface text-primary-pressed shadow-sm" : "text-muted hover:text-ink",
          )}
        >
          {label}
        </button>
      ))}
    </div>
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
  nav?: "owner";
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
              <IconButton label={tr("Back", "返回")} onClick={goBack} className="border border-line bg-surface">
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
    </div>
  );
}

function OwnerNav() {
  const { state } = useStore();
  const unread = state.conversations.reduce((n, c) => n + unreadCount(c), 0);
  const upcoming = state.bookings.filter((b) => b.status === "pending" || b.status === "confirmed").length;
  return (
    <nav aria-label={tr("Main", "主导航")} className="pb-safe z-10 shrink-0 border-t border-line bg-surface/95 pt-2 backdrop-blur">
      <ul className="grid grid-cols-4">
        <NavItem to="/home" icon={Search} label={tr("Find Care", "找保姆")} match={["/home", "/find", "/search", "/sitters", "/booking/"]} />
        <NavItem to="/bookings" icon={CalendarCheck} label={tr("Bookings", "预约")} badge={upcoming} match={["/bookings"]} />
        <NavItem to="/messages" icon={MessageCircle} label={tr("Messages", "消息")} badge={unread} badgeLabel={tr("unread", "条未读")} match={["/messages"]} />
        <NavItem to="/profile" icon={User} label={tr("Profile", "我的")} match={["/profile"]} />
      </ul>
    </nav>
  );
}

function NavItem({
  to,
  icon: Icon,
  label,
  badge,
  badgeLabel = tr("active", "个进行中"),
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
    <SiteFrame>
      <main id="main" className="mx-auto w-full max-w-5xl px-5 pt-8 pb-20 md:px-10">
        <h1 className="text-h1 font-extrabold sm:text-[36px] sm:leading-[44px]">{title}</h1>
        <div className="mt-3 max-w-3xl text-body text-muted">{intro}</div>
        {children}
      </main>
    </SiteFrame>
  );
}
