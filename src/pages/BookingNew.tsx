import { useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Building2, Camera, DoorOpen, KeyRound, Lock } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar, PetAvatar } from "../components/art";
import { PriceRows } from "../components/cards";
import { Button, Card, Checkbox, Chip, DayStrip, DemoNote, Dropdown, Field, Rating, TextArea, VerifiedBadge, cx } from "../components/ui";
import { dayStrip, serviceOptions } from "../components/options";
import { availableOn, slotsFor } from "../lib/availability";
import { OWNER, providerById, serviceById } from "../lib/mock-data";
import { priceFor } from "../lib/pricing";
import { useStore } from "../lib/store";
import { dayLabel, dayOffsetISO, formatTime, fromMinutes, toMinutes } from "../lib/time";
import { tr, useLang } from "../lib/i18n";
import { lPet, lService } from "../lib/mock-data-zh";
import type { ServiceId } from "../lib/types";
import NotFound from "./NotFound";

export const DEFAULT_INSTRUCTIONS = "Feed Milo at 7 PM. Keep the front door closed. Coco needs a short walk.";
export const DEFAULT_INSTRUCTIONS_ZH = "晚上 7 点喂 Milo。请关好前门。Coco 需要短距离散步。";

// `value` stays English (it is stored on the booking); labels follow the current language.
const ACCESS_VALUES = [
  "Lockbox by the side door (code shared after confirmation)",
  "Concierge will let you in",
  "I'll be home to meet you",
] as const;
const accessOptions = () => [
  { value: ACCESS_VALUES[0], label: tr("Lockbox by the side door", "侧门密码盒"), sub: tr("Code shared after confirmation", "确认后告知密码"), icon: <KeyRound className="size-[18px]" aria-hidden /> },
  { value: ACCESS_VALUES[1], label: tr("Concierge", "前台"), sub: tr("Front desk lets the sitter in", "由前台为保姆开门"), icon: <Building2 className="size-[18px]" aria-hidden /> },
  { value: ACCESS_VALUES[2], label: tr("I'll be home", "我会在家"), sub: tr("Meet the sitter at the door", "在门口接保姆"), icon: <DoorOpen className="size-[18px]" aria-hidden /> },
];

/** Display text for a stored home-access value in the current language. */
export function accessText(value: string): string {
  const zh: Record<string, string> = {
    [ACCESS_VALUES[0]]: "侧门密码盒（确认后告知密码）",
    [ACCESS_VALUES[1]]: "前台会为你开门",
    [ACCESS_VALUES[2]]: "我会在家等你",
    "Lockbox code shared in chat": "密码盒密码已在聊天中告知",
  };
  return tr(value, zh[value] ?? value);
}

