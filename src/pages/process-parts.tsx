// Visual sections for /process: quick links, Assignment 5 wireframes, IA diagram, before/after.
import { Link, useNavigate } from "react-router";
import { ArrowRight, BookOpen, CalendarCheck, ExternalLink, MessageCircle, MousePointerClick, Palette, Search, User } from "lucide-react";
import type { ReactNode } from "react";
import { useStore } from "../lib/store";
import { DEFAULT_INSTRUCTIONS } from "./BookingNew";
import { dayOffsetISO } from "../lib/time";
import { cx } from "../components/ui";

const asset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

// ---------------------------------------------------------------------------
export function QuickLinks() {
  return (
    <nav aria-label="Submission links" className="mt-6 grid gap-3 sm:grid-cols-3">
      <QuickLink to="/" icon={<MousePointerClick className="size-5" aria-hidden />} title="Open clickable prototype" sub="Starts at the splash screen" primary />
      <QuickLink to="/design-system" icon={<Palette className="size-5" aria-hidden />} title="Design system" sub="Colour, type, components, accessibility" />
      <a
        href="#before-after"
        className="flex items-center gap-3 rounded-card bg-surface p-4 shadow-card ring-1 ring-line hover:ring-primary/50"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary-pressed">
          <BookOpen className="size-5" aria-hidden />
        </span>
        <span>
          <span className="block text-h6 font-bold">Before &amp; after</span>
          <span className="block text-caption text-muted">Assignment 5 → Assignment 6 changes</span>
        </span>
      </a>
    </nav>
  );
}

function QuickLink({ to, icon, title, sub, primary }: { to: string; icon: ReactNode; title: string; sub: string; primary?: boolean }) {
  return (
    <Link
      to={to}
      className={cx(
        "flex items-center gap-3 rounded-card p-4 shadow-card",
        primary ? "bg-primary text-white hover:bg-primary-hover" : "bg-surface ring-1 ring-line hover:ring-primary/50",
      )}
    >
      <span className={cx("flex size-10 shrink-0 items-center justify-center rounded-full", primary ? "bg-white/15" : "bg-secondary text-primary-pressed")}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-h6 font-bold">{title}</span>
        <span className={cx("block text-caption", primary ? "text-white/85" : "text-muted")}>{sub}</span>
      </span>
      <ArrowRight className="size-4 shrink-0" aria-hidden />
    </Link>
  );
}

// ---------------------------------------------------------------------------
export const A5_SCREENS = [
  { file: "process/a5/a5-1-home.jpg", title: "1 · Find pet care (home)" },
  { file: "process/a5/a5-2-results.jpg", title: "2 · Sitters nearby tonight" },
  { file: "process/a5/a5-3-profile.jpg", title: "3 · Sitter profile" },
  { file: "process/a5/a5-4-booking.jpg", title: "4 · Booking details" },
  { file: "process/a5/a5-5-confirmed.jpg", title: "5 · Booking confirmed" },
  { file: "process/a5/a5-6-update.jpg", title: "6 · Care update" },
];

