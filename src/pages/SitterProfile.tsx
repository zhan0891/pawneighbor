import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import { BadgeCheck, Camera, Check, Clock, Info, MapPin, MessageCircle, Repeat, ShieldAlert, Star } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar } from "../components/art";
import { Button, ButtonLink, Card, Modal, RadioDot, Rating, SectionTitle, VerifiedBadge, cx } from "../components/ui";
import { availabilityLabel, paramsToFilters } from "../lib/availability";
import { SERVICES, providerById } from "../lib/mock-data";
import { lProvider, lService, petKindLabel } from "../lib/mock-data-zh";
import { useLang } from "../lib/i18n";
import { money, priceFor } from "../lib/pricing";
import { formatRange } from "../lib/time";
import type { ServiceId } from "../lib/types";
import NotFound from "./NotFound";

export default function SitterProfile() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const raw = providerById(id ?? "");
  const p = raw ? lProvider(raw) : undefined;
  const { t } = useLang();
  const [verifyOpen, setVerifyOpen] = useState(false);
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
      footer={
        <div className="flex items-center gap-3">
          <ButtonLink to={`/messages/${p.id}`} variant="secondary" size="lg" icon={<MessageCircle className="size-5" aria-hidden />} className="px-5" aria-label={t(`Message ${p.firstName}`, `联系 ${p.firstName}`)}>
            {t("Message", "发消息")}
          </ButtonLink>
          <ButtonLink to={bookHref} size="lg" block aria-disabled={!price} onClick={(e) => !price && e.preventDefault()}>
            {price ? t(`Book · ${money(price.price)}/visit`, `预约 · ${money(price.price)}/次`) : t("Not offered", "不提供")}
          </ButtonLink>
        </div>
      }
    >
      <div className="flex flex-col gap-6 px-5 pt-5 pb-8">
        {/* Hero */}
        <section className="flex flex-col items-center text-center">
          <Avatar style={p.avatar} size={104} label={t(`Illustrated portrait of ${p.name}`, `${p.name} 的插画头像`)} />
          <h2 className="mt-3 text-h2 font-extrabold">{p.name}</h2>
          <p className="mt-0.5 flex items-center gap-1 text-label text-muted">
            <MapPin className="size-4" aria-hidden /> {p.neighbourhood} · {t(`${p.distanceKm} km away`, `距离 ${p.distanceKm} 公里`)}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <Rating rating={p.rating} count={p.reviewCount} />
            <VerifiedBadge verified={p.verified} />
          </div>
          <button type="button" onClick={() => setVerifyOpen(true)} className="mt-1 inline-flex min-h-11 items-center gap-1 text-label font-semibold text-primary hover:underline">
            <Info className="size-4" aria-hidden /> {t("What does “verified” mean?", "“已认证”是什么意思？")}
          </button>
        </section>

        {/* Trust stats */}
        <dl className="grid grid-cols-3 divide-x divide-line rounded-card bg-surface py-3.5 text-center shadow-card">
          <div>
            <dt className="text-caption text-muted">{t("Experience", "经验")}</dt>
            <dd className="text-h5 font-bold">{t(`${p.years} yrs`, `${p.years} 年`)}</dd>
          </div>
          <div>
            <dt className="text-caption text-muted">{t("Repeat clients", "回头客")}</dt>
            <dd className="text-h5 font-bold">{p.repeatClients}</dd>
          </div>
          <div>
            <dt className="text-caption text-muted">{t("Reviews", "评价")}</dt>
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
              {t(`${p.responseTime}. Daily window ${formatRange(p.availability.start, p.availability.end)}.`, `${p.responseTime}。每天可预约时间 ${formatRange(p.availability.start, p.availability.end)}。`)}
            </p>
          </div>
        </Card>

        <section aria-labelledby="about">
          <SectionTitle id="about">{t(`About ${p.firstName}`, `关于 ${p.firstName}`)}</SectionTitle>
          <p className="text-body text-ink/90">{p.bio}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {p.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2 text-body">
                <Check className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden /> {h}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-label text-muted">
            {t("Cares for:", "可照顾：")} <span className="font-medium text-ink">{p.petKinds.map((k) => petKindLabel(k)).join(t(", ", "、"))}</span>
          </p>
        </section>

        <section aria-labelledby="services">
          <SectionTitle id="services">{t("Services & prices", "服务与价格")}</SectionTitle>
          <fieldset>
            <legend className="sr-only">{t("Choose a service to book", "选择要预约的服务")}</legend>
            <ul className="flex flex-col gap-2">
              {SERVICES.map(lService).map((s) => {
                const pr = p.prices[s.id];
                const sel = service === s.id;
                return (
                  <li key={s.id}>
                    <label
                      className={cx(
                        "flex cursor-pointer items-center gap-3 rounded-card border-[1.5px] p-3.5 transition-colors",
                        pr == null && "cursor-not-allowed opacity-60",
                        sel ? "border-primary bg-secondary/50" : "border-line bg-surface hover:border-primary/50",
                      )}
                    >
                      <input type="radio" name="service" className="peer sr-only" checked={sel} disabled={pr == null} onChange={() => setService(s.id)} />
                      <RadioDot />
                      <span className="min-w-0 flex-1">
                        <span className="block text-h6 font-bold">{s.name}</span>
                        <span className="block text-caption text-muted">{s.description}</span>
                      </span>
                      <span className="text-right text-h6 font-bold">{pr != null ? money(pr) : t("Not offered", "不提供")}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </fieldset>
          <p className="mt-3 flex items-start gap-2 rounded-field bg-secondary/60 p-3 text-label text-primary-pressed">
            <Camera className="mt-0.5 size-4 shrink-0" aria-hidden />
            {t(`Photo update included — ${p.firstName} sends a photo, checklist and note after every visit.`, `含照片动态——每次上门后，${p.firstName} 都会发送照片、清单和留言。`)}
          </p>
        </section>

        <section aria-labelledby="reviews">
          <SectionTitle id="reviews" action={<span className="text-caption text-muted">{t("Sample reviews (fictional)", "示例评价（虚构）")}</span>}>
            {t("Reviews", "评价")}
          </SectionTitle>
          <ul className="flex flex-col gap-3">
            {p.reviews.map((r) => (
              <li key={r.id}>
                <Card as="article" className="p-4 shadow-none">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-h6 font-bold">
                      {r.author} <span className="font-normal text-muted">· {r.pets}</span>
                    </p>
                    <span className="flex items-center gap-0.5" aria-label={t(`${r.rating} out of 5 stars`, `${r.rating} 星（满分 5 星）`)}>
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star key={i} className={cx("size-3.5", i < r.rating ? "fill-accent text-accent" : "text-line-strong")} aria-hidden />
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
            {t("Want to meet first?", "想先见个面？")}{" "}
            <Link to={`/messages/${p.id}`} className="font-semibold text-primary hover:underline">
              {t(`Message ${p.firstName}`, `联系 ${p.firstName}`)}
            </Link>{" "}
            {t("to arrange a quick meet-and-greet before booking.", "，在预约前约个简短见面。")}
          </p>
        </Card>
      </div>

      <Modal open={verifyOpen} onClose={() => setVerifyOpen(false)} title={t("About verification", "关于认证")} footer={<Button block onClick={() => setVerifyOpen(false)}>{t("Got it", "知道了")}</Button>}>
        <div className="flex flex-col gap-3 text-body">
          <p className="flex items-start gap-2">
            {p.verified ? <BadgeCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden /> : <ShieldAlert className="mt-0.5 size-5 shrink-0 text-muted" aria-hidden />}
            <span>
              <strong>{p.name}:</strong> {p.verificationNote}
            </span>
          </p>
          <p className="text-muted">
            {t(
              "In the planned service, “ID verified” means a sitter’s government ID and a live selfie were matched by a third-party check.",
              "在正式服务中，“身份已认证”表示第三方已核对保姆的政府证件与实时自拍。",
            )}{" "}
            <strong className="text-ink">{t("This prototype performs no real checks", "本原型不做任何真实核验")}</strong>
            {t(" — badges are demo content only.", "——认证标识只是演示内容。")}
          </p>
        </div>
      </Modal>
    </Screen>
  );
}
