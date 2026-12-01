import { useParams } from "react-router";
import { CameraOff, CheckCircle2, Circle, MessageCircle, Info } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar, CarePhoto } from "../components/art";
import { ButtonLink, Card, EmptyState, StatusBadge } from "../components/ui";
import { providerById, serviceById } from "../lib/mock-data";
import { useBooking } from "../lib/store";
import { formatInstantDay, formatInstantTime, formatTime } from "../lib/time";
import NotFound from "./NotFound";

export default function CareUpdate() {
  const { id } = useParams();
  const b = useBooking(id);
  if (!b) return <NotFound />;
  const p = providerById(b.providerId)!;
  const u = b.updates[b.updates.length - 1];

  return (
    <Screen
      title="Care update"
      back={`/bookings/${b.id}`}
      footer={
        <ButtonLink to={`/messages/${p.id}`} variant="secondary" size="lg" block icon={<MessageCircle className="size-5" aria-hidden />}>
          Reply to {p.firstName}
        </ButtonLink>
      }
    >
      {!u ? (
        <EmptyState icon={<CameraOff className="size-7" aria-hidden />} title="No update yet" action={<ButtonLink to={`/bookings/${b.id}`} variant="secondary">Back to booking</ButtonLink>}>
          {p.firstName} sends a photo, checklist and note after the visit ends at {formatTime(b.end)}.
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
                · {serviceById(b.service).name}
              </p>
            </div>
            <StatusBadge status={b.status} />
          </header>

          <figure className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
            <CarePhoto variant={u.photo} />
            <figcaption className="px-4 py-2 text-caption text-muted">Sample photo (illustration) — demo content</figcaption>
          </figure>

          <blockquote className="rounded-card bg-secondary/60 p-4 text-body text-ink">
            <p>“{u.note}”</p>
            <footer className="mt-1.5 text-label text-primary-pressed">— {p.firstName}</footer>
          </blockquote>

          <Card as="section" className="p-4" aria-labelledby="chk">
            <h2 id="chk" className="mb-2 text-h5 font-bold">
              Visit checklist
            </h2>
            <ul className="flex flex-col gap-2">
              {u.checklist.map((c) => (
                <li key={c.label} className="flex items-center gap-2.5 text-body">
                  {c.done ? <CheckCircle2 className="size-5 shrink-0 text-success" aria-hidden /> : <Circle className="size-5 shrink-0 text-muted" aria-hidden />}
                  {c.label}
                  <span className="sr-only">{c.done ? "(done)" : "(not done)"}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-line pt-3 text-label text-muted">
              Visit {formatTime(b.start)}–{formatTime(b.end)} · update sent {formatInstantTime(u.sentAt)}
            </p>
          </Card>

          <p className="flex items-start gap-2 text-caption text-muted">
            <Info className="mt-px size-4 shrink-0 text-primary" aria-hidden />
            Photo updates are included with every booking and sent automatically after each visit. In this prototype the update is simulated — no real visit took place.
          </p>
        </article>
      )}
    </Screen>
  );
}