export function Wireframes() {
  return (
    <>
      <p className="mb-4 max-w-3xl text-body text-muted">
        The hand-drawn paper prototype tested with classmates in Assignment 5. It already covered the full owner flow — home → results → profile → booking → confirmation →
        care update — which became the backbone of this high-fidelity prototype.
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {A5_SCREENS.map((s) => (
          <li key={s.file}>
            <figure className="overflow-hidden rounded-card bg-surface shadow-card ring-1 ring-line">
              <a href={asset(s.file)} target="_blank" rel="noreferrer" className="block bg-[#f4f2ee]">
                <img src={asset(s.file)} alt={`Assignment 5 paper wireframe: ${s.title.replace(/^\d · /, "")}`} loading="lazy" className="aspect-[3/5] w-full object-contain" />
              </a>
              <figcaption className="px-3 py-2 text-caption font-semibold">{s.title}</figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-caption text-muted">
        <a href={asset("process/a5/a5-paper-prototype.jpg")} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary-pressed hover:underline">
          View the original photo of the full sheet <ExternalLink className="size-3.5" aria-hidden />
        </a>
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
type Node = { label: string; to?: string; demo?: "confirmation" };
const IA: { tab: string; icon: typeof Search; to: string; children: Node[] }[] = [
  {
    tab: "Find Care",
    icon: Search,
    to: "/home",
    children: [
      { label: "Home", to: "/home" },
      { label: "Guided search (3 steps)", to: "/find" },
      { label: "Results + filters", to: "/search" },
      { label: "Sitter profile", to: "/sitters/alex" },
      { label: "Booking details", to: "/booking/new?sitter=alex&service=drop-in&day=0" },
      { label: "Confirmation", demo: "confirmation" },
    ],
  },
  {
    tab: "Bookings",
    icon: CalendarCheck,
    to: "/bookings",
    children: [
      { label: "Upcoming / Past", to: "/bookings" },
      { label: "Booking detail", to: "/bookings/PN-1987" },
      { label: "Care update", to: "/bookings/PN-1987/update" },
    ],
  },
  {
    tab: "Messages",
    icon: MessageCircle,
    to: "/messages",
    children: [
      { label: "Conversations", to: "/messages" },
      { label: "Chat with sitter", to: "/messages/alex" },
    ],
  },
  {
    tab: "Profile",
    icon: User,
    to: "/profile",
    children: [
      { label: "My pets & settings", to: "/profile" },
      { label: "Provider demo (requests → accept → send update)", to: "/provider" },
    ],
  },
];

export function IADiagram() {
  return (
    <figure aria-label="Information architecture diagram">
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[760px]">
          {/* root */}
          <div className="flex justify-center">
            <Link to="/" className="rounded-full bg-ink px-5 py-2.5 text-label font-bold text-white hover:bg-ink/85">
              Splash → PawNeighbor app
            </Link>
          </div>
          {/* connector to the 4 tabs */}
          <div className="relative mx-[12.5%] h-8" aria-hidden>
            <span className="absolute top-0 left-1/2 h-4 w-0.5 -translate-x-1/2 bg-line-strong/60" />
            <span className="absolute top-4 right-0 left-0 h-0.5 bg-line-strong/60" />
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className="absolute top-4 h-4 w-0.5 bg-line-strong/60" style={{ left: `${(i / 3) * 100}%` }} />
            ))}
          </div>
          <ol className="grid grid-cols-4 gap-4">
            {IA.map((t) => (
              <li key={t.tab} className="flex flex-col items-stretch">
                <Link to={t.to} className="flex items-center justify-center gap-2 rounded-card bg-primary px-3 py-3 text-h6 font-bold text-white hover:bg-primary-hover">
                  <t.icon className="size-5" aria-hidden /> {t.tab}
                </Link>
                <ul className="relative mt-3 ml-5 flex flex-col gap-2 border-l-2 border-line-strong/40 pl-4">
                  {t.children.map((c) => (
                    <li key={c.label} className="relative">
                      <span className="absolute top-1/2 -left-4 h-0.5 w-4 bg-line-strong/40" aria-hidden />
                      <IANode node={c} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-caption text-muted">
            <span className="font-semibold text-ink">Outside the tab bar:</span>
            <Link to="/design-system" className="rounded-full bg-surface px-3 py-1.5 ring-1 ring-line hover:ring-primary/50">
              Design system
            </Link>
            <Link to="/process" className="rounded-full bg-surface px-3 py-1.5 ring-1 ring-line hover:ring-primary/50">
              Process (this page)
            </Link>
          </div>
        </div>
      </div>
      <figcaption className="mt-2 text-caption text-muted">
        Four tab-bar sections from the Assignment 5 IA and their child screens. Every box is a working link into the prototype.
      </figcaption>
    </figure>
  );
}

function IANode({ node }: { node: Node }) {
  const cls = "block rounded-[12px] bg-surface px-3 py-2 text-label font-semibold shadow-card ring-1 ring-line hover:ring-primary/50";
  if (node.demo === "confirmation") return <ConfirmationLink className={cls}>{node.label}</ConfirmationLink>;
  return (
    <Link to={node.to!} className={cls}>
      {node.label}
    </Link>
  );
}

/**
 * The confirmation screen only exists for a just-made booking. Reuse the visitor's open
 * booking with Alex if there is one; otherwise create a sample request (labelled demo data).
 */
export function ConfirmationLink({ className, children }: { className?: string; children: ReactNode }) {
  const { state, createBooking } = useStore();
  const navigate = useNavigate();
  return (
    <button
      type="button"
      className={cx("w-full text-left", className)}
      onClick={() => {
        const existing = state.bookings.find((b) => !b.seeded && b.status === "pending");
        const b =
          existing ??
          createBooking({
            providerId: "alex",
            service: "drop-in",
            dateISO: dayOffsetISO(0),
            start: "19:00",
            end: "19:30",
            petIds: ["milo", "coco"],
            instructions: DEFAULT_INSTRUCTIONS,
            homeAccess: "Lockbox by the side door (code shared after confirmation)",
            price: 28,
            fee: 3,
            total: 31,
          });
        navigate(`/booking/confirmation?id=${b.id}`);
      }}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------------------
export function BeforeAfter({
  n,
  title,
  who,
  feedback,
  before,
  beforeAlt,
  beforeNote,
  after,
  afterAlt,
  changes,
  tryIt,
}: {
  n: number;
  title: string;
  who: string;
  feedback: string;
  before: string;
  beforeAlt: string;
  beforeNote: string;
  after: string;
  afterAlt: string;
  changes: string[];
  tryIt: { label: string; to: string };
}) {
  return (
    <article className="rounded-[24px] bg-surface p-5 shadow-card ring-1 ring-line">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-h3 font-extrabold">
          <span className="mr-2 inline-flex size-8 items-center justify-center rounded-full bg-primary text-label text-white">{n}</span>
          {title}
        </h3>
        <p className="text-label text-muted">
          Feedback from <span className="font-semibold text-ink">{who}</span>: {feedback}
        </p>
      </header>
      <div className="mt-5 grid items-start gap-5 md:grid-cols-[1fr_auto_1fr]">
        <figure>
          <p className="mb-2 inline-flex rounded-full bg-chip px-3 py-1 text-caption font-bold text-muted uppercase">Before · Assignment 5</p>
          <div className="flex h-[540px] items-center justify-center overflow-hidden rounded-[18px] bg-[#f4f2ee] ring-1 ring-line">
            <img src={asset(before)} alt={beforeAlt} loading="lazy" className="h-full w-full object-contain" />
          </div>
          <figcaption className="mt-2 text-label text-muted">{beforeNote}</figcaption>
        </figure>
        <div className="hidden h-[540px] items-center md:flex" aria-hidden>
          <span className="flex size-10 items-center justify-center rounded-full bg-secondary text-primary-pressed">
            <ArrowRight className="size-5" />
          </span>
        </div>
        <figure>
          <p className="mb-2 inline-flex rounded-full bg-secondary px-3 py-1 text-caption font-bold text-primary-pressed uppercase">After · Assignment 6</p>
          <div className="flex h-[540px] items-center justify-center overflow-hidden rounded-[18px] bg-[#E9EEEB] ring-1 ring-line">
            <img src={asset(after)} alt={afterAlt} loading="lazy" className="h-full w-auto rounded-[14px] object-contain shadow-card" />
          </div>
          <figcaption className="mt-2">
            <ul className="flex flex-col gap-1 text-label">
              {changes.map((c) => (
                <li key={c} className="flex items-start gap-2">
                  <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                  {c}
                </li>
              ))}
            </ul>
            <Link to={tryIt.to} className="mt-2 inline-flex items-center gap-1 text-label font-bold text-primary-pressed hover:underline">
              {tryIt.label} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </figcaption>
        </figure>
      </div>
    </article>
  );
}
