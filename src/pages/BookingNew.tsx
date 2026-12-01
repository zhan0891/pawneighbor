import { useMemo, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Camera, Lock } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar, PetAvatar } from "../components/art";
import { PriceRows } from "../components/cards";
import { Button, Card, Checkbox, Chip, DemoNote, Field, Rating, Select, TextArea, VerifiedBadge, cx } from "../components/ui";
import { availableOn, slotsFor } from "../lib/availability";
import { OWNER, SERVICES, providerById, serviceById } from "../lib/mock-data";
import { priceFor } from "../lib/pricing";
import { useStore } from "../lib/store";
import { dayLabel, dayOffsetISO, formatTime, fromMinutes, toMinutes } from "../lib/time";
import type { ServiceId } from "../lib/types";
import NotFound from "./NotFound";

export const DEFAULT_INSTRUCTIONS = "Feed Milo at 7 PM. Keep the front door closed. Coco needs a short walk.";
const ACCESS_OPTIONS = ["Lockbox by the side door (code shared after confirmation)", "Concierge will let you in", "I'll be home to meet you"];

export default function BookingNew() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { createBooking } = useStore();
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
  const [instructions, setInstructions] = useState(DEFAULT_INSTRUCTIONS);
  const [access, setAccess] = useState(ACCESS_OPTIONS[0]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const errorRef = useRef<HTMLDivElement>(null);

  if (!p) return <NotFound />;
  const price = priceFor(p, service);
  const svc = serviceById(service);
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
    if (!validStart) errs.time = "Choose a visit time.";
    if (petIds.length === 0) errs.pets = "Select at least one pet.";
    if (instructions.trim().length < 10) errs.instructions = "Add a few care instructions (at least 10 characters) so your sitter knows the routine.";
    const incompatible = OWNER.pets.filter((x) => petIds.includes(x.id) && !p.petKinds.includes(x.kind));
    if (incompatible.length) errs.pets = `${p.firstName} doesn't care for ${incompatible.map((x) => x.name).join(", ")}.`;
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
      title="Booking details"
      back={`/sitters/${p.id}`}
      footer={
        <div className="flex items-center gap-4">
          <div className="shrink-0">
            <p className="text-caption text-muted">Total (CAD)</p>
            <p className="text-h4 font-extrabold">{price ? `$${price.total.toFixed(2)}` : "—"}</p>
          </div>
          <Button type="submit" form="booking-form" size="lg" block loading={submitting} disabled={!price}>
            {submitting ? "Sending request…" : "Request booking"}
          </Button>
        </div>
      }
    >
      <form id="booking-form" noValidate onSubmit={submit} className="flex flex-col gap-6 px-5 pt-5 pb-8">
        {errorList.length > 0 && (
          <div ref={errorRef} tabIndex={-1} role="alert" className="rounded-card border border-error bg-error-soft p-3.5 text-label text-error">
            <p className="font-bold">Please fix {errorList.length === 1 ? "this" : "these"} to continue:</p>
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

        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2">
          <Field label="Service" htmlFor="b-service">
            <Select
              id="b-service"
              value={service}
              onChange={(e) => {
                const s = e.target.value as ServiceId;
                setService(s);
                changeSlotSource(s, day);
              }}
            >
              {SERVICES.filter((s) => p.prices[s.id] != null).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Date" htmlFor="b-day">
            <Select
              id="b-day"
              value={day}
              onChange={(e) => {
                const d = Number(e.target.value);
                setDay(d);
                changeSlotSource(service, d);
              }}
            >
              {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                <option key={d} value={d} disabled={!availableOn(p, d)}>
                  {d === 0 ? "Today" : dayLabel(d)}
                  {!availableOn(p, d) ? " (unavailable)" : ""}
                </option>
              ))}
            </Select>
          </Field>
        </div>

        <fieldset aria-describedby="time-help" aria-invalid={!!errors.time || undefined}>
          <legend className="mb-1 text-label font-medium">
            Visit start time <span className="font-normal text-muted">· {svc.durationMin >= 60 ? `${svc.durationMin / 60} hours` : `${svc.durationMin} min`}</span>
          </legend>
          <p id="time-help" className="mb-2 text-caption text-muted">
            {p.firstName}'s openings {day === 0 ? "tonight" : dayLabel(day).toLowerCase()} — your requested window was 6–9 PM.
          </p>
          {slots.length ? (
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Start time">
              {slots.map((t) => (
                <Chip
                  key={t}
                  role="radio"
                  aria-checked={start === t}
                  aria-pressed={undefined}
                  selected={start === t}
                  onClick={() => setStart(t)}
                  className="justify-center"
                >
                  {formatTime(t)}
                </Chip>
              ))}
            </div>
          ) : (
            <p className="rounded-field bg-warning-soft p-3 text-label text-warning">No openings on this date — try another day.</p>
          )}
          {validStart && (
            <p className="mt-2 text-label font-medium text-success">
              {svc.name}: {formatTime(start)}–{formatTime(end)}
            </p>
          )}
          {errors.time && <p className="mt-1.5 text-caption font-medium text-error">{errors.time}</p>}
        </fieldset>

        <fieldset aria-invalid={!!errors.pets || undefined}>
          <legend className="mb-1 text-label font-medium">Pets</legend>
          <div className="flex flex-col divide-y divide-line rounded-card border border-line bg-surface px-3.5">
            {OWNER.pets.map((pet) => (
              <Checkbox
                key={pet.id}
                checked={petIds.includes(pet.id)}
                onChange={(e) => setPetIds((ids) => (e.target.checked ? [...ids, pet.id] : ids.filter((x) => x !== pet.id)))}
                label={
                  <span className="flex items-center gap-2">
                    <PetAvatar kind={pet.kind} size={28} />
                    <span className="font-semibold">{pet.name}</span>
                    <span className="text-muted">· {pet.kind === "cat" ? "Cat" : "Small dog"}, {pet.breed}</span>
                  </span>
                }
                className="py-2.5"
              />
            ))}
          </div>
          {errors.pets && <p className="mt-1.5 text-caption font-medium text-error">{errors.pets}</p>}
        </fieldset>

        <Field
          label="Care instructions"
          htmlFor="b-instructions"
          error={errors.instructions}
          helper={`${p.firstName} will see these before accepting. You can update them later in the booking.`}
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

        <Field label="Home access" htmlFor="b-access" helper="Access details are only shared once the sitter accepts.">
          <Select id="b-access" value={access} onChange={(e) => setAccess(e.target.value)}>
            {ACCESS_OPTIONS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </Select>
        </Field>

        <section aria-labelledby="price-h" className="rounded-card border border-line bg-surface p-4">
          <h2 id="price-h" className="mb-3 text-h5 font-bold">
            Price breakdown
          </h2>
          {price && <PriceRows {...price} />}
          <p className={cx("mt-3 flex items-start gap-2 text-caption text-muted")}>
            <Camera className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden /> Includes a photo update after the visit. No charge until {p.firstName} accepts; free cancellation up to 2 hours before.
          </p>
        </section>

        <DemoNote>
          <Lock className="mr-1 inline size-3.5 align-[-2px]" aria-hidden />
          Simulated transaction — no payment is collected and no real sitter is contacted. Prices are illustrative.
        </DemoNote>
      </form>
    </Screen>
  );
}
