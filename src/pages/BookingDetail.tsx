import { useState } from "react";
import { Link, useParams } from "react-router";
import { Camera, ChevronRight, ClipboardList, KeyRound, MessageCircle, PlayCircle, UserRound, XCircle } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar, CarePhoto, PetAvatar } from "../components/art";
import { PriceRows, bookingWhen } from "../components/cards";
import { Button, ButtonLink, Card, Modal, StatusBadge, cx } from "../components/ui";
import { acceptMessage, doneMessage, simulatedUpdate } from "../lib/demo";
import { providerById, serviceById } from "../lib/mock-data";
import { ownerPets, useBooking, useStore } from "../lib/store";
import { formatInstantDay, formatInstantTime, formatTime } from "../lib/time";
import type { Booking } from "../lib/types";
import { tr, useLang } from "../lib/i18n";
import { lPet, lProvider, lService } from "../lib/mock-data-zh";
import { accessText } from "./BookingNew";
import NotFound from "./NotFound";

export function useDemoActions() {
  const { setStatus, sendMessage, completeWithUpdate, toast } = useStore();
  return {
    accept: (b: Booking) => {
      setStatus(b.id, "confirmed");
      { const m = acceptMessage(b); sendMessage(b.providerId, "provider", m.en, { simulated: true, textZh: m.zh }); }
    },
    complete: (b: Booking) => {
      const { sentAt, ...u } = simulatedUpdate(b);
      completeWithUpdate(b.id, u, sentAt);
      { const m = doneMessage(b); sendMessage(b.providerId, "provider", m.en, { simulated: true, textZh: m.zh }); }
      toast(tr("New care update", "收到新的照护动态"));
    },
  };
}

