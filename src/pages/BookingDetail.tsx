import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { Camera, ChevronRight, ClipboardList, KeyRound, MessageCircle, Pencil, PlayCircle, UserRound, XCircle } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar, CarePhoto, PetAvatar } from "../components/art";
import { PriceRows, bookingWhen } from "../components/cards";
import { Button, ButtonLink, Card, Field, Modal, StatusBadge, TextArea, cx } from "../components/ui";
import { acceptMessage, simulatedUpdate } from "../lib/demo";
import { providerById, serviceById } from "../lib/mock-data";
import { ownerPets, useBooking, useStore } from "../lib/store";
import { formatInstantDay, formatInstantTime, formatTime } from "../lib/time";
import type { Booking } from "../lib/types";
import NotFound from "./NotFound";

export function useDemoActions() {
  const { setStatus, sendMessage, completeWithUpdate, toast } = useStore();
  return {
    accept: (b: Booking) => {
      setStatus(b.id, "confirmed");
      sendMessage(b.providerId, "provider", acceptMessage(b), { simulated: true });
    },
    complete: (b: Booking) => {
      const { sentAt, ...u } = simulatedUpdate(b);
      completeWithUpdate(b.id, u, sentAt);
      sendMessage(b.providerId, "provider", `All done for tonight — I've sent your photo update for ${b.id}. 🐾`, { simulated: true });
      toast("New care update");
    },
  };
}

