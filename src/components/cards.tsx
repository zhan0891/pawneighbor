import { Link } from "react-router";
import { Camera, ChevronRight, Clock, MapPin } from "lucide-react";
import { Avatar, PetAvatar } from "./art";
import { Rating, StatusBadge, VerifiedBadge, cx } from "./ui";
import { availabilityLabel } from "../lib/availability";
import { providerById, serviceById } from "../lib/mock-data";
import { money } from "../lib/pricing";
import { ownerPets } from "../lib/store";
import { dayLabel, formatInstantTime, formatTime, offsetFromToday } from "../lib/time";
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
        <dt className="text-muted">{tr("Visit price", "服务价格")}</dt>
        <dd>{money(price, { cents: true })}</dd>
      </div>
      <div className="flex justify-between">
        <dt className="text-muted">{tr("PawNeighbor service fee", "PawNeighbor 服务费")}</dt>
        <dd>{money(fee, { cents: true })}</dd>
      </div>
      <div className="flex justify-between border-t border-line pt-2 font-bold">
        <dt>{tr("Total (CAD)", "合计（加元）")}</dt>
        <dd>{money(total, { cents: true })}</dd>
      </div>
    </dl>
  );
}
