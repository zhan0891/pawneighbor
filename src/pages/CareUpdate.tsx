import { useParams } from "react-router";
import { CameraOff, CheckCircle2, Circle, MessageCircle, Info } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar, CarePhoto } from "../components/art";
import { ButtonLink, Card, EmptyState, StatusBadge } from "../components/ui";
import { providerById, serviceById } from "../lib/mock-data";
import { useBooking } from "../lib/store";
import { formatInstantDay, formatInstantTime, formatTime } from "../lib/time";
import NotFound from "./NotFound";
import { useLang } from "../lib/i18n";
import { lService } from "../lib/mock-data-zh";

export default function CareUpdate() {
  const { id } = useParams();
  const b = useBooking(id);
  const { t } = useLang();
  if (!b) return <NotFound />;
  const p = providerById(b.providerId)!;
  const u = b.updates[b.updates.length - 1];

  return (
    <Screen
      title={t("Care update", "照护动态")}
      back={`/bookings/${b.id}`}
      footer={
        <ButtonLink to={`/messages/${p.id}`} variant="secondary" size="lg" block icon={<MessageCircle className="size-5" aria-hidden />}>
          {t(`Reply to ${p.firstName}`, `回复 ${p.firstName}`)}
        </ButtonLink>
      }
    >
      {!u ? (
        <EmptyState icon={<CameraOff className="size-7" aria-hidden />} title={t("No update yet", "还没有动态")}
          action={
            <ButtonLink to={`/bookings/${b.id}`} variant="secondary">
              {t("Back to booking", "返回预约")}
            </ButtonLink>
          }
        >
          {t(
            `${p.firstName} sends a photo, checklist and note after the visit ends at ${formatTime(b.end)}.`,
            `${p.firstName} 会在 ${formatTime(b.end)} 上门结束后发送照片、清单和留言。`,
          )}
        </EmptyState>
      ) : (
        <article className="flex flex-col gap-5 px-5 pt-5 pb-8">
          <header className="flex items-center gap-3">
            <Avatar style={p.avatar} size={48} />
            <div className="min-w-0 flex-1">
              <p className="text-h5 font-bold">{p.name}</p>
              <p className="text-label text-muted">
                <time dateTime={u.sentAt}>
                  {formatInstantDay(u.sentAt)}, {formatInstantTime(u.sentAt)}
                </time>{" "}
                · {lService(serviceById(b.service)).name}
              </p>
            </div>
            <StatusBadge status={b.status} />
          </header>

          <figure className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
            <CarePhoto variant={u.photo} />
            <figcaption className="px-4 py-2 text-caption text-muted">{t("Sample photo (illustration) — demo content", "示例照片（插画）——演示内容")}</figcaption>
          </figure>

          <blockquote className="rounded-card bg-secondary/60 p-4 text-body text-ink">
            <p>“{t(u.note, u.noteZh ?? u.note)}”</p>
            <footer className="mt-1.5 text-label text-primary-pressed">— {p.firstName}</footer>
          </blockquote>

          <Card as="section" className="p-4" aria-labelledby="chk">
            <h2 id="chk" className="mb-2 text-h5 font-bold">
              {t("Visit checklist", "上门清单")}
            </h2>
            <ul className="flex flex-col gap-2">
              {u.checklist.map((c) => (
                <li key={c.label} className="flex items-center gap-2.5 text-body">
                  {c.done ? <CheckCircle2 className="size-5 shrink-0 text-success" aria-hidden /> : <Circle className="size-5 shrink-0 text-muted" aria-hidden />}
                  {t(c.label, c.labelZh ?? c.label)}
                  <span className="sr-only">{c.done ? t("(done)", "（已完成）") : t("(not done)", "（未完成）")}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-line pt-3 text-label text-muted">
              {t(
                `Visit ${formatTime(b.start)}–${formatTime(b.end)} · update sent ${formatInstantTime(u.sentAt)}`,
                `上门 ${formatTime(b.start)}–${formatTime(b.end)} · 动态发送于 ${formatInstantTime(u.sentAt)}`,
              )}
            </p>
          </Card>

          <p className="flex items-start gap-2 text-caption text-muted">
            <Info className="mt-px size-4 shrink-0 text-primary" aria-hidden />
            {t(
              "Photo updates are included with every booking and sent automatically after each visit. In this prototype the update is simulated — no real visit took place.",
              "每个预约都包含照片动态，每次上门后自动发送。本原型中的动态是模拟的——没有真实上门。",
            )}
          </p>
        </article>
      )}
    </Screen>
  );
}
