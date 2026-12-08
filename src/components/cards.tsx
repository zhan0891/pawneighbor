import { Link } from "react-router";
import { Camera, ChevronRight, Clock, MapPin } from "lucide-react";
import { Avatar, CarePhoto, PetAvatar } from "./art";
import { Rating, StatusBadge, VerifiedBadge, cx } from "./ui";
import { availabilityLabel } from "../lib/availability";
import { providerById, serviceById } from "../lib/mock-data";
import { money } from "../lib/pricing";
import { ownerPets } from "../lib/store";
import { dayLabel, formatInstantDay, formatInstantTime, formatTime, offsetFromToday } from "../lib/time";
import type { Booking, Provider, ServiceId } from "../lib/types";
import { tr } from "../lib/i18n";
import { lService } from "../lib/mock-data-zh";

export function SitterCard({ p, service, day = 0, to }: { p: Provider; service: ServiceId; day?: number; to: string }) {
  const price = p.prices[service];
  return (
    <article className="relative rounded-card border border-line bg-surface p-4 shadow-card transition-shadow hover:shadow-md focus-within:ring-2 focus-within:ring-focus">
      <div className="flex gap-3.5">
        <Avatar style={p.avatar} size={60} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-h5 font-bold">
              <Link to={to} className="after:absolute after:inset-0 after:rounded-card focus:outline-none">
                {p.name}
              </Link>
            </h3>
            <p className="shrink-0 text-right">
              <span className="text-h5 font-bold text-ink">{price != null ? money(price) : "—"}</span>
              <span className="block text-caption text-muted">{tr("per visit", "每次")}</span>
            </p>
          </div>
          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            <Rating rating={p.rating} count={p.reviewCount} />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <VerifiedBadge verified={p.verified} />
            <span className="inline-flex items-center rounded-full bg-bg px-2 py-0.5 text-caption font-medium text-muted">{tr(`${p.years} yrs experience`, `${p.years} 年经验`)}</span>
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-label text-muted">
        <span className="inline-flex items-center gap-1.5 font-medium text-success">
          <Clock className="size-4" aria-hidden /> {availabilityLabel(p, day)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <MapPin className="size-4" aria-hidden /> {p.distanceKm} km · {p.neighbourhood}
        </span>
      </div>
    </article>
  );
}

export function MiniSitterCard({ p }: { p: Provider }) {
  return (
    <Link
      to={`/sitters/${p.id}`}
      className="flex w-[220px] shrink-0 flex-col gap-2 rounded-card border border-line bg-surface p-3.5 shadow-card transition-shadow hover:shadow-md"
    >
      <div className="flex items-center gap-2.5">
        <Avatar style={p.avatar} size={44} />
        <div className="min-w-0">
          <p className="truncate text-h6 font-bold">{p.name}</p>
          <Rating rating={p.rating} />
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <VerifiedBadge verified={p.verified} compact />
      </div>
      <p className="text-caption text-muted">
        {p.distanceKm} km · {tr("from", "起价")} {money(Math.min(...Object.values(p.prices)))}
      </p>
    </Link>
  );
}

export function bookingWhen(b: Booking) {
  const off = offsetFromToday(b.dateISO);
  const label = off === 0 ? tr("Today", "今天") : dayLabel(off, b.dateISO);
  return `${label}${tr(", ", " ")}${formatTime(b.start)}–${formatTime(b.end)}`;
}

export function BookingCard({ b, to, providerView }: { b: Booking; to: string; providerView?: boolean }) {
  const p = providerById(b.providerId)!;
  const pets = ownerPets(b.petIds);
  return (
    <Link
      to={to}
      className="block rounded-card border border-line bg-surface p-4 shadow-card transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {providerView ? (
            <div className="flex -space-x-3">
              {pets.map((pet) => (
                <PetAvatar key={pet.id} kind={pet.kind} size={44} className="ring-2 ring-surface" />
              ))}
            </div>
          ) : (
            <Avatar style={p.avatar} size={44} />
          )}
          <div className="min-w-0">
            <p className="truncate text-h6 font-bold">
              {providerView ? `Maya Chen · ${pets.map((x) => x.name).join(" & ")}` : tr(`${serviceById(b.service).name} with ${p.firstName}`, `${p.firstName} · ${lService(serviceById(b.service)).name}`)}
            </p>
            <p className="text-label text-muted">{bookingWhen(b)}</p>
          </div>
        </div>
        <ChevronRight className="mt-2 size-5 shrink-0 text-muted" aria-hidden />
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <StatusBadge status={b.status} providerView={providerView} />
        <span className="flex items-center gap-3 text-label text-muted">
          {b.updates.length > 0 && (
            <span className="inline-flex items-center gap-1 text-primary">
              <Camera className="size-4" aria-hidden /> {tr("Update", "动态")} {formatInstantTime(b.updates[b.updates.length - 1].sentAt)}
            </span>
          )}
          <span className="font-semibold text-ink">{b.id}</span>
        </span>
      </div>
    </Link>
  );
}