export default function BookingNew() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { createBooking } = useStore();
  const { t, lang } = useLang();
  const p = providerById(params.get("sitter") ?? "");

  const initialService = (params.get("service") as ServiceId) ?? "drop-in";
  const [service, setService] = useState<ServiceId>(p?.prices[initialService] != null ? initialService : "drop-in");
  const [day, setDay] = useState(() => {
    const d = Number(params.get("day"));
    return Number.isInteger(d) && d >= 0 && d <= 6 ? d : 0;
  });
  const slots = useMemo(() => (p ? slotsFor(p, service, day) : []), [p, service, day]);
  const [start, setStart] = useState<string>(() => (slots.includes("19:00") ? "19:00" : (slots[0] ?? "")));
  const [petIds, setPetIds] = useState(OWNER.pets.map((x) => x.id));
  const [instructions, setInstructions] = useState(lang === "zh" ? DEFAULT_INSTRUCTIONS_ZH : DEFAULT_INSTRUCTIONS);
  const [access, setAccess] = useState<string>(ACCESS_VALUES[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  if (!p) return <NotFound />;
  const price = priceFor(p, service);
  const svc = lService(serviceById(service));
  const end = start ? fromMinutes(toMinutes(start) + svc.durationMin) : "";
  const validStart = slots.includes(start);

  const changeSlotSource = (nextService: ServiceId, nextDay: number) => {
    const next = slotsFor(p, nextService, nextDay);
    if (!next.includes(start)) setStart(next.includes("19:00") ? "19:00" : (next[0] ?? ""));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const errs: Record<string, string> = {};
    if (!validStart) errs.time = t("Choose a visit time.", "请选择上门时间。");
    if (petIds.length === 0) errs.pets = t("Select at least one pet.", "请至少选择一只宠物。");
    if (instructions.trim().length < 10) errs.instructions = t("Add a few care instructions (at least 10 characters) so your sitter knows the routine.", "请填写照护说明（至少 10 个字符），让保姆了解宠物的习惯。");
    const incompatible = OWNER.pets.filter((x) => petIds.includes(x.id) && !p.petKinds.includes(x.kind));
    if (incompatible.length) errs.pets = t(`${p.firstName} doesn't care for ${incompatible.map((x) => x.name).join(", ")}.`, `${p.firstName} 不照顾 ${incompatible.map((x) => x.name).join("、")}。`);
    setErrors(errs);
    if (Object.keys(errs).length) {
      requestAnimationFrame(() => errorRef.current?.focus());
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      const b = createBooking({
        providerId: p.id,
        service,
        dateISO: dayOffsetISO(day),
        start,
        end,
        petIds,
        instructions: instructions.trim(),
        homeAccess: access,
        price: price!.price,
        fee: price!.fee,
        total: price!.total,
      });
      navigate(`/booking/confirmation?id=${b.id}`, { replace: true });
    }, 900);
  };

  const errorList = Object.values(errors);

  return (
    <Screen
      title={t("Booking details", "预约详情")}
      back={`/sitters/${p.id}`}
      footer={
        <div className="flex items-center gap-4">
          <div className="shrink-0">
            <p className="text-caption text-muted">{t("Total you pay", "需支付总额")}</p>
            <p className="text-h4 font-extrabold">{price ? `$${price.total.toFixed(2)}` : "—"}</p>
            {price && <p className="text-[11px] leading-3 text-muted">{t(`incl. $${price.fee} fee · CAD`, `含 $${price.fee} 服务费 · 加元`)}</p>}
          </div>
          <Button type="submit" form="booking-form" size="lg" block loading={submitting} disabled={!price}>
            {submitting ? t("Sending request…", "正在提交…") : t("Request booking", "提交预约")}
          </Button>
        </div>
      }
    >
      <form id="booking-form" noValidate onSubmit={submit} className="flex flex-col gap-6 px-5 pt-5 pb-8">
        {errorList.length > 0 && (
          <div ref={errorRef} tabIndex={-1} role="alert" className="rounded-card border border-error bg-error-soft p-3.5 text-label text-error">
            <p className="font-bold">{t(`Please fix ${errorList.length === 1 ? "this" : "these"} to continue:`, "请先修正以下问题：")}</p>
            <ul className="mt-1 list-disc pl-5">
              {errorList.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        )}

        <Card className="flex items-center gap-3 p-3.5">
          <Avatar style={p.avatar} size={52} />
          <div className="min-w-0 flex-1">
            <p className="text-h5 font-bold">{p.name}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-2">
              <Rating rating={p.rating} />
              <VerifiedBadge verified={p.verified} compact />
            </div>
          </div>
        </Card>

        <Field label={t("Service", "服务")} htmlFor="b-service">
          <Dropdown
            id="b-service"
            labelledBy="b-service-label"
            value={service}
            onChange={(sv) => {
              setService(sv);
              changeSlotSource(sv, day);
            }}
            options={serviceOptions((id) => p.prices[id] != null)}
          />
        </Field>

        <div>
          <p className="mb-2 text-label font-semibold">{t("Date", "日期")}</p>
          <DayStrip
            label={t("Date", "日期")}
            days={dayStrip((d) => !availableOn(p, d))}
            value={day}
            onChange={(d) => {
              setDay(d);
              changeSlotSource(service, d);
            }}
          />
        </div>

        <fieldset aria-describedby="time-help" aria-invalid={!!errors.time || undefined}>
          <legend className="mb-1 text-label font-semibold">
            {t("Visit start time", "上门开始时间")}{" "}
            <span className="font-normal text-muted">
              · {svc.durationMin >= 60 ? t(`${svc.durationMin / 60} hours`, `${svc.durationMin / 60} 小时`) : t(`${svc.durationMin} min`, `${svc.durationMin} 分钟`)}
            </span>
          </legend>
          <p id="time-help" className="mb-2 text-caption text-muted">
            {t(
              `${p.firstName}'s openings ${day === 0 ? "tonight" : dayLabel(day).toLowerCase()} — your requested window was 6–9 PM.`,
              `${p.firstName} ${day === 0 ? "今晚" : dayLabel(day)}可预约的时间——你想要的时段是 18:00–21:00。`,
            )}
          </p>
          {slots.length ? (
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t("Start time", "开始时间")}>
              {slots.map((slot) => (
                <Chip
                  key={slot}
                  role="radio"
                  aria-checked={start === slot}
                  aria-pressed={undefined}
                  selected={start === slot}
                  onClick={() => setStart(slot)}
                  className="justify-center"
                >
                  {formatTime(slot)}
                </Chip>
              ))}
            </div>
          ) : (
            <p className="rounded-field bg-warning-soft p-3 text-label text-warning">{t("No openings on this date — try another day.", "这一天没有空档——请换一天试试。")}</p>
          )}
          {validStart && (
            <p className="mt-2 text-label font-medium text-success">
              {svc.name}: {formatTime(start)}–{formatTime(end)}
            </p>
          )}
          {errors.time && <p className="mt-1.5 text-caption font-medium text-error">{errors.time}</p>}
        </fieldset>

        <fieldset aria-invalid={!!errors.pets || undefined}>
          <legend className="mb-1 text-label font-semibold">{t("Pets", "宠物")}</legend>
          <div className="flex flex-col divide-y divide-line rounded-card bg-surface px-4 shadow-card">
            {OWNER.pets.map((pet) => (
              <Checkbox
                key={pet.id}
                checked={petIds.includes(pet.id)}
                onChange={(e) => setPetIds((ids) => (e.target.checked ? [...ids, pet.id] : ids.filter((x) => x !== pet.id)))}
                label={
                  <span className="flex items-center gap-2">
                    <PetAvatar kind={pet.kind} size={28} />
                    <span className="font-semibold">{pet.name}</span>
                    <span className="text-muted">· {lPet(pet).kindLabel}{t(", ", "，")}{lPet(pet).breed}</span>
                  </span>
                }
                className="py-2.5"
              />
            ))}
          </div>
          {errors.pets && <p className="mt-1.5 text-caption font-medium text-error">{errors.pets}</p>}
        </fieldset>

        <Field
          label={t("Care instructions", "照护说明")}
          htmlFor="b-instructions"
          error={errors.instructions}
          helper={t(
            `${p.firstName} will see these before accepting.`,
            `${p.firstName} 接受预约前会看到这些说明。`,
          )}
        >
          <TextArea
            id="b-instructions"
            value={instructions}
            maxLength={500}
            invalid={!!errors.instructions}
            aria-describedby={errors.instructions ? "b-instructions-error" : "b-instructions-help"}
            onChange={(e) => setInstructions(e.target.value)}
          />
        </Field>

        <Field label={t("Home access", "进门方式")} htmlFor="b-access" helper={t("Access details are only shared once the sitter accepts.", "保姆接受预约后才会告知进门信息。")}>
          <Dropdown id="b-access" labelledBy="b-access-label" value={access} onChange={setAccess} options={accessOptions()} />
        </Field>

        <section aria-labelledby="price-h" className="rounded-card bg-surface p-4 shadow-card">
          <h2 id="price-h" className="mb-3 text-h5 font-bold">
            {t("Price breakdown", "价格明细")}
          </h2>
          {price && <PriceRows {...price} />}
          <p className={cx("mt-3 flex items-start gap-2 text-caption text-muted")}>
            <Camera className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />{" "}
            {t(
              `Includes a photo update after the visit. No charge until ${p.firstName} accepts; free cancellation up to 2 hours before.`,
              `包含上门后的照片动态。${p.firstName} 接受前不收费；上门前 2 小时可免费取消。`,
            )}
          </p>
        </section>

        <DemoNote>
          <Lock className="mr-1 inline size-3.5 align-[-2px]" aria-hidden />
          {t(
            "Simulated transaction — no payment is collected and no real sitter is contacted. Prices are illustrative.",
            "模拟交易——不会收款，也不会联系真实保姆。价格仅作示意。",
          )}
        </DemoNote>
      </form>
    </Screen>
  );
}
