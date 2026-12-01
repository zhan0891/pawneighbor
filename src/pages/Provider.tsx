import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { BadgeDollarSign, CalendarClock, Camera, CheckCircle2, ClipboardList, Inbox, KeyRound, MessageCircle, PawPrint } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar, CarePhoto, PetAvatar } from "../components/art";
import { BookingCard, bookingWhen } from "../components/cards";
import { Button, ButtonLink, Card, Checkbox, DemoNote, EmptyState, Field, Modal, SectionTitle, StatusBadge, TextArea, cx } from "../components/ui";
import { defaultChecklist, defaultNote, simulatedUpdate, acceptMessage } from "../lib/demo";
import { providerById, serviceById } from "../lib/mock-data";
import { money, providerPayout } from "../lib/pricing";
import { ownerPets, useBooking, useStore } from "../lib/store";
import { dayOffsetISO, formatInstantTime, formatRange, formatTime, offsetFromToday } from "../lib/time";
import type { CareUpdate } from "../lib/types";
import { DEFAULT_INSTRUCTIONS } from "./BookingNew";
import NotFound from "./NotFound";

const ALEX = providerById("alex")!;

/** Keep role in sync when someone deep-links into provider routes. */
function useProviderRole() {
  const { state, setRole } = useStore();
  useEffect(() => {
    if (state.role !== "provider") setRole("provider");
  }, [state.role, setRole]);
}

