import { useState, type ReactNode } from "react";
import { Bell, CalendarCheck, Camera, ChevronLeft, Heart, MapPin, MessageCircle, PawPrint, Search, SendHorizontal, Star, User, BadgeCheck, Clock } from "lucide-react";
import { DocPage } from "../components/layout";
import { LogoMark, Logo, Wordmark } from "../components/brand";
import { Avatar, CarePhoto, PetAvatar } from "../components/art";
import { SitterCard } from "../components/cards";
import { Button, Card, Checkbox, Chip, Field, Modal, Rating, Select, StatusBadge, TextArea, TextInput, Toggle, VerifiedBadge, cx } from "../components/ui";
import { PROVIDERS } from "../lib/mock-data";

// ---- WCAG contrast (computed live from the HEX values shown) ----
function luminance(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const COLORS: { token: string; hex: string; use: string }[] = [
  { token: "primary", hex: "#0F766E", use: "Main CTA, active tab, links" },
  { token: "primary-hover", hex: "#0B554F", use: "Primary button hover" },
  { token: "primary-pressed", hex: "#084C46", use: "Pressed state; text on soft teal" },
  { token: "secondary", hex: "#CCFBF1", use: "Soft teal surface, selected chips" },
  { token: "accent", hex: "#F59E0B", use: "Decorative only (stars, highlights) — dark text on top" },
  { token: "background", hex: "#F9FAF6", use: "App background" },
  { token: "surface", hex: "#FFFFFF", use: "Cards, fields, sheets" },
  { token: "text", hex: "#131717", use: "Primary text" },
  { token: "muted", hex: "#596363", use: "Secondary text, captions" },
  { token: "border", hex: "#DCE1DF", use: "Card borders, dividers (decorative)" },
  { token: "border-strong", hex: "#7A8582", use: "Input borders (meaningful UI boundary)" },
  { token: "success", hex: "#15803D", use: "Completed, available" },
  { token: "warning", hex: "#B45309", use: "Pending, attention" },
  { token: "error", hex: "#B91C1C", use: "Errors, destructive" },
  { token: "disabled-bg", hex: "#E5E7EB", use: "Disabled surface" },
  { token: "disabled-text", hex: "#6B7280", use: "Disabled label" },
  { token: "focus", hex: "#0F766E", use: "2px focus ring, 2px offset" },
];

const PAIRS: { fg: string; bg: string; label: string; need: number; kind: string }[] = [
  { fg: "#FFFFFF", bg: "#0F766E", label: "White on primary (button label)", need: 4.5, kind: "Text" },
  { fg: "#FFFFFF", bg: "#0B554F", label: "White on primary-hover", need: 4.5, kind: "Text" },
  { fg: "#131717", bg: "#F9FAF6", label: "Text on background", need: 4.5, kind: "Text" },
  { fg: "#596363", bg: "#F9FAF6", label: "Muted on background", need: 4.5, kind: "Text" },
  { fg: "#596363", bg: "#FFFFFF", label: "Muted on surface", need: 4.5, kind: "Text" },
  { fg: "#0F766E", bg: "#FFFFFF", label: "Primary link on surface", need: 4.5, kind: "Text" },
  { fg: "#084C46", bg: "#CCFBF1", label: "Primary-pressed on secondary (chips, badges)", need: 4.5, kind: "Text" },
  { fg: "#131717", bg: "#F59E0B", label: "Text on accent", need: 4.5, kind: "Text" },
  { fg: "#15803D", bg: "#DCFCE7", label: "Success on success-soft", need: 4.5, kind: "Text" },
  { fg: "#B45309", bg: "#FEF3C7", label: "Warning on warning-soft", need: 4.5, kind: "Text" },
  { fg: "#B91C1C", bg: "#FEE2E2", label: "Error on error-soft", need: 4.5, kind: "Text" },
  { fg: "#B91C1C", bg: "#FFFFFF", label: "Error text on surface", need: 4.5, kind: "Text" },
  { fg: "#7A8582", bg: "#FFFFFF", label: "Input border on surface", need: 3, kind: "UI" },
  { fg: "#0F766E", bg: "#F9FAF6", label: "Focus ring on background", need: 3, kind: "UI" },
  { fg: "#DCE1DF", bg: "#FFFFFF", label: "Card border (decorative; card also has shadow)", need: 0, kind: "Decorative" },
  { fg: "#F59E0B", bg: "#FFFFFF", label: "Accent star icon (paired with numeric rating text)", need: 0, kind: "Decorative" },
  { fg: "#6B7280", bg: "#E5E7EB", label: "Disabled label (exempt under WCAG 1.4.3)", need: 0, kind: "Exempt" },
];

const TYPE: { tag: string; spec: string; cls: string; font: string }[] = [
  { tag: "H1", spec: "28/36 · Bold 700", cls: "text-h1 font-bold", font: "Manrope" },
  { tag: "H2", spec: "22/28 · Semibold 600 (ExtraBold for screen titles)", cls: "text-h2 font-semibold", font: "Manrope" },
  { tag: "H3", spec: "20/26 · Semibold 600", cls: "text-h3 font-semibold", font: "Manrope" },
  { tag: "H4", spec: "18/24 · Semibold 600", cls: "text-h4 font-semibold", font: "Manrope" },
  { tag: "H5", spec: "16/22 · Semibold 600", cls: "text-h5 font-semibold", font: "Manrope" },
  { tag: "H6", spec: "14/20 · Semibold 600", cls: "text-h6 font-semibold", font: "Manrope" },
  { tag: "Body", spec: "15/22 · Regular 400", cls: "font-sans text-body", font: "Inter" },
  { tag: "Label", spec: "14/20 · Medium 500", cls: "font-sans text-label font-medium", font: "Inter" },
  { tag: "Caption", spec: "12/16 · Regular 400", cls: "font-sans text-caption", font: "Inter" },
];

export default function DesignSystem() {
  const [modal, setModal] = useState(false);
  const [toggle, setToggle] = useState(true);
  const [chip, setChip] = useState("Drop-in visit");
  const [loading, setLoading] = useState(false);

  return (
    <DocPage
      title="PawNeighbor design system"
      intro={
        <>
          The visual language used across the prototype: calm, trustworthy and iOS-inspired. Every component below is the live component used in the app,
          and contrast ratios are computed from the HEX values on this page (WCAG 2.2 AA targets: 4.5:1 normal text, 3:1 large text and meaningful UI boundaries).
          Colour values are the project’s proposed palette, not course-specified.
        </>
      }
    >
      <Section id="brand" title="1. Brand identity">
        <div className="grid gap-4 sm:grid-cols-3">
          <Specimen label="Primary logo (light background)">
            <Logo size={48} />
          </Specimen>
          <Specimen label="Primary logo (on brand colour)" dark>
            <Logo size={48} tone="light" />
          </Specimen>
          <Specimen label="Compact logo / app icon">
            <div className="flex items-end gap-4">
              <LogoMark size={72} />
              <LogoMark size={44} />
              <LogoMark size={28} />
            </div>
          </Specimen>
        </div>
        <p className="mt-4 max-w-3xl text-body text-muted">
          The mark combines a house outline with a paw print — care that happens <em>in your home</em>, by someone <em>nearby</em>. The amber dot is a small
          “neighbour light” accent. Wordmark: Manrope ExtraBold, “Neighbor” in primary teal. Tagline: <strong className="text-ink">Trusted care, close to home.</strong>{" "}
          The splash screen uses the inverted logo on primary teal (white on #0F766E = {contrast("#FFFFFF", "#0F766E").toFixed(2)}:1).
        </p>
      </Section>

      <Section id="color" title="2. Colour">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COLORS.map((c) => (
            <li key={c.token} className="flex items-center gap-3 rounded-card border border-line bg-surface p-3">
              <span className="size-14 shrink-0 rounded-field border border-ink/10" style={{ background: c.hex }} aria-hidden />
              <span className="min-w-0">
                <span className="block text-h6 font-bold">{c.token}</span>
                <span className="block font-mono text-label">{c.hex}</span>
                <span className="block text-caption text-muted">{c.use}</span>
              </span>
            </li>
          ))}
        </ul>
        <h3 className="mt-8 mb-3 text-h4 font-bold">Contrast checks</h3>
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[560px] text-left text-label">
            <thead className="bg-bg text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Sample</th>
                <th className="px-4 py-2.5 font-semibold">Pair</th>
                <th className="px-4 py-2.5 font-semibold">Ratio</th>
                <th className="px-4 py-2.5 font-semibold">Result</th>
              </tr>
            </thead>
            <tbody>
              {PAIRS.map((p) => {
                const r = contrast(p.fg, p.bg);
                const pass = p.need === 0 ? null : r >= p.need;
                return (
                  <tr key={p.label} className="border-t border-line">
                    <td className="px-4 py-2">
                      <span className="inline-flex min-w-16 items-center justify-center rounded-md border border-ink/10 px-2 py-1 font-semibold" style={{ color: p.fg, background: p.bg }}>
                        Aa
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      {p.label}
                      <span className="block font-mono text-caption text-muted">
                        {p.fg} / {p.bg}
                      </span>
                    </td>
                    <td className="px-4 py-2 font-mono font-semibold">{r.toFixed(2)}:1</td>
                    <td className="px-4 py-2">
                      {pass === null ? (
                        <span className="text-muted">{p.kind} — n/a</span>
                      ) : pass ? (
                        <span className="font-semibold text-success">✓ Pass {p.kind === "UI" ? "(3:1 UI)" : "AA"}</span>
                      ) : (
                        <span className="font-semibold text-error">✗ Fail</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-label text-muted">
          Status is never shown by colour alone: every badge pairs colour with an icon and a text label. Amber (#F59E0B) fails as text on white, so it is only
          used decoratively or as a background behind dark text.
        </p>
      </Section>

      <Section id="type" title="3. Typography">
        <p className="mb-4 max-w-3xl text-body text-muted">
          Pairing: <strong className="text-ink">Manrope</strong> (headings — friendly geometric shapes, warm but confident) +{" "}
          <strong className="text-ink">Inter</strong> (body &amp; UI — highly legible at small sizes). Both are SIL Open Font License fonts, self-hosted via
          Fontsource, with system-ui fallbacks. Screens use semantic h1–h6 in order.
        </p>
        <div className="divide-y divide-line rounded-card border border-line bg-surface">
          {TYPE.map((t) => (
            <div key={t.tag} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-6">
              <span className="w-40 shrink-0 text-caption text-muted">
                <span className="font-semibold text-ink">{t.tag}</span> · {t.font} · {t.spec}
              </span>
              <span className={cx(t.cls, t.font === "Manrope" && "font-heading")}>Trusted care, close to home</span>
            </div>
          ))}
        </div>
      </Section>

      <Section id="buttons" title="4. Buttons">
        <p className="mb-4 text-body text-muted">Radius 14 px · min height 44 px (52 px for primary screen CTAs) · Inter Semibold. Hover and pressed rows are forced states for documentation; the live column responds to your pointer and keyboard.</p>
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[720px] text-label">
            <thead className="bg-bg text-left text-muted">
              <tr>
                {["Variant", "Default (live)", "Hover", "Pressed", "Focus", "Disabled", "Loading"].map((h) => (
                  <th key={h} className="px-3 py-2.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  ["Primary", "primary", "bg-primary-hover!", "bg-primary-pressed!"],
                  ["Secondary", "secondary", "bg-secondary!", "bg-[#99f0dd]!"],
                  ["Tertiary", "tertiary", "bg-secondary/70!", "bg-secondary!"],
                  ["Destructive", "destructive", "bg-[#991b1b]!", "bg-[#7f1d1d]!"],
                ] as const
              ).map(([name, v, hover, pressed]) => (
                <tr key={name} className="border-t border-line">
                  <td className="px-3 py-3 font-semibold">{name}</td>
                  <td className="px-3 py-3">
                    <Button variant={v}>Book</Button>
                  </td>
                  <td className="px-3 py-3">
                    <Button variant={v} className={hover} tabIndex={-1}>
                      Book
                    </Button>
                  </td>
                  <td className="px-3 py-3">
                    <Button variant={v} className={pressed} tabIndex={-1}>
                      Book
                    </Button>
                  </td>
                  <td className="px-3 py-3">
                    <Button variant={v} className="outline-2 outline-offset-2 outline-focus" tabIndex={-1}>
                      Book
                    </Button>
                  </td>
                  <td className="px-3 py-3">
                    <Button variant={v} disabled>
                      Book
                    </Button>
                  </td>
                  <td className="px-3 py-3">
                    <Button variant={v} loading tabIndex={-1}>
                      Book
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button
            loading={loading}
            onClick={() => {
              setLoading(true);
              window.setTimeout(() => setLoading(false), 1500);
            }}
          >
            {loading ? "Sending request…" : "Try loading state"}
          </Button>
          <Button size="lg">Large CTA (52 px)</Button>
          <Button size="sm" variant="secondary">
            Small (36 px, inline only)
          </Button>
        </div>
      </Section>

      <Section id="inputs" title="5. Inputs & selection">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <Field label="Search" htmlFor="ds-search" helper="Leading icon, 48 px height, 12 px radius.">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted" aria-hidden />
                <TextInput id="ds-search" placeholder="Search sitters or services" className="pl-11" />
              </div>
            </Field>
            <Field label="Text field (default)" htmlFor="ds-t1" helper="Helper text sits below in caption style.">
              <TextInput id="ds-t1" defaultValue="Maya Chen" />
            </Field>
            <Field label="Text field (error)" htmlFor="ds-t2" error="Enter a valid postal code, e.g. K1S 2B3.">
              <TextInput id="ds-t2" defaultValue="K1S" invalid aria-describedby="ds-t2-error" />
            </Field>
            <Field label="Text field (disabled)" htmlFor="ds-t3">
              <TextInput id="ds-t3" defaultValue="Ottawa, ON" disabled />
            </Field>
          </div>
          <div className="flex flex-col gap-4">
            <Field label="Dropdown / select" htmlFor="ds-sel">
              <Select id="ds-sel" defaultValue="evening">
                <option value="any">Any time</option>
                <option value="evening">Evening (6–9 PM)</option>
                <option value="late">Late (9–11 PM)</option>
              </Select>
            </Field>
            <Field label="Date" htmlFor="ds-date" helper="Native date/time pickers keep platform accessibility.">
              <TextInput id="ds-date" type="date" />
            </Field>
            <Field label="Textarea" htmlFor="ds-ta" optional>
              <TextArea id="ds-ta" defaultValue="Feed Milo at 7 PM. Keep the front door closed. Coco needs a short walk." />
            </Field>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-label font-medium">Filter chips (selected / default / disabled)</p>
            <div className="flex flex-wrap gap-2">
              {["Drop-in visit", "Dog walking", "Pet sitting"].map((c) => (
                <Chip key={c} selected={chip === c} onClick={() => setChip(c)}>
                  {c}
                </Chip>
              ))}
              <Chip disabled>Overnight</Chip>
            </div>
          </div>
          <div className="flex flex-col">
            <Checkbox label="Milo · Cat" description="Checkbox with description" defaultChecked />
            <Checkbox label="Disabled option" disabled />
            <Toggle checked={toggle} onChange={setToggle} label="ID-verified sitters only" description="Switch (role=switch)" />
          </div>
        </div>
      </Section>

      <Section id="cards" title="6. Cards, badges & feedback">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <p className="text-label font-medium">Sitter card (radius 16, 1 px border + soft shadow)</p>
            <SitterCard p={PROVIDERS[0]} service="drop-in" to="/sitters/alex" />
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-label font-medium">Care update card</p>
            <Card className="overflow-hidden">
              <CarePhoto variant="milo-coco" className="max-h-36" />
              <div className="flex items-center gap-3 p-4">
                <Camera className="size-5 text-primary" aria-hidden />
                <div>
                  <p className="text-h6 font-bold">Care update · Today 7:35 PM</p>
                  <p className="text-label text-muted">Milo ate dinner and Coco finished a short walk.</p>
                </div>
              </div>
            </Card>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-label font-medium">Badges &amp; status (icon + text + colour)</p>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status="pending" />
              <StatusBadge status="confirmed" />
              <StatusBadge status="completed" />
              <StatusBadge status="cancelled" />
              <VerifiedBadge verified />
              <VerifiedBadge verified={false} />
              <Rating rating={4.9} count={48} />
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-label font-medium">Review card</p>
            <Card className="p-4 shadow-none">
              <div className="flex items-center justify-between">
                <p className="text-h6 font-bold">
                  Priyanka D. <span className="font-normal text-muted">· 2 cats</span>
                </p>
                <span className="flex" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className="size-3.5 fill-accent text-[#B45309]" aria-hidden />
                  ))}
                </span>
              </div>
              <p className="mt-1.5 text-body">Followed every note about my nervous cat and sent photos after each visit.</p>
            </Card>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-label font-medium">Modal / bottom sheet &amp; toast</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => setModal(true)}>
                Open bottom sheet
              </Button>
              <span className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-label font-medium text-white">Toast · Update sent to Maya</span>
            </div>
            <p className="text-caption text-muted">Native &lt;dialog&gt;: traps focus, closes with Esc or the backdrop, returns focus to the trigger.</p>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-label font-medium">Avatars (original illustrations — no real people)</p>
            <div className="flex flex-wrap items-center gap-3">
              {PROVIDERS.map((p) => (
                <Avatar key={p.id} style={p.avatar} size={48} label={`Illustrated portrait of ${p.name}`} />
              ))}
              <PetAvatar kind="cat" size={48} />
              <PetAvatar kind="small-dog" size={48} />
            </div>
          </div>
        </div>
      </Section>

      <Section id="nav" title="7. Navigation">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-2 text-label font-medium">Top bar (56 px, back + title + action)</p>
            <div className="flex min-h-14 items-center gap-1 rounded-card border border-line bg-bg px-2">
              <span className="inline-flex size-11 items-center justify-center">
                <ChevronLeft className="size-6" aria-hidden />
              </span>
              <span className="flex-1 text-h5 font-bold">Alex Morgan</span>
              <span className="inline-flex size-11 items-center justify-center">
                <Heart className="size-5" aria-hidden />
              </span>
            </div>
            <p className="mt-4 mb-2 text-label font-medium">Segmented tabs</p>
            <div className="grid grid-cols-2 rounded-field bg-disabled-bg/70 p-1">
              <span className="flex min-h-10 items-center justify-center rounded-[9px] bg-surface text-label font-semibold shadow-sm">Upcoming (1)</span>
              <span className="flex min-h-10 items-center justify-center text-label font-semibold text-muted">Past (1)</span>
            </div>
          </div>
          <div>
            <p className="mb-2 text-label font-medium">Bottom tab bar (active = teal icon, bold label, top indicator)</p>
            <div className="grid grid-cols-4 rounded-card border border-line bg-surface pt-1.5 pb-2">
              {[
                [Search, "Find Care", true],
                [CalendarCheck, "Bookings", false],
                [MessageCircle, "Messages", false],
                [User, "Profile", false],
              ].map(([Icon, label, active]) => {
                const I = Icon as typeof Search;
                return (
                  <span key={label as string} className={cx("relative flex flex-col items-center gap-0.5 py-1.5 text-caption", active ? "font-semibold text-primary" : "text-muted")}>
                    {active && <span className="absolute -top-1.5 h-0.5 w-8 rounded-full bg-primary" />}
                    <I className="size-6" strokeWidth={active ? 2.25 : 1.75} aria-hidden />
                    {label as string}
                  </span>
                );
              })}
            </div>
            <p className="mt-2 text-caption text-muted">Four destinations from the Assignment 5 IA: Find Care / Bookings / Messages / Profile.</p>
          </div>
        </div>
      </Section>

      <Section id="icons" title="8. Iconography">
        <p className="mb-3 text-body text-muted">Lucide outline icons (ISC licence), 20–24 px, 1.75 px stroke (2.25 px for active tab). Icon-only buttons always carry an accessible label.</p>
        <div className="flex flex-wrap gap-3">
          {[Search, MapPin, Clock, CalendarCheck, MessageCircle, Camera, BadgeCheck, Heart, Bell, PawPrint, SendHorizontal, User].map((I, i) => (
            <span key={i} className="flex size-12 items-center justify-center rounded-field border border-line bg-surface">
              <I className="size-6" strokeWidth={1.75} aria-hidden />
            </span>
          ))}
        </div>
      </Section>

      <Section id="spacing" title="9. Spacing, radius & grid">
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-3 text-label font-medium">Spacing scale (8 px rhythm, 4 px increments)</p>
            <ul className="flex flex-col gap-2">
              {[4, 8, 12, 16, 20, 24, 32, 40].map((s) => (
                <li key={s} className="flex items-center gap-3 text-label">
                  <span className="w-10 font-mono text-muted">{s}</span>
                  <span className="h-3 rounded-sm bg-primary" style={{ width: s * 4 }} aria-hidden />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-label text-muted">Radius: buttons 14 · fields 12 · cards 16 · sheets 24 · chips/pills full.</p>
          </div>
          <div>
            <p className="mb-3 text-label font-medium">Mobile layout grid (390 × 844 target)</p>
            <div className="relative mx-auto h-64 w-[195px] overflow-hidden rounded-[22px] border-4 border-ink bg-bg">
              <div className="absolute inset-y-0 left-[10px] right-[10px] grid grid-cols-4 gap-[8px]">
                {[0, 1, 2, 3].map((i) => (
                  <span key={i} className="bg-error/10" />
                ))}
              </div>
              <span className="absolute inset-x-0 top-0 h-7 border-b border-dashed border-primary/50 bg-secondary/40" />
              <span className="absolute inset-x-0 bottom-0 h-8 border-t border-dashed border-primary/50 bg-secondary/40" />
            </div>
            <p className="mt-3 text-label text-muted">
              4-column grid, 20 px side margins, 16 px gutters. 56 px top bar, 64 px tab bar plus safe-area inset. Responsive from 320 to 430 px. On desktop the app sits in a centred 390 px frame.
            </p>
          </div>
        </div>
      </Section>

      <Section id="a11y" title="10. Accessibility notes">
        <ul className="grid gap-2 text-body sm:grid-cols-2">
          {[
            "Touch targets ≥ 44 × 44 px for buttons, tabs, chips and icon buttons.",
            "Visible 2 px teal focus ring with 2 px offset on every interactive element.",
            "Semantic landmarks (header, main, nav) and ordered headings on each screen.",
            "Form fields have visible labels; errors use text + icon + colour and are announced (role=alert).",
            "Status never relies on colour alone (icon + label on every badge).",
            "prefers-reduced-motion disables splash, skeleton and toast animation.",
            "Modals use native <dialog> for focus trapping and Esc to close.",
            "Illustrations have alt text; decorative icons are aria-hidden.",
          ].map((t) => (
            <li key={t} className="flex items-start gap-2">
              <BadgeCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden /> {t}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-label text-muted">
          Known gaps: automated contrast is checked for the token pairs above, not every screen state; screen-reader testing with VoiceOver has not yet been done.
        </p>
      </Section>

      <Modal open={modal} onClose={() => setModal(false)} title="Bottom sheet" footer={<Button block onClick={() => setModal(false)}>Done</Button>}>
        <p className="text-body text-muted">Used for filters and confirmations. Slides up from the bottom on mobile; centred on wider screens.</p>
        <div className="mt-3">
          <Wordmark className="text-h3" />
        </div>
      </Modal>
    </DocPage>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mt-12 scroll-mt-20">
      <h2 id={`${id}-h`} className="mb-4 text-h2 font-extrabold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Specimen({ label, children, dark }: { label: string; children: ReactNode; dark?: boolean }) {
  return (
    <figure className="flex flex-col overflow-hidden rounded-card border border-line">
      <div className={cx("flex min-h-36 items-center justify-center p-6", dark ? "bg-primary" : "bg-surface")}>{children}</div>
      <figcaption className="border-t border-line bg-bg px-4 py-2 text-caption text-muted">{label}</figcaption>
    </figure>
  );
}
