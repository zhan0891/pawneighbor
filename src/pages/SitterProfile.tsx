import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { BadgeCheck, Camera, Check, Clock, Heart, Info, MapPin, MessageCircle, Repeat, ShieldAlert, Star } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar } from "../components/art";
import { Button, ButtonLink, Card, IconButton, Modal, Rating, SectionTitle, VerifiedBadge, cx } from "../components/ui";
import { availabilityLabel, paramsToFilters } from "../lib/availability";
import { PET_KIND_LABEL, SERVICES, providerById } from "../lib/mock-data";
import { money, priceFor } from "../lib/pricing";
import { useStore } from "../lib/store";
import { formatRange } from "../lib/time";
import type { ServiceId } from "../lib/types";
import NotFound from "./NotFound";

export default function SitterProfile() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const p = providerById(id ?? "");
  const { toast } = useStore();
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [saved, setSaved] = useState(false);
  const fromSearch = paramsToFilters(params);
  const [service, setService] = useState<ServiceId>(() => (p && p.prices[fromSearch.service] != null ? fromSearch.service : "drop-in"));

  if (!p) return <NotFound />;
  const price = priceFor(p, service);
  const day = fromSearch.day;
  const bookHref = `/booking/new?sitter=${p.id}&service=${service}&day=${day}`;

  return (
    <Screen
      title={p.name}
      back="/search"
      right={
        <IconButton
          label={saved ? `Remove ${p.firstName} from favourites` : `Save ${p.firstName} to favourites`}
          onClick={() => {
            setSaved(!saved);
            toast(saved ? "Removed from favourites" : `Saved ${p.firstName} to favourites`);
          }}
        >
          <Heart className={cx("size-5", saved && "fill-error text-error")} aria-hidden />
        </IconButton>
      }
      footer={
        <div className="flex items-center gap-3">
          <ButtonLink to={`/messages/${p.id}`} variant="secondary" size="lg" icon={<MessageCircle className="size-5" aria-hidden />} className="px-4">
            Message
          </ButtonLink>
          <ButtonLink to={bookHref} size="lg" block aria-disabled={!price} onClick={(e) => !price && e.preventDefault()}>
            {price ? `Book · ${money(price.price)}` : "Not offered"}
          </ButtonLink>
        </div>
      }
    >
      <div className="flex flex-col gap-6 px-5 pt-5 pb-8">
        {/* Hero */}
        <section className="flex flex-col items-center text-center">
          <Avatar style={p.avatar} size={104} label={`Illustrated portrait of ${p.name}`} />
          <h2 className="mt-3 text-h2 font-extrabold">{p.name}</h2>
          <p className="mt-0.5 flex items-center gap-1 text-label text-muted">
            <MapPin className="size-4" aria-hidden /> {p.neighbourhood} · {p.distanceKm} km away
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <Rating rating={p.rating} count={p.reviewCount} />
            <VerifiedBadge verified={p.verified} />
          </div>
          <button type="button" onClick={() => setVerifyOpen(true)} className="mt-1 inline-flex min-h-11 items-center gap-1 text-label font-semibold text-primary hover:underline">
            <Info className="size-4" aria-hidden /> What does “verified” mean?
          </button>
        </section>

        {/* Trust stats */}
        <dl className="grid grid-cols-3 divide-x divide-line rounded-card border border-line bg-surface py-3 text-center">
          <div>
            <dt className="text-caption text-muted">Experience</dt>
            <dd className="text-h5 font-bold">{p.years} yrs</dd>
          </div>
          <div>
            <dt className="text-caption text-muted">Repeat clients</dt>
            <dd className="text-h5 font-bold">{p.repeatClients}</dd>
          </div>
          <div>
            <dt className="text-caption text-muted">Reviews</dt>
            <dd className="text-h5 font-bold">{p.reviewCount}</dd>
          </div>
        </dl>

        {/* Availability */}
        <Card className="flex items-start gap-3 p-4">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
            <Clock className="size-5" aria-hidden />
          </span>
          <div className="text-body">
            <p className="font-semibold">{availabilityLabel(p, day)}</p>
            <p className="text-label text-muted">
              {p.responseTime}. Daily window {formatRange(p.availability.start, p.availability.end)}.
            </p>
          </div>
        </Card>

        <section aria-labelledby="about">
          <SectionTitle id="about">About {p.firstName}</SectionTitle>
          <p className="text-body text-ink/90">{p.bio}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {p.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-body">
                <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden /> {h}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-label text-muted">
            Cares for: <span className="font-medium text-ink">{p.petKinds.map((k) => PET_KIND_LABEL[k]).join(", ")}</span>
          </p>
        </section>

        <section aria-labelledby="services">
          <SectionTitle id="services">Services &amp; prices</SectionTitle>
          <fieldset>
            <legend className="sr-only">Choose a service to book</legend>
            <ul className="flex flex-col gap-2">
              {SERVICES.map((s) => {
                const pr = p.prices[s.id];
                const sel = service === s.id;
                return (
                  <li key={s.id}>
                    <label
                      className={cx(
                        "flex cursor-pointer items-center gap-3 rounded-card border p-3.5 transition-colors",
                        pr == null && "cursor-not-allowed opacity-60",
                        sel ? "border-primary bg-secondary/50" : "border-line bg-surface hover:border-primary/60",
                      )}
                    >
                      <input
                        type="radio"
                        name="service"
                        className="size-5 accent-primary"
                        checked={sel}
                        disabled={pr == null}
                        onChange={() => setService(s.id)}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-h6 font-bold">{s.name}</span>
                        <span className="block text-caption text-muted">{s.description}</span>
                      </span>
                      <span className="text-right text-h6 font-bold">{pr != null ? money(pr) : "Not offered"}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
          <p className="mt-3 flex items-start gap-2 rounded-field bg-secondary/60 p-3 text-label text-primary-pressed">
            <Camera className="mt-0.5 size-4 shrink-0" aria-hidden />
            Photo update included — {p.firstName} sends a photo, checklist and note after every visit.
          </p>
        </section>

        <section aria-labelledby="reviews">
          <SectionTitle id="reviews" action={<span className="text-caption text-muted">Sample reviews (fictional)</span>}>
            Reviews
          </SectionTitle>
          <ul className="flex flex-col gap-3">
            {p.reviews.map((r) => (
              <li key={r.id}>
                <Card as="article" className="p-4 shadow-none">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-h6 font-bold">
                      {r.author} <span className="font-normal text-muted">· {r.pets}</span>
                    </p>
                    <span className="flex items-center gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={cx("size-3.5", i < r.rating ? "fill-accent text-[#B45309]" : "text-line-strong")} aria-hidden />
                      ))}
                    </span>
                  </div>
                  <p className="mt-1.5 text-body text-ink/90">{r.text}</p>
                  <p className="mt-1.5 text-caption text-muted">{r.when}</p>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <Card className="flex items-start gap-3 p-4 shadow-none">
          <Repeat className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          <p className="text-label text-muted">
            Want to meet first? <Link to={`/messages/${p.id}`} className="font-semibold text-primary hover:underline">Message {p.firstName}</Link> to arrange a quick meet-and-greet before booking.
          </p>
        </Card>
      </div>

      <Modal open={verifyOpen} onClose={() => setVerifyOpen(false)} title="About verification" footer={<Button block onClick={() => setVerifyOpen(false)}>Got it</Button>}>
        <div className="flex flex-col gap-3 text-body">
          <p className="flex items-start gap-2">
            {p.verified ? <BadgeCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden /> : <ShieldAlert className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />}
            <span>
              <strong>{p.name}:</strong> {p.verificationNote}
            </span>
          </p>
          <p className="text-muted">
            In the planned service, “ID verified” means a sitter’s government ID and a live selfie were matched by a third-party check. <strong className="text-ink">This prototype performs no real checks</strong> — badges are demo content only.
          </p>
        </div>
      </Modal>
    </Screen>
  );
}
