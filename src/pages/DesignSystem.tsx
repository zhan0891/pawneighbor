import { useState, type ReactNode } from "react";
import { Bell, CalendarCheck, Camera, ChevronLeft, Heart, MapPin, MessageCircle, PawPrint, Search, SendHorizontal, Star, User, BadgeCheck, Clock } from "lucide-react";
import { DocPage } from "../components/layout";
import { LogoMark, Logo, Wordmark } from "../components/brand";
import { Avatar, CarePhoto, PetAvatar } from "../components/art";
import { SitterCard } from "../components/cards";
import { Button, Card, Checkbox, Chip, DayStrip, Dropdown, Field, Modal, RadioDot, Rating, Slider, StatusBadge, TextArea, TextInput, Toggle, VerifiedBadge, cx } from "../components/ui";
import { dayStrip, sortOptions, windowOptions } from "../components/options";
import type { SortKey, TimeWindow } from "../lib/types";
import { PROVIDERS } from "../lib/mock-data";
import { useLang } from "../lib/i18n";

// ---- WCAG contrast (computed live from the HEX values shown) ----
function luminance(hex: string) {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a: string, b: string) {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const COLORS: { token: string; hex: string; use: string; useZh: string }[] = [
  { token: "primary", hex: "#0E7C6B", use: "Main CTA, active states, hero", useZh: "主要按钮、激活状态、首页主卡片" },
  { token: "primary-hover", hex: "#0B6558", use: "Primary button hover", useZh: "主按钮悬停" },
  { token: "primary-pressed", hex: "#0B5E52", use: "Pressed state; text on mint surfaces", useZh: "按下状态；薄荷色底上的文字" },
  { token: "secondary (mint)", hex: "#D7F3EC", use: "Selected chips, badges, soft buttons", useZh: "选中的标签、徽章、浅色按钮" },
  { token: "secondary-strong", hex: "#B4E9DC", use: "Soft button hover", useZh: "浅色按钮悬停" },
  { token: "accent", hex: "#F59E0B", use: "Stars and highlights only (decorative)", useZh: "仅用于星级和点缀（装饰）" },
  { token: "background", hex: "#F6F8F5", use: "App background", useZh: "应用背景" },
  { token: "surface", hex: "#FFFFFF", use: "Cards, fields, sheets, menus", useZh: "卡片、输入框、弹出面板、菜单" },
  { token: "chip", hex: "#EEF2F0", use: "Neutral chips, tracks, notes", useZh: "中性标签、滑轨、提示框" },
  { token: "text", hex: "#16201D", use: "Primary text", useZh: "主要文字" },
  { token: "muted", hex: "#5A6763", use: "Secondary text, captions", useZh: "次要文字、说明文字" },
  { token: "border", hex: "#E3E9E6", use: "Card borders, dividers (decorative)", useZh: "卡片边框、分隔线（装饰）" },
  { token: "border-strong", hex: "#86948F", use: "Input & control borders", useZh: "输入框和控件边框" },
  { token: "success", hex: "#15803D", use: "Completed, available", useZh: "已完成、可预约" },
  { token: "warning", hex: "#B45309", use: "Pending, attention", useZh: "待处理、需注意" },
  { token: "error", hex: "#B91C1C", use: "Errors, destructive", useZh: "错误、危险操作" },
  { token: "disabled-bg", hex: "#E9EDEB", use: "Disabled surface", useZh: "禁用状态底色" },
  { token: "disabled-text", hex: "#6B7280", use: "Disabled label", useZh: "禁用状态文字" },
];

const PAIRS: { fg: string; bg: string; label: string; labelZh: string; need: number; kind: string }[] = [
  { fg: "#FFFFFF", bg: "#0E7C6B", label: "White on primary (buttons, hero)", labelZh: "主色上的白字（按钮、主卡片）", need: 4.5, kind: "Text" },
  { fg: "#FFFFFF", bg: "#0B6558", label: "White on primary-hover", labelZh: "主色悬停上的白字", need: 4.5, kind: "Text" },
  { fg: "#16201D", bg: "#F6F8F5", label: "Text on background", labelZh: "背景上的文字", need: 4.5, kind: "Text" },
  { fg: "#5A6763", bg: "#F6F8F5", label: "Muted on background", labelZh: "背景上的次要文字", need: 4.5, kind: "Text" },
  { fg: "#5A6763", bg: "#FFFFFF", label: "Muted on surface", labelZh: "白底上的次要文字", need: 4.5, kind: "Text" },
  { fg: "#0B5E52", bg: "#D7F3EC", label: "Primary-pressed on mint (chips, badges, soft buttons)", labelZh: "薄荷色底上的深主色文字（标签、徽章、浅色按钮）", need: 4.5, kind: "Text" },
  { fg: "#0E7C6B", bg: "#FFFFFF", label: "Primary on surface (icons, links)", labelZh: "白底上的主色（图标、链接）", need: 4.5, kind: "Text" },
  { fg: "#5A6763", bg: "#EEF2F0", label: "Muted on chip", labelZh: "中性标签底上的次要文字", need: 4.5, kind: "Text" },
  { fg: "#15803D", bg: "#DCFCE7", label: "Success on success-soft", labelZh: "成功浅底上的成功色", need: 4.5, kind: "Text" },
  { fg: "#B45309", bg: "#FEF3C7", label: "Warning on warning-soft", labelZh: "警告浅底上的警告色", need: 4.5, kind: "Text" },
  { fg: "#B91C1C", bg: "#FEE2E2", label: "Error on error-soft", labelZh: "错误浅底上的错误色", need: 4.5, kind: "Text" },
  { fg: "#86948F", bg: "#FFFFFF", label: "Field / control border on surface", labelZh: "白底上的输入框 / 控件边框", need: 3, kind: "UI" },
  { fg: "#0E7C6B", bg: "#F6F8F5", label: "Focus ring & selected border on background", labelZh: "背景上的焦点环和选中边框", need: 3, kind: "UI" },
  { fg: "#E3E9E6", bg: "#FFFFFF", label: "Card border (decorative; card also has shadow)", labelZh: "卡片边框（装饰；卡片另有阴影）", need: 0, kind: "Decorative" },
  { fg: "#F59E0B", bg: "#FFFFFF", label: "Star icon (always paired with numeric rating)", labelZh: "星星图标（始终搭配数字评分）", need: 0, kind: "Decorative" },
  { fg: "#6B7280", bg: "#E9EDEB", label: "Disabled label (exempt under WCAG 1.4.3)", labelZh: "禁用文字（WCAG 1.4.3 豁免）", need: 0, kind: "Exempt" },
];

const TYPE: { tag: string; spec: string; cls: string; font: string }[] = [
  { tag: "H1", spec: "28/36 · ExtraBold 800", cls: "text-h1 font-extrabold", font: "Nunito" },
  { tag: "H2", spec: "22/28 · ExtraBold 800", cls: "text-h2 font-extrabold", font: "Nunito" },
  { tag: "H3", spec: "20/26 · ExtraBold 800", cls: "text-h3 font-extrabold", font: "Nunito" },
  { tag: "H4", spec: "18/24 · ExtraBold 800", cls: "text-h4 font-extrabold", font: "Nunito" },
  { tag: "H5", spec: "16/22 · Bold 700", cls: "text-h5 font-bold", font: "Nunito" },
  { tag: "H6", spec: "14/20 · Bold 700", cls: "text-h6 font-bold", font: "Nunito" },
  { tag: "Body", spec: "15/22 · Regular 400", cls: "font-sans text-body", font: "Inter" },
  { tag: "Label", spec: "14/20 · Semibold 600", cls: "font-sans text-label font-semibold", font: "Inter" },
  { tag: "Caption", spec: "12/16 · Regular 400", cls: "font-sans text-caption", font: "Inter" },
];

export default function DesignSystem() {
  const { t } = useLang();
  const KIND: Record<string, string> = { Text: t("Text", "文字"), UI: t("UI", "界面"), Decorative: t("Decorative", "装饰"), Exempt: t("Exempt", "豁免") };
  const [modal, setModal] = useState(false);
  const [toggle, setToggle] = useState(true);
  const [chip, setChip] = useState(0);
  const [loading, setLoading] = useState(false);
  const [win, setWin] = useState<TimeWindow>("evening");
  const [sort, setSort] = useState<SortKey>("recommended");
  const [day, setDay] = useState(0);
  const [price, setPrice] = useState(40);

  return (
    <DocPage
      title={t("PawNeighbor design system", "PawNeighbor 设计系统")}
      intro={t(
        <>
          The visual language used across the prototype: calm, trustworthy and iOS-inspired. Every component below is the live component used in the app,
          and contrast ratios are computed from the HEX values on this page (WCAG 2.2 AA targets: 4.5:1 normal text, 3:1 large text and meaningful UI boundaries).
          Colour values are the project’s proposed palette, not course-specified.
        </>,
        <>
          整个原型使用的视觉语言：平静、可信赖，参考 iOS 风格。下面每个组件都是应用里实际使用的组件，对比度根据本页的 HEX 值实时计算（WCAG 2.2 AA
          标准：普通文字 4.5:1，大号文字和有意义的界面边界 3:1）。颜色是本项目提议的配色，并非课程指定。
        </>,
      )}
    >
      <Section id="brand" title={t("1. Brand identity", "1. 品牌标识")}>
        <div className="grid gap-4 sm:grid-cols-3">
          <Specimen label={t("Primary logo (light background)", "主 Logo（浅色背景）")}>
            <Logo size={48} />
          </Specimen>
          <Specimen label={t("Primary logo (on brand colour)", "主 Logo（品牌色背景）")} dark>
            <Logo size={48} tone="light" />
          </Specimen>
          <Specimen label={t("Compact logo / app icon", "简版 Logo / 应用图标")}>
            <div className="flex items-end gap-4">
              <LogoMark size={72} />
              <LogoMark size={44} />
              <LogoMark size={28} />
            </div>
          </Specimen>
        </div>
        <p className="mt-4 max-w-3xl text-body text-muted">
          {t(
            <>
              Logo concept 1, “Rounded paw”: a full, soft paw print in a 20 px-radius squircle. One simple shape that stays legible at 16 px and matches the rounded UI.
              Wordmark: lowercase “pawneighbor” in Nunito ExtraBold, “neighbor” in primary. Tagline: <strong className="text-ink">Trusted care, close to home.</strong>{" "}
              The splash uses the inverted mark on primary (white on #0E7C6B = {contrast("#FFFFFF", "#0E7C6B").toFixed(2)}:1). Clear space = ¼ of the mark size.
            </>,
            <>
              Logo 方案 1「圆润爪印」：在 20 px 圆角的方块里放一个饱满、柔和的爪印。形状简单，16 px 时依然清晰，并与圆润的界面风格一致。
              字标：小写的 “pawneighbor”，使用 Nunito ExtraBold，“neighbor” 为主色。标语：<strong className="text-ink">Trusted care, close to home.</strong>
              （值得信赖的照护，就在家附近。）启动页在主色上使用反白标志（#0E7C6B 上的白色 = {contrast("#FFFFFF", "#0E7C6B").toFixed(2)}:1）。留白 = 标志尺寸的 ¼。
            </>,
          )}
        </p>
      </Section>

      <Section id="color" title={t("2. Colour", "2. 颜色")}>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COLORS.map((c) => (
            <li key={c.token} className="flex items-center gap-3 rounded-card border border-line bg-surface p-3">
              <span className="size-14 shrink-0 rounded-field border border-ink/10" style={{ background: c.hex }} aria-hidden />
              <span className="min-w-0">
                <span className="block text-h6 font-bold">{c.token}</span>
                <span className="block font-mono text-label">{c.hex}</span>
                <span className="block text-caption text-muted">{t(c.use, c.useZh)}</span>
              </span>
            </li>
          ))}
        </ul>
        <h3 className="mt-8 mb-3 text-h4 font-bold">{t("Contrast checks", "对比度检查")}</h3>
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[560px] text-left text-label">
            <thead className="bg-bg text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">{t("Sample", "示例")}</th>
                <th className="px-4 py-2.5 font-semibold">{t("Pair", "颜色组合")}</th>
                <th className="px-4 py-2.5 font-semibold">{t("Ratio", "对比度")}</th>
                <th className="px-4 py-2.5 font-semibold">{t("Result", "结果")}</th>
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
                      {t(p.label, p.labelZh)}
                      <span className="block font-mono text-caption text-muted">
                        {p.fg} / {p.bg}
                      </span>
                    </td>
                    <td className="px-4 py-2 font-mono font-semibold">{r.toFixed(2)}:1</td>
                    <td className="px-4 py-2">
                      {pass === null ? (
                        <span className="text-muted">{KIND[p.kind]} — {t("n/a", "不适用")}</span>
                      ) : pass ? (
                        <span className="font-semibold text-success">✓ {t("Pass", "通过")} {p.kind === "UI" ? t("(3:1 UI)", "（3:1 界面）") : "AA"}</span>
                      ) : (
                        <span className="font-semibold text-error">✗ {t("Fail", "未通过")}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-label text-muted">
          {t(
            "Status is never shown by colour alone: every badge pairs colour with an icon and a text label. Amber (#F59E0B) fails as text on white, so it is only used decoratively or as a background behind dark text.",
            "状态从不只靠颜色表达：每个徽章都同时有颜色、图标和文字。琥珀色（#F59E0B）在白底上作为文字不达标，所以只用于装饰，或作为深色文字的背景。",
          )}
        </p>
      </Section>

      <Section id="type" title={t("3. Typography", "3. 字体")}>
        <p className="mb-4 max-w-3xl text-body text-muted">
          {t(
            <>
              Pairing: <strong className="text-ink">Nunito</strong> (headings — rounded terminals echo the rounded logo and soft UI) +{" "}
              <strong className="text-ink">Inter</strong> (body &amp; UI — highly legible at small sizes). Both are SIL Open Font License fonts, self-hosted via
              Fontsource, with system-ui fallbacks. Screens use semantic h1–h6 in order.
            </>,
            <>
              字体搭配：<strong className="text-ink">Nunito</strong>（标题——圆润的笔画末端呼应圆润的 Logo 和柔和的界面）+{" "}
              <strong className="text-ink">Inter</strong>（正文和界面——小字号也很清晰）。两者都使用 SIL 开源字体许可，通过 Fontsource
              自行托管，并以 system-ui 作为后备字体。每个页面按顺序使用语义化的 h1–h6。
            </>,
          )}
        </p>
        <div className="divide-y divide-line rounded-card border border-line bg-surface">
          {TYPE.map((ty) => (
            <div key={ty.tag} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-6">
              <span className="w-40 shrink-0 text-caption text-muted">
                <span className="font-semibold text-ink">{ty.tag}</span> · {ty.font} · {ty.spec}
              </span>
              <span className={cx(ty.cls, ty.font === "Nunito" && "font-heading")}>{t("Trusted care, close to home", "值得信赖的照护，就在家附近")}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section id="buttons" title={t("4. Buttons", "4. 按钮")}>
        <p className="mb-4 text-body text-muted">
          {t(
            "Pill radius · min height 44 px (52 px for primary screen CTAs) · Inter Semibold. Primary carries a soft teal shadow; secondary is a filled mint “soft” button. Hover and pressed rows are forced states for documentation; the live column responds to your pointer and keyboard.",
            "胶囊圆角 · 最小高度 44 px（页面主要按钮 52 px）· Inter Semibold。主按钮带柔和的青绿色阴影；次按钮是薄荷色填充的浅色按钮。“悬停”和“按下”两列是为了展示而强制显示的状态；“默认（可交互）”一列会响应鼠标和键盘。",
          )}
        </p>
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[720px] text-label">
            <thead className="bg-bg text-left text-muted">
              <tr>
                {[t("Variant", "类型"), t("Default (live)", "默认（可交互）"), t("Hover", "悬停"), t("Pressed", "按下"), t("Focus", "焦点"), t("Disabled", "禁用"), t("Loading", "加载中")].map((h) => (
                  <th key={h} className="px-3 py-2.5 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(
                [
                  [t("Primary", "主按钮"), "primary", "bg-primary-hover!", "bg-primary-pressed!"],
                  [t("Secondary", "次按钮"), "secondary", "bg-secondary-strong!", "bg-[#9fe0d0]!"],
                  [t("Tertiary", "文字按钮"), "tertiary", "bg-secondary/70!", "bg-secondary!"],
                  [t("Destructive", "危险操作"), "destructive", "bg-[#991b1b]!", "bg-[#7f1d1d]!"],
                ] as const
              ).map(([name, v, hover, pressed]) => (
                <tr key={name} className="border-t border-line">
                  <td className="px-3 py-3 font-semibold">{name}</td>
                  <td className="px-3 py-3">
                    <Button variant={v}>{t("Book", "预约")}</Button>
                  </td>
                  <td className="px-3 py-3">
                    <Button variant={v} className={hover} tabIndex={-1}>
                      {t("Book", "预约")}
                    </Button>
                  </td>
                  <td className="px-3 py-3">
                    <Button variant={v} className={pressed} tabIndex={-1}>
                      {t("Book", "预约")}
                    </Button>
                  </td>
                  <td className="px-3 py-3">
                    <Button variant={v} className="outline-2 outline-offset-2 outline-focus" tabIndex={-1}>
                      {t("Book", "预约")}
                    </Button>
                  </td>
                  <td className="px-3 py-3">
                    <Button variant={v} disabled>
                      {t("Book", "预约")}
                    </Button>
                  </td>
                  <td className="px-3 py-3">
                    <Button variant={v} loading tabIndex={-1}>
                      {t("Book", "预约")}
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
            {loading ? t("Sending request…", "正在发送请求…") : t("Try loading state", "试试加载状态")}
          </Button>
          <Button size="lg">{t("Large CTA (52 px)", "大号主按钮（52 px）")}</Button>
          <Button size="sm" variant="secondary">
            {t("Small (36 px, inline only)", "小号（36 px，仅用于行内）")}
          </Button>
        </div>
      </Section>

      <Section id="inputs" title={t("5. Inputs & selection", "5. 输入与选择")}>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <Field label={t("Search", "搜索")} htmlFor="ds-search" helper={t("Leading icon, 48 px height, 14 px radius, 1.5 px border, 4 px mint focus ring.", "左侧图标，高 48 px，圆角 14 px，边框 1.5 px，4 px 薄荷色焦点环。")}>
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted" aria-hidden />
                <TextInput id="ds-search" placeholder={t("Search sitters or services", "搜索保姆或服务")} className="pl-11" />
              </div>
            </Field>
            <Field label={t("Text field (default)", "文本框（默认）")} htmlFor="ds-t1" helper={t("Helper text sits below in caption style.", "辅助说明以小字显示在下方。")}>
              <TextInput id="ds-t1" defaultValue="Maya Chen" />
            </Field>
            <Field label={t("Text field (error)", "文本框（错误）")} htmlFor="ds-t2" error={t("Enter a valid postal code, e.g. K1S 2B3.", "请输入有效的邮编，例如 K1S 2B3。")}>
              <TextInput id="ds-t2" defaultValue="K1S" invalid aria-describedby="ds-t2-error" />
            </Field>
            <Field label={t("Text field (disabled)", "文本框（禁用）")} htmlFor="ds-t3">
              <TextInput id="ds-t3" defaultValue="Ottawa, ON" disabled />
            </Field>
          </div>
          <div className="flex flex-col gap-4">
            <Field label={t("Dropdown (custom listbox)", "下拉选择（自定义列表框）")} htmlFor="ds-sel" helper={t("Icons, sub-labels, check on selected, ↑ ↓ Home End, type-ahead, Esc.", "支持图标、副标题、选中打勾、↑ ↓ Home End 键、首字母跳转、Esc 关闭。")}>
              <Dropdown id="ds-sel" labelledBy="ds-sel-label" value={win} onChange={setWin} options={windowOptions()} />
            </Field>
            <div className="flex flex-col gap-1.5">
              <p className="text-label font-semibold">{t("Dropdown · chip variant (sort)", "下拉选择 · 胶囊样式（排序）")}</p>
              <div>
                <Dropdown variant="chip" ariaLabel={t("Sort by", "排序方式")} value={sort} onChange={setSort} options={sortOptions()} menuWidth="240px" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <p className="text-label font-semibold">{t("Date picker · day strip (← → keys)", "日期选择 · 日期条（← → 键）")}</p>
              <DayStrip label={t("Date", "日期")} days={dayStrip((d) => d === 5)} value={day} onChange={setDay} />
            </div>
            <Field label={t("Textarea", "多行文本框")} htmlFor="ds-ta" optional>
              <TextArea id="ds-ta" defaultValue={t("Feed Milo at 7 PM. Keep the front door closed. Coco needs a short walk.", "晚上 7 点喂 Milo。前门要关好。Coco 需要短距离散步。")} />
            </Field>
          </div>
          <div className="flex flex-col gap-2">
            <p className="text-label font-medium">{t("Filter chips (selected / default / disabled)", "筛选标签（选中 / 默认 / 禁用）")}</p>
            <div className="flex flex-wrap gap-2">
              {[t("Drop-in visit", "上门探访"), t("Dog walking", "遛狗"), t("Pet sitting", "居家陪伴")].map((c, i) => (
                <Chip key={c} selected={chip === i} onClick={() => setChip(i)}>
                  {c}
                </Chip>
              ))}
              <Chip disabled>{t("Overnight", "过夜")}</Chip>
            </div>
          </div>
          <div className="flex flex-col">
            <p id="ds-price" className="text-label font-semibold">
              {t("Slider · max price", "滑块 · 最高价格")} <span className="text-muted">${price} CAD</span>
            </p>
            <Slider labelledBy="ds-price" min={15} max={80} value={price} onChange={setPrice} valueText={t(`${price} dollars`, `${price} 加元`)} />
            <Checkbox label={t("Milo · Cat", "Milo · 猫")} description={t("Checkbox with description", "带说明的复选框")} defaultChecked />
            <Checkbox label={t("Disabled option", "禁用选项")} disabled />
            <Toggle checked={toggle} onChange={setToggle} label={t("ID-verified sitters only", "只看已认证身份的保姆")} description={t("Switch (role=switch)", "开关（role=switch）")} />
            <fieldset className="mt-2 flex flex-col gap-1">
              <legend className="text-label font-semibold">{t("Radio", "单选")}</legend>
              {[t("Drop-in visit · $28", "上门探访 · $28"), t("Dog walking · $25", "遛狗 · $25")].map((o, i) => (
                <label key={o} className="flex min-h-11 cursor-pointer items-center gap-3">
                  <input type="radio" name="ds-radio" className="peer sr-only" defaultChecked={i === 0} />
                  <RadioDot />
                  <span className="text-body">{o}</span>
                </label>
              ))}
            </fieldset>
          </div>
        </div>
      </Section>

      <Section id="cards" title={t("6. Cards, badges & feedback", "6. 卡片、徽章与反馈")}>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-3">
            <p className="text-label font-medium">{t("Sitter card (radius 16, 1 px border + soft shadow)", "保姆卡片（圆角 16，1 px 边框 + 柔和阴影）")}</p>
            <SitterCard p={PROVIDERS[0]} service="drop-in" to="/sitters/alex" />
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-label font-medium">{t("Care update card", "照护动态卡片")}</p>
            <Card className="overflow-hidden">
              <CarePhoto variant="milo-coco" className="max-h-36" />
              <div className="flex items-center gap-3 p-4">
                <Camera className="size-5 text-primary" aria-hidden />
                <div>
                  <p className="text-h6 font-bold">{t("Care update · Today 7:35 PM", "照护动态 · 今天 19:35")}</p>
                  <p className="text-label text-muted">{t("Milo ate dinner and Coco finished a short walk.", "Milo 吃完了晚饭，Coco 也散完步了。")}</p>
                </div>
              </div>
            </Card>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-label font-medium">{t("Badges & status (icon + text + colour)", "徽章与状态（图标 + 文字 + 颜色）")}</p>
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
            <p className="text-label font-medium">{t("Review card", "评价卡片")}</p>
            <Card className="p-4 shadow-none">
              <div className="flex items-center justify-between">
                <p className="text-h6 font-bold">
                  Priyanka D. <span className="font-normal text-muted">· {t("2 cats", "2 只猫")}</span>
                </p>
                <span className="flex" aria-label={t("5 out of 5 stars", "5 星（满分 5 星）")}>
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} className="size-3.5 fill-accent text-accent" aria-hidden />
                  ))}
                </span>
              </div>
              <p className="mt-1.5 text-body">{t("Followed every note about my nervous cat and sent photos after each visit.", "完全按照我对胆小猫咪的说明来照顾，每次上门后都发照片。")}</p>
            </Card>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-label font-medium">{t("Modal / bottom sheet & toast", "弹窗 / 底部面板与提示条")}</p>
            <div className="flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => setModal(true)}>
                {t("Open bottom sheet", "打开底部面板")}
              </Button>
              <span className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-label font-medium text-white">{t("Toast · Update sent to Maya", "提示条 · 已把动态发给 Maya")}</span>
            </div>
            <p className="text-caption text-muted">{t("Native <dialog>: traps focus, closes with Esc or the backdrop, returns focus to the trigger.", "原生 <dialog>：锁定焦点，按 Esc 或点击背景关闭，关闭后焦点回到触发按钮。")}</p>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-label font-medium">{t("Avatars (persona photos for Maya and Alex; other sitters are original illustrations)", "头像（Maya 和 Alex 用人物画像照片，其他保姆为原创插画）")}</p>
            <div className="flex flex-wrap items-center gap-3">
              {PROVIDERS.map((p) => (
                <Avatar key={p.id} style={p.avatar} size={48} label={t(`Portrait of ${p.name}`, `${p.name} 的头像`)} />
              ))}
              <PetAvatar kind="cat" size={48} />
              <PetAvatar kind="small-dog" size={48} />
            </div>
          </div>
        </div>
      </Section>

      <Section id="nav" title={t("7. Navigation", "7. 导航")}>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-2 text-label font-medium">{t("Top bar (56 px, back + title + action)", "顶部栏（56 px，返回 + 标题 + 操作）")}</p>
            <div className="flex min-h-14 items-center gap-1 rounded-card border border-line bg-bg px-2">
              <span className="inline-flex size-11 items-center justify-center">
                <ChevronLeft className="size-6" aria-hidden />
              </span>
              <span className="flex-1 text-h5 font-bold">Alex Morgan</span>
              <span className="inline-flex size-11 items-center justify-center">
                <Heart className="size-5" aria-hidden />
              </span>
            </div>
            <p className="mt-4 mb-2 text-label font-medium">{t("Segmented tabs", "分段标签")}</p>
            <div className="grid grid-cols-2 rounded-field bg-disabled-bg/70 p-1">
              <span className="flex min-h-10 items-center justify-center rounded-[9px] bg-surface text-label font-semibold shadow-sm">{t("Upcoming (1)", "即将到来 (1)")}</span>
              <span className="flex min-h-10 items-center justify-center text-label font-semibold text-muted">{t("Past (1)", "已完成 (1)")}</span>
            </div>
          </div>
          <div>
            <p className="mb-2 text-label font-medium">{t("Bottom tab bar (active = mint pill behind icon + bold label)", "底部标签栏（当前页 = 图标后的薄荷色胶囊 + 粗体文字）")}</p>
            <div className="grid grid-cols-4 rounded-card border border-line bg-surface pt-1.5 pb-2">
              {[
                [Search, t("Find Care", "找照护"), true],
                [CalendarCheck, t("Bookings", "预约"), false],
                [MessageCircle, t("Messages", "消息"), false],
                [User, t("Profile", "我的"), false],
              ].map(([Icon, label, active]) => {
                const I = Icon as typeof Search;
                return (
                  <span key={label as string} className={cx("flex flex-col items-center gap-1 py-1 text-caption", active ? "font-bold text-primary-pressed" : "font-semibold text-muted")}>
                    <span className={cx("flex h-8 w-14 items-center justify-center rounded-full", active && "bg-secondary")}>
                      <I className="size-[22px]" strokeWidth={active ? 2.25 : 1.85} aria-hidden />
                    </span>
                    {label as string}
                  </span>
                );
              })}
            </div>
            <p className="mt-2 text-caption text-muted">{t("Four destinations from the Assignment 5 IA: Find Care / Bookings / Messages / Profile.", "四个入口来自第 5 次作业的信息架构：找照护 / 预约 / 消息 / 我的。")}</p>
          </div>
        </div>
      </Section>

      <Section id="icons" title={t("8. Iconography", "8. 图标")}>
        <p className="mb-3 text-body text-muted">{t("Lucide outline icons (ISC licence), 18–24 px, round caps, 1.85–2 px stroke (2.25 px for the active tab). Icon-only buttons always carry an accessible label.", "Lucide 线性图标（ISC 许可），18–24 px，圆头线帽，线宽 1.85–2 px（当前标签为 2.25 px）。只有图标的按钮都带有无障碍标签。")}</p>
        <div className="flex flex-wrap gap-3">
          {[Search, MapPin, Clock, CalendarCheck, MessageCircle, Camera, BadgeCheck, Heart, Bell, PawPrint, SendHorizontal, User].map((I, i) => (
            <span key={i} className="flex size-12 items-center justify-center rounded-field border border-line bg-surface">
              <I className="size-6" strokeWidth={1.75} aria-hidden />
            </span>
          ))}
        </div>
      </Section>

      <Section id="spacing" title={t("9. Spacing, radius & grid", "9. 间距、圆角与网格")}>
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className="mb-3 text-label font-medium">{t("Spacing scale (8 px rhythm, 4 px increments)", "间距刻度（8 px 节奏，4 px 递增）")}</p>
            <ul className="flex flex-col gap-2">
              {[4, 8, 12, 16, 20, 24, 32, 40].map((s) => (
                <li key={s} className="flex items-center gap-3 text-label">
                  <span className="w-10 font-mono text-muted">{s}</span>
                  <span className="h-3 rounded-sm bg-primary" style={{ width: s * 4 }} aria-hidden />
                </li>
              ))}
            </ul>
            <p className="mt-4 text-label text-muted">{t("Radius: buttons & chips full (pill) · fields 14 · menus & day cells 16 · cards 18 · hero 24 · sheets 28.", "圆角：按钮和标签为全圆角（胶囊）· 输入框 14 · 菜单和日期格 16 · 卡片 18 · 首页主卡片 24 · 弹出面板 28。")}</p>
          </div>
          <div>
            <p className="mb-3 text-label font-medium">{t("Mobile layout grid (390 × 844 target)", "手机布局网格（目标尺寸 390 × 844）")}</p>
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
              {t(
                "4-column grid, 20 px side margins, 16 px gutters. 56 px top bar, 64 px tab bar plus safe-area inset. Responsive from 320 to 430 px. On desktop the app sits in a centred 390 px frame.",
                "4 列网格，左右边距 20 px，列间距 16 px。顶部栏 56 px，标签栏 64 px 再加安全区。适配 320–430 px 宽度。在电脑上，应用显示在居中的 390 px 手机框里。",
              )}
            </p>
          </div>
        </div>
      </Section>

      <Section id="a11y" title={t("10. Accessibility notes", "10. 无障碍说明")}>
        <ul className="grid gap-2 text-body sm:grid-cols-2">
          {[
            t("Touch targets ≥ 44 × 44 px for buttons, tabs, chips and icon buttons.", "按钮、标签页、筛选标签和图标按钮的点击区域 ≥ 44 × 44 px。"),
            t("Visible focus on every control: 2 px teal outline, or a 4 px mint ring on fields, chips and custom controls.", "每个控件都有可见焦点：2 px 青绿色描边；输入框、标签和自定义控件为 4 px 薄荷色光环。"),
            t("Semantic landmarks (header, main, nav) and ordered headings on each screen.", "每个页面都有语义化区域（header、main、nav）和按顺序排列的标题。"),
            t("Form fields have visible labels; errors use text + icon + colour and are announced (role=alert).", "表单字段都有可见标签；错误同时用文字 + 图标 + 颜色表示，并会被读屏软件播报（role=alert）。"),
            t("Status never relies on colour alone (icon + label on every badge).", "状态从不只靠颜色表达（每个徽章都有图标 + 文字）。"),
            t("prefers-reduced-motion disables splash, skeleton and toast animation.", "开启“减少动态效果”时，会关闭启动页、骨架屏和提示条的动画。"),
            t("Modals use native <dialog> for focus trapping and Esc to close.", "弹窗使用原生 <dialog>，可锁定焦点并按 Esc 关闭。"),
            t("Custom dropdown follows the WAI-ARIA listbox pattern; day strip is a radiogroup with arrow keys; slider uses role=slider.", "自定义下拉遵循 WAI-ARIA 列表框模式；日期条是可用方向键操作的单选组；滑块使用 role=slider。"),
            t("Illustrations have alt text; decorative icons are aria-hidden.", "插画都有替代文字；装饰性图标设为 aria-hidden。"),
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <BadgeCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden /> {item}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-label text-muted">
          {t(
            "Known gaps: automated contrast is checked for the token pairs above, not every screen state; screen-reader testing with VoiceOver has not yet been done.",
            "已知不足：自动对比度检查只覆盖上面的颜色组合，并非每个页面状态；还没有用 VoiceOver 做读屏测试。",
          )}
        </p>
      </Section>

      <Modal open={modal} onClose={() => setModal(false)} title={t("Bottom sheet", "底部面板")} footer={<Button block onClick={() => setModal(false)}>{t("Done", "完成")}</Button>}>
        <p className="text-body text-muted">{t("Used for confirmations such as cancelling a booking or resetting demo data. Slides up from the bottom on mobile; centred on wider screens.", "用于确认操作，例如取消预约或重置演示数据。手机上从底部滑出；宽屏上居中显示。")}</p>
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