export function PriceRows({ price, fee, total, className }: { price: number; fee: number; total: number; className?: string }) {
  return (
    <dl className={cx("flex flex-col gap-2 text-body", className)}>
      <div className="flex justify-between">
        <dt className="text-muted">{tr("Visit price (1 visit)", "服务价格（1 次上门）")}</dt>
        <dd>{money(price, { cents: true })}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-muted">{tr("PawNeighbor service fee", "PawNeighbor 服务费")}</dt>
        <dd>{money(fee, { cents: true })}</dd>
      </div>
      {/* After testing: the final amount is the most prominent line, with what it includes. */}
      <div className="mt-1 flex items-center justify-between rounded-[12px] bg-secondary px-3.5 py-3 text-primary-pressed">
        <dt>
          <span className="block font-bold">{tr("Total you pay (CAD)", "你需支付的总额（加元）")}</span>
          <span className="block text-caption">{tr("1 visit · service fee included · nothing else to pay", "1 次上门 · 已含服务费 · 没有其他费用")}</span>
        </dt>
        <dd className="font-heading text-h3 font-extrabold">{money(total, { cents: true })}</dd>
      </div>
    </dl>
  );
}

/**
 * Prominent care-update card (added after usability testing: only 2 of 5 participants found
 * the photo update on their own). Used on Home and on the booking detail.
 */
export function CareUpdateCard({ b, isNew = true }: { b: Booking; isNew?: boolean }) {
  const p = providerById(b.providerId)!;
  const u = b.updates[b.updates.length - 1];
  if (!u) return null;
  return (
    <Link
      to={`/bookings/${b.id}/update`}
      className="block overflow-hidden rounded-card bg-surface shadow-card ring-2 ring-primary transition-shadow hover:shadow-md"
    >
      <div className="flex gap-3 p-3.5">
        <div className="relative w-[104px] shrink-0 overflow-hidden rounded-[12px] bg-bg">
          <CarePhoto variant={u.photo} className="h-full object-cover" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5">
            {isNew && <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] leading-4 font-bold text-white uppercase">{tr("New", "新")}</span>}
            <span className="text-h6 font-bold">{tr("Care update", "照护动态")}</span>
          </p>
          <p className="mt-0.5 text-caption text-muted">
            {tr(`from ${p.firstName}`, `来自 ${p.firstName}`)} · {formatInstantDay(u.sentAt)} {formatInstantTime(u.sentAt)}
          </p>
          <p className="mt-1 line-clamp-2 text-label">{tr(u.note, u.noteZh ?? u.note)}</p>
        </div>
      </div>
      <span className="flex min-h-11 items-center justify-center gap-2 bg-primary text-label font-semibold text-white">
        <Camera className="size-4" aria-hidden /> {tr("View care update", "查看照护动态")}
        <ChevronRight className="size-4" aria-hidden />
      </span>
    </Link>
  );
}