export function ProviderDashboard() {
  useProviderRole();
  const { state, createBooking, setRole, toast } = useStore();
  const navigate = useNavigate();
  const mine = state.bookings.filter((b) => b.providerId === ALEX.id);
  const requests = mine.filter((b) => b.status === "pending");
  const upcoming = mine.filter((b) => b.status === "confirmed");
  const done = mine.filter((b) => b.status === "completed" || b.status === "cancelled");
  const tonight = mine.filter((b) => offsetFromToday(b.dateISO) === 0 && (b.status === "confirmed" || b.status === "pending"));
  const earned = mine.filter((b) => b.status === "completed").reduce((n, b) => n + providerPayout(b.price).payout, 0);

  const loadDemo = () => {
    const b = createBooking({
      providerId: "alex",
      service: "drop-in",
      dateISO: dayOffsetISO(0),
      start: "19:00",
      end: "19:30",
      petIds: ["milo", "coco"],
      instructions: DEFAULT_INSTRUCTIONS,
      homeAccess: "Lockbox by the side door (code shared after confirmation)",
      price: 28,
      fee: 3,
      total: 31,
    });
    toast("Maya's demo request loaded");
    navigate(`/provider/requests/${b.id}`);
  };

  return (
    <Screen
      nav="provider"
      header={
        <header className="flex shrink-0 items-center gap-3 border-b border-line bg-surface px-5 pt-[max(12px,env(safe-area-inset-top))] pb-3">
          <Avatar style={ALEX.avatar} size={44} />
          <div className="min-w-0 flex-1">
            <p className="text-caption font-semibold tracking-wide text-primary uppercase">Provider demo</p>
            <h1 className="text-h4 font-extrabold">Hi, Alex</h1>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setRole("owner");
              navigate("/home");
            }}
          >
            Owner view
          </Button>
        </header>
      }
    >
      <div className="flex flex-col gap-6 px-5 pt-5 pb-10">
        <div className="grid grid-cols-2 gap-3">
          <Card className="p-4">
            <CalendarClock className="size-5 text-primary" aria-hidden />
            <p className="mt-2 text-caption text-muted">Available tonight</p>
            <p className="text-h5 font-bold">{formatRange(ALEX.availability.start, ALEX.availability.end)}</p>
          </Card>
          <Card className="p-4">
            <BadgeDollarSign className="size-5 text-primary" aria-hidden />
            <p className="mt-2 text-caption text-muted">Est. earnings (demo)</p>
            <p className="text-h5 font-bold">{money(earned, { cents: true })}</p>
          </Card>
        </div>

        <section aria-labelledby="sched">
          <SectionTitle id="sched">Tonight’s schedule</SectionTitle>
          <ol className="relative flex flex-col gap-0 rounded-card border border-line bg-surface p-4">
            {["18:00", "19:00", "20:00", "21:00"].map((h) => {
              const b = tonight.find((x) => x.start.slice(0, 2) === h.slice(0, 2));
              return (
                <li key={h} className="flex min-h-11 items-center gap-3 border-b border-line/70 last:border-0">
                  <span className="w-16 shrink-0 text-label text-muted">{formatTime(h)}</span>
                  {b ? (
                    <Link
                      to={`/provider/requests/${b.id}`}
                      className={cx(
                        "my-1 flex-1 rounded-field px-3 py-2 text-label font-semibold",
                        b.status === "confirmed" ? "bg-secondary text-primary-pressed" : "bg-warning-soft text-warning",
                      )}
                    >
                      {serviceById(b.service).short} · Maya ({formatTime(b.start)}) {b.status === "pending" && "— needs reply"}
                    </Link>
                  ) : (
                    <span className="text-label text-muted">Open</span>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="req">
          <SectionTitle id="req">New requests ({requests.length})</SectionTitle>
          {requests.length ? (
            <ul className="flex flex-col gap-3">
              {requests.map((b) => (
                <li key={b.id}>
                  <BookingCard b={b} to={`/provider/requests/${b.id}`} providerView />
                </li>
              ))}
            </ul>
          ) : (
            <Card className="shadow-none">
              <EmptyState
                icon={<Inbox className="size-7" aria-hidden />}
                title="No new requests"
                action={
                  <div className="flex flex-col gap-2">
                    <Button onClick={loadDemo}>Load Maya’s demo request</Button>
                    <Button variant="tertiary" onClick={() => { setRole("owner"); navigate("/home"); }}>
                      Or book as Maya
                    </Button>
                  </div>
                }
              >
                Requests from local pet owners appear here with pet details and instructions.
              </EmptyState>
            </Card>
          )}
        </section>

        {upcoming.length > 0 && (
          <section aria-labelledby="up">
            <SectionTitle id="up">Accepted</SectionTitle>
            <ul className="flex flex-col gap-3">
              {upcoming.map((b) => (
                <li key={b.id}>
                  <BookingCard b={b} to={`/provider/requests/${b.id}`} providerView />
                </li>
              ))}
            </ul>
          </section>
        )}
        {done.length > 0 && (
          <section aria-labelledby="done">
            <SectionTitle id="done">Completed &amp; closed</SectionTitle>
            <ul className="flex flex-col gap-3">
              {done.map((b) => (
                <li key={b.id}>
                  <BookingCard b={b} to={`/provider/requests/${b.id}`} providerView />
                </li>
              ))}
            </ul>
          </section>
        )}
        <DemoNote>This is a role-switch demo of the secondary persona (Alex Morgan). It shares the same local data as Maya’s owner view.</DemoNote>
      </div>
    </Screen>
  );
}

export function ProviderRequest() {
  useProviderRole();
  const { id } = useParams();
  const b = useBooking(id);
  const navigate = useNavigate();
  const { setStatus, sendMessage, toast, setRole } = useStore();
  const [declineOpen, setDeclineOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!b || b.providerId !== ALEX.id) return <NotFound />;
  const pets = ownerPets(b.petIds);
  const { commission, payout } = providerPayout(b.price);

  const accept = () => {
    setBusy(true);
    window.setTimeout(() => {
      setStatus(b.id, "confirmed");
      sendMessage("alex", "provider", acceptMessage(b));
      toast("Request accepted — Maya has been notified");
      setBusy(false);
    }, 600);
  };

  return (
    <Screen
      title={`Request ${b.id}`}
      back="/provider"
      footer={
        b.status === "pending" ? (
          <div className="flex gap-3">
            <Button variant="secondary" size="lg" onClick={() => setDeclineOpen(true)} disabled={busy}>
              Decline
            </Button>
            <Button size="lg" block onClick={accept} loading={busy}>
              Accept request
            </Button>
          </div>
        ) : b.status === "confirmed" ? (
          <ButtonLink to={`/provider/requests/${b.id}/update`} size="lg" block icon={<Camera className="size-5" aria-hidden />}>
            Send care update
          </ButtonLink>
        ) : (
          <Button
            size="lg"
            block
            variant="secondary"
            onClick={() => {
              setRole("owner");
              navigate(b.updates.length ? `/bookings/${b.id}/update` : `/bookings/${b.id}`);
            }}
          >
            See it as Maya
          </Button>
        )
      }
    >
      <div className="flex flex-col gap-5 px-5 pt-5 pb-8">
        <Card className="p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-h5 font-bold">Maya Chen</p>
            <StatusBadge status={b.status} providerView />
          </div>
          <p className="mt-1 text-body">
            {serviceById(b.service).name} · <span className="font-semibold">{bookingWhen(b)}</span>
          </p>
          <p className="mt-0.5 text-label text-muted">The Glebe · about 1.2 km from you</p>
        </Card>

        <section aria-labelledby="pets-h">
          <SectionTitle id="pets-h">Pets</SectionTitle>
          <ul className="flex flex-col gap-3">
            {pets.map((p) => (
              <li key={p.id}>
                <Card className="flex gap-3 p-4 shadow-none">
                  <PetAvatar kind={p.kind} size={48} />
                  <div>
                    <p className="text-h6 font-bold">
                      {p.name} <span className="font-normal text-muted">· {p.breed}, {p.age}</span>
                    </p>
                    <p className="mt-0.5 text-label">{p.notes}</p>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="ins-h" className="rounded-card border border-line bg-surface p-4">
          <h2 id="ins-h" className="flex items-center gap-2 text-h5 font-bold">
            <ClipboardList className="size-5 text-primary" aria-hidden /> Owner’s instructions
          </h2>
          <p className="mt-2 text-body whitespace-pre-line">{b.instructions}</p>
          <p className="mt-3 flex items-start gap-2 border-t border-line pt-3 text-label text-muted">
            <KeyRound className="mt-0.5 size-4 shrink-0" aria-hidden />
            {b.status === "pending" ? "Home access details are shared after you accept." : b.homeAccess}
          </p>
        </section>

        <section aria-labelledby="pay-h" className="rounded-card border border-line bg-surface p-4">
          <h2 id="pay-h" className="mb-3 text-h5 font-bold">
            Your estimated payout
          </h2>
          <dl className="flex flex-col gap-2 text-body">
            <div className="flex justify-between">
              <dt className="text-muted">Visit price</dt>
              <dd>{money(b.price, { cents: true })}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Platform commission (10%)</dt>
              <dd>−{money(commission, { cents: true })}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2 font-bold">
              <dt>You receive (CAD)</dt>
              <dd className="text-primary">{money(payout, { cents: true })}</dd>
            </div>
          </dl>
          <p className="mt-2 text-caption text-muted">
            Maya pays {money(b.total, { cents: true })} including a {money(b.fee, { cents: true })} service fee — that fee is not part of your earnings. Illustrative numbers.
          </p>
        </section>

        <ButtonLink to="/messages/alex" variant="tertiary" icon={<MessageCircle className="size-5" aria-hidden />} onClick={() => setRole("owner")}>
          Open the conversation (owner side)
        </ButtonLink>
      </div>

      <Modal
        open={declineOpen}
        onClose={() => setDeclineOpen(false)}
        sheet={false}
        title="Decline this request?"
        footer={
          <div className="flex flex-col gap-2">
            <Button
              variant="destructive"
              block
              onClick={() => {
                setStatus(b.id, "cancelled");
                sendMessage("alex", "provider", `Sorry Maya, I can't take ${b.id} after all. I hope you find someone great!`);
                setDeclineOpen(false);
                toast("Request declined");
              }}
            >
              Decline request
            </Button>
            <Button variant="tertiary" block onClick={() => setDeclineOpen(false)}>
              Keep it
            </Button>
          </div>
        }
      >
        <p className="text-body text-muted">Maya will be told you’re unavailable so she can book someone else quickly.</p>
      </Modal>
    </Screen>
  );
}

export function ProviderSendUpdate() {
  useProviderRole();
  const { id } = useParams();
  const b = useBooking(id);
  const navigate = useNavigate();
  const { completeWithUpdate, sendMessage, toast } = useStore();
  const [photo, setPhoto] = useState<CareUpdate["photo"]>("milo-coco");
  const [checklist, setChecklist] = useState(() => (b ? defaultChecklist(b) : []));
  const [note, setNote] = useState(() => (b ? defaultNote(b) : ""));
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  if (!b || b.providerId !== ALEX.id) return <NotFound />;
  if (b.status !== "confirmed")
    return (
      <Screen title="Send care update" back={`/provider/requests/${b.id}`}>
        <EmptyState icon={<CheckCircle2 className="size-7" aria-hidden />} title={b.status === "pending" ? "Accept the request first" : "Nothing to send"} action={<ButtonLink to={`/provider/requests/${b.id}`}>Back to request</ButtonLink>}>
          {b.status === "completed" ? "You already sent the update for this visit." : "Updates can be sent for accepted visits."}
        </EmptyState>
      </Screen>
    );
  const sentAt = simulatedUpdate(b).sentAt;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (note.trim().length < 5) {
      setError("Add a short note for Maya.");
      return;
    }
    setSending(true);
    window.setTimeout(() => {
      completeWithUpdate(b.id, { photo, checklist, note: note.trim() }, sentAt);
      sendMessage("alex", "provider", `All done for tonight — I've sent your photo update for ${b.id}. 🐾`);
      toast("Update sent to Maya");
      navigate(`/provider/requests/${b.id}`, { replace: true });
    }, 700);
  };

  return (
    <Screen
      title="Send care update"
      back={`/provider/requests/${b.id}`}
      footer={
        <Button type="submit" form="update-form" size="lg" block loading={sending}>
          Send update to Maya
        </Button>
      }
    >
      <form id="update-form" onSubmit={submit} noValidate className="flex flex-col gap-6 px-5 pt-5 pb-8">
        <fieldset>
          <legend className="mb-2 text-label font-medium">Photo</legend>
          <div className="grid grid-cols-2 gap-3">
            {(["milo-coco", "coco-walk"] as const).map((v) => (
              <label key={v} className={cx("cursor-pointer overflow-hidden rounded-card border-2", photo === v ? "border-primary" : "border-line")}>
                <input type="radio" name="photo" className="sr-only" checked={photo === v} onChange={() => setPhoto(v)} />
                <CarePhoto variant={v} />
                <span className="flex items-center gap-1.5 px-2 py-1.5 text-caption font-medium">
                  <PawPrint className="size-3.5" aria-hidden /> {v === "milo-coco" ? "Milo & Coco at home" : "Coco’s walk"}
                </span>
              </label>
            ))}
          </div>
          <p className="mt-1.5 text-caption text-muted">Sample illustrations stand in for camera photos in this prototype.</p>
        </fieldset>

        <fieldset>
          <legend className="mb-1 text-label font-medium">Visit checklist</legend>
          <div className="divide-y divide-line rounded-card border border-line bg-surface px-3.5">
            {checklist.map((c, i) => (
              <Checkbox
                key={c.label}
                label={c.label}
                checked={c.done}
                onChange={(e) => setChecklist((l) => l.map((x, j) => (j === i ? { ...x, done: e.target.checked } : x)))}
              />
            ))}
          </div>
        </fieldset>

        <Field label="Note for Maya" htmlFor="u-note" error={error}>
          <TextArea id="u-note" value={note} onChange={(e) => { setNote(e.target.value); setError(""); }} invalid={!!error} maxLength={400} />
        </Field>

        <DemoNote>The update will be timestamped {formatInstantTime(sentAt)} — just after the scheduled visit — and appear in Maya’s booking.</DemoNote>
      </form>
    </Screen>
  );
}