export default function BookingDetail() {
  const { id } = useParams();
  const b = useBooking(id);
  const { setStatus, toast } = useStore();
  const { t } = useLang();
  const demo = useDemoActions();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  if (!b) return <NotFound />;
  const p = lProvider(providerById(b.providerId)!);
  const pets = ownerPets(b.petIds).map(lPet);
  const active = b.status === "pending" || b.status === "confirmed";
  const lastUpdate = b.updates[b.updates.length - 1];

  const steps = [
    { label: t("Requested", "已提交"), done: true },
    { label: t("Accepted", "已接受"), done: b.status === "confirmed" || b.status === "completed" },
    { label: t("Visit", "上门"), done: b.status === "completed" },
    { label: t("Photo update", "照片动态"), done: b.updates.length > 0 },
  ];

  return (
    <Screen title={t(`Booking ${b.id}`, `预约 ${b.id}`)} back="/bookings">
      <div className="flex flex-col gap-5 px-5 pt-5 pb-10">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <Avatar style={p.avatar} size={52} />
            <div className="min-w-0 flex-1">
              <p className="text-h5 font-bold">{lService(serviceById(b.service)).name}</p>
              <p className="text-label text-muted">{t(`with ${p.name}`, `保姆：${p.name}`)}</p>
            </div>
            <StatusBadge status={b.status} />
          </div>
          <p className="mt-3 rounded-field bg-bg px-3 py-2 text-body font-semibold">{bookingWhen(b)}</p>

          {b.status !== "cancelled" && (
            <ol className="mt-4 grid grid-cols-4 gap-1" aria-label={t("Booking progress", "预约进度")}>
              {steps.map((s, i) => (
                <li key={s.label} className="flex flex-col items-center gap-1.5 text-center">
                  <span className={cx("h-1.5 w-full rounded-full", s.done ? "bg-primary" : "bg-line")} aria-hidden />
                  <span className={cx("text-caption", s.done ? "font-semibold text-ink" : "text-muted")}>
                    {s.label}
                    <span className="sr-only">{s.done ? t(" — done", "——已完成") : i === steps.findIndex((x) => !x.done) ? t(" — next", "——下一步") : t(" — not yet", "——未开始")}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
          {b.status === "pending" && <p className="mt-3 text-label text-warning">{t(`Waiting for ${p.firstName} to accept. ${p.responseTime}.`, `等待 ${p.firstName} 接受，${p.responseTime}。`)}</p>}
          {b.status === "confirmed" && (
            <p className="mt-3 text-label text-primary-pressed">
              {t(
                `${p.firstName} accepted${b.acceptedAt ? ` at ${formatInstantTime(b.acceptedAt)}` : ""}. A photo update will arrive after the visit.`,
                `${p.firstName}${b.acceptedAt ? ` 于 ${formatInstantTime(b.acceptedAt)} ` : " "}已接受。上门结束后会收到照片动态。`,
              )}
            </p>
          )}
          {b.status === "cancelled" && (
            <p className="mt-3 text-label text-error">
              {t(
                `Cancelled${b.cancelledAt ? ` at ${formatInstantTime(b.cancelledAt)}` : ""}. No charge applies (demo).`,
                `${b.cancelledAt ? `已于 ${formatInstantTime(b.cancelledAt)} ` : "已"}取消，不收取费用（演示）。`,
              )}
            </p>
          )}
        </Card>

        {lastUpdate && (
          <Link to={`/bookings/${b.id}/update`} className="group overflow-hidden rounded-card border border-line bg-surface shadow-card hover:shadow-md">
            <CarePhoto variant={lastUpdate.photo} className="max-h-40 object-cover" />
            <div className="flex items-center gap-3 p-4">
              <Camera className="size-5 shrink-0 text-primary" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-h6 font-bold">
                  {t("Care update", "照护动态")} · {formatInstantDay(lastUpdate.sentAt)} {formatInstantTime(lastUpdate.sentAt)}
                </p>
                <p className="truncate text-label text-muted">{t(lastUpdate.note, lastUpdate.noteZh ?? lastUpdate.note)}</p>
              </div>
              <ChevronRight className="size-5 text-muted" aria-hidden />
            </div>
          </Link>
        )}

        <section aria-labelledby="ins" className="rounded-card border border-line bg-surface p-4">
          <div className="flex items-center justify-between">
            <h2 id="ins" className="flex items-center gap-2 text-h5 font-bold">
              <ClipboardList className="size-5 text-primary" aria-hidden /> {t("Care instructions", "照护说明")}
            </h2>
          </div>
          <p className="mt-2 text-body whitespace-pre-line">{b.instructions}</p>
          <ul className="mt-3 flex flex-wrap gap-3">
            {pets.map((pet) => (
              <li key={pet.id} className="flex items-center gap-2 text-label">
                <PetAvatar kind={pet.kind} size={32} />
                <span>
                  <span className="font-semibold">{pet.name}</span> <span className="text-muted">· {pet.breed}</span>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-start gap-2 border-t border-line pt-3 text-label text-muted">
            <KeyRound className="mt-0.5 size-4 shrink-0" aria-hidden /> {accessText(b.homeAccess)}
          </p>
        </section>

        <section aria-labelledby="pay" className="rounded-card border border-line bg-surface p-4">
          <h2 id="pay" className="mb-3 text-h5 font-bold">
            {t("Payment summary", "付款明细")}
          </h2>
          <PriceRows price={b.price} fee={b.fee} total={b.total} />
          <p className="mt-2 text-caption text-muted">{t("Simulated — no card on file, nothing charged.", "模拟——未绑定银行卡，没有扣款。")}</p>
        </section>

        <div className="flex gap-3">
          <ButtonLink to={`/messages/${p.id}`} variant="secondary" block icon={<MessageCircle className="size-5" aria-hidden />}>
            {t(`Message ${p.firstName}`, `联系 ${p.firstName}`)}
          </ButtonLink>
          {b.updates.length > 0 ? (
            <ButtonLink to={`/bookings/${b.id}/update`} block icon={<Camera className="size-5" aria-hidden />}>
              {t("View update", "查看动态")}
            </ButtonLink>
          ) : (
            <ButtonLink to={`/sitters/${p.id}`} variant="secondary" block icon={<UserRound className="size-5" aria-hidden />}>
              {t("Profile", "保姆资料")}
            </ButtonLink>
          )}
        </div>

        {active && (
          <section aria-labelledby="demo-h" className="rounded-card border border-dashed border-line-strong/60 bg-bg p-4">
            <h2 id="demo-h" className="flex items-center gap-2 text-h6 font-bold">
              <PlayCircle className="size-5 text-primary" aria-hidden /> {t("Demo controls", "演示控制")}
            </h2>
            <p className="mt-1 text-label text-muted">
              {t("There is no real sitter on the other end. Use these buttons to move the story forward.", "另一端没有真实的保姆。用下面的按钮推进流程。")}
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {b.status === "pending" && (
                <Button
                  block
                  variant="secondary"
                  onClick={() => {
                    demo.accept(b);
                    toast(t(`${p.firstName} accepted (simulated)`, `${p.firstName} 已接受（模拟）`));
                  }}
                >
                  {t(`Simulate ${p.firstName} accepting`, `模拟 ${p.firstName} 接受预约`)}
                </Button>
              )}
              {b.status === "confirmed" && (
                <Button block variant="secondary" onClick={() => demo.complete(b)}>
                  {t(`Skip to after the visit (${formatTime(b.end)})`, `跳到上门结束后（${formatTime(b.end)}）`)}
                </Button>
              )}
            </div>
          </section>
        )}

        {active && (
          <Button variant="tertiary" className="self-center text-error hover:bg-error-soft" icon={<XCircle className="size-5" aria-hidden />} onClick={() => setCancelOpen(true)}>
            {t("Cancel booking", "取消预约")}
          </Button>
        )}
        <p className="text-center text-caption text-muted">
          {t(`Requested ${formatInstantDay(b.createdAt)} at ${formatInstantTime(b.createdAt)}`, `提交于${formatInstantDay(b.createdAt)} ${formatInstantTime(b.createdAt)}`)}
        </p>
      </div>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        sheet={false}
        title={t("Cancel this booking?", "取消这个预约？")}
        footer={
          <div className="flex flex-col gap-2">
            <Button
              variant="destructive"
              block
              loading={cancelling}
              onClick={() => {
                setCancelling(true);
                window.setTimeout(() => {
                  setStatus(b.id, "cancelled");
                  setCancelling(false);
                  setCancelOpen(false);
                  toast(t("Booking cancelled", "预约已取消"));
                }, 500);
              }}
            >
              {t("Yes, cancel booking", "确定取消")}
            </Button>
            <Button variant="tertiary" block onClick={() => setCancelOpen(false)}>
              {t("Keep booking", "保留预约")}
            </Button>
          </div>
        }
      >
        <p className="text-body text-muted">
          {t(
            `${p.firstName} will be notified. Cancelling more than 2 hours before the visit is free. This can't be undone.`,
            `我们会通知 ${p.firstName}。上门前 2 小时以上取消免费。此操作无法撤销。`,
          )}
        </p>
      </Modal>

    </Screen>
  );

}