export default function BookingDetail() {
  const { id } = useParams();
  const b = useBooking(id);
  const navigate = useNavigate();
  const { setStatus, toast, setRole, setInstructions, state } = useStore();
  const demo = useDemoActions();
  const [cancelOpen, setCancelOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [cancelling, setCancelling] = useState(false);

  if (!b) return <NotFound />;
  const p = providerById(b.providerId)!;
  const pets = ownerPets(b.petIds);
  const active = b.status === "pending" || b.status === "confirmed";
  const lastUpdate = b.updates[b.updates.length - 1];

  const steps = [
    { label: "Requested", done: true },
    { label: "Accepted", done: b.status === "confirmed" || b.status === "completed" },
    { label: "Visit", done: b.status === "completed" },
    { label: "Photo update", done: b.updates.length > 0 },
  ];

  return (
    <Screen title={`Booking ${b.id}`} back="/bookings">
      <div className="flex flex-col gap-5 px-5 pt-5 pb-10">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <Avatar style={p.avatar} size={52} />
            <div className="min-w-0 flex-1">
              <p className="text-h5 font-bold">{serviceById(b.service).name}</p>
              <p className="text-label text-muted">with {p.name}</p>
            </div>
            <StatusBadge status={b.status} />
          </div>
          <p className="mt-3 rounded-field bg-bg px-3 py-2 text-body font-semibold">{bookingWhen(b)}</p>

          {b.status !== "cancelled" && (
            <ol className="mt-4 grid grid-cols-4 gap-1" aria-label="Booking progress">
              {steps.map((s, i) => (
                <li key={s.label} className="flex flex-col items-center gap-1.5 text-center">
                  <span className={cx("h-1.5 w-full rounded-full", s.done ? "bg-primary" : "bg-line")} aria-hidden />
                  <span className={cx("text-caption", s.done ? "font-semibold text-ink" : "text-muted")}>
                    {s.label}
                    <span className="sr-only">{s.done ? " — done" : i === steps.findIndex((x) => !x.done) ? " — next" : " — not yet"}</span>
                  </span>
                </li>
              ))}
            </ol>
          )}
          {b.status === "pending" && <p className="mt-3 text-label text-warning">Waiting for {p.firstName} to accept. {p.responseTime}.</p>}
          {b.status === "confirmed" && (
            <p className="mt-3 text-label text-primary-pressed">
              {p.firstName} accepted{b.acceptedAt ? ` at ${formatInstantTime(b.acceptedAt)}` : ""}. A photo update will arrive after the visit.
            </p>
          )}
          {b.status === "cancelled" && <p className="mt-3 text-label text-error">Cancelled{b.cancelledAt ? ` at ${formatInstantTime(b.cancelledAt)}` : ""}. No charge applies (demo).</p>}
        </Card>

        {lastUpdate && (
          <Link to={`/bookings/${b.id}/update`} className="group overflow-hidden rounded-card border border-line bg-surface shadow-card hover:shadow-md">
            <CarePhoto variant={lastUpdate.photo} className="max-h-40 object-cover" />
            <div className="flex items-center gap-3 p-4">
              <Camera className="size-5 shrink-0 text-primary" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-h6 font-bold">Care update · {formatInstantDay(lastUpdate.sentAt)} {formatInstantTime(lastUpdate.sentAt)}</p>
                <p className="truncate text-label text-muted">{lastUpdate.note}</p>
              </div>
              <ChevronRight className="size-5 text-muted" aria-hidden />
            </div>
          </Link>
        )}

        <section aria-labelledby="ins" className="rounded-card border border-line bg-surface p-4">
          <div className="flex items-center justify-between">
            <h2 id="ins" className="flex items-center gap-2 text-h5 font-bold">
              <ClipboardList className="size-5 text-primary" aria-hidden /> Care instructions
            </h2>
            {active && (
              <Button
                size="sm"
                variant="tertiary"
                icon={<Pencil className="size-4" aria-hidden />}
                onClick={() => {
                  setDraft(b.instructions);
                  setEditOpen(true);
                }}
              >
                Edit
              </Button>
            )}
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
            <KeyRound className="mt-0.5 size-4 shrink-0" aria-hidden /> {b.homeAccess}
          </p>
        </section>

        <section aria-labelledby="pay" className="rounded-card border border-line bg-surface p-4">
          <h2 id="pay" className="mb-3 text-h5 font-bold">
            Payment summary
          </h2>
          <PriceRows price={b.price} fee={b.fee} total={b.total} />
          <p className="mt-2 text-caption text-muted">Simulated — no card on file, nothing charged.</p>
        </section>

        <div className="flex gap-3">
          <ButtonLink to={`/messages/${p.id}`} variant="secondary" block icon={<MessageCircle className="size-5" aria-hidden />}>
            Message {p.firstName}
          </ButtonLink>
          {b.updates.length > 0 ? (
            <ButtonLink to={`/bookings/${b.id}/update`} block icon={<Camera className="size-5" aria-hidden />}>
              View update
            </ButtonLink>
          ) : (
            <ButtonLink to={`/sitters/${p.id}`} variant="secondary" block icon={<UserRound className="size-5" aria-hidden />}>
              Profile
            </ButtonLink>
          )}
        </div>

        {active && (
          <section aria-labelledby="demo-h" className="rounded-card border border-dashed border-line-strong/60 bg-bg p-4">
            <h2 id="demo-h" className="flex items-center gap-2 text-h6 font-bold">
              <PlayCircle className="size-5 text-primary" aria-hidden /> Demo controls
            </h2>
            <p className="mt-1 text-label text-muted">
              There is no real sitter on the other end. Use these to move the story forward, or act as {p.firstName} in the provider view.
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {b.status === "pending" && (
                <Button
                  block
                  variant="secondary"
                  onClick={() => {
                    demo.accept(b);
                    toast(`${p.firstName} accepted (simulated)`);
                  }}
                >
                  Simulate {p.firstName} accepting
                </Button>
              )}
              {b.status === "confirmed" && (
                <Button block variant="secondary" onClick={() => demo.complete(b)}>
                  Skip to after the visit ({formatTime(b.end)})
                </Button>
              )}
              {b.providerId === "alex" && (
                <Button
                  block
                  variant="tertiary"
                  onClick={() => {
                    setRole("provider");
                    navigate(`/provider/requests/${b.id}`);
                  }}
                >
                  Open as Alex (provider view)
                </Button>
              )}
            </div>
          </section>
        )}

        {active && (
          <Button variant="tertiary" className="self-center text-error hover:bg-error-soft" icon={<XCircle className="size-5" aria-hidden />} onClick={() => setCancelOpen(true)}>
            Cancel booking
          </Button>
        )}
        <p className="text-center text-caption text-muted">Requested {formatInstantDay(b.createdAt)} at {formatInstantTime(b.createdAt)} · {state.role === "owner" ? "Owner view" : "Provider view"}</p>
      </div>

      <Modal
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        sheet={false}
        title="Cancel this booking?"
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
                  toast("Booking cancelled");
                }, 500);
              }}
            >
              Yes, cancel booking
            </Button>
            <Button variant="tertiary" block onClick={() => setCancelOpen(false)}>
              Keep booking
            </Button>
          </div>
        }
      >
        <p className="text-body text-muted">
          {p.firstName} will be notified. Cancelling more than 2 hours before the visit is free. This can't be undone.
        </p>
      </Modal>

      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit care instructions"
        footer={
          <Button
            block
            disabled={draft.trim().length < 10}
            onClick={() => {
              setInstructions(b.id, draft.trim());
              setEditOpen(false);
              toast(`Instructions updated — ${p.firstName} will see the change`);
            }}
          >
            Save instructions
          </Button>
        }
      >
        <Field label="Instructions" htmlFor="edit-ins" error={draft.trim().length < 10 ? "At least 10 characters." : undefined}>
          <TextArea id="edit-ins" value={draft} maxLength={500} onChange={(e) => setDraft(e.target.value)} invalid={draft.trim().length < 10} />
        </Field>
      </Modal>
    </Screen>
  );

}
