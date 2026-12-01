import { useEffect } from "react";
import { Navigate, useSearchParams } from "react-router";
import { CalendarCheck, Check, MessageCircle } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar } from "../components/art";
import { bookingWhen } from "../components/cards";
import { ButtonLink, Card, StatusBadge } from "../components/ui";
import { providerById, serviceById } from "../lib/mock-data";
import { ownerPets, useBooking } from "../lib/store";
import { money } from "../lib/pricing";

export default function BookingConfirmation() {
  const [params] = useSearchParams();
  const b = useBooking(params.get("id") ?? undefined);
  useEffect(() => {
    document.title = "Request sent · PawNeighbor";
  }, []);
  if (!b) return <Navigate to="/bookings" replace />;
  const p = providerById(b.providerId)!;

  return (
    <Screen
      title="Request sent"
      back="/home"
      footer={
        <div className="flex flex-col gap-2">
          <ButtonLink to={`/bookings/${b.id}`} replace size="lg" block icon={<CalendarCheck className="size-5" aria-hidden />}>
            View booking
          </ButtonLink>
          <ButtonLink to={`/messages/${p.id}`} variant="secondary" size="lg" block icon={<MessageCircle className="size-5" aria-hidden />}>
            Message {p.firstName}
          </ButtonLink>
        </div>
      }
    >
      <div className="flex flex-col items-center px-5 pt-8 pb-8 text-center">
        <div className="flex size-20 animate-pop items-center justify-center rounded-full bg-success-soft">
          <span className="flex size-14 items-center justify-center rounded-full bg-success text-white">
            <Check className="size-8" strokeWidth={3} aria-hidden />
          </span>
        </div>
        <h2 className="mt-5 text-h1 font-extrabold">Booking requested!</h2>
        <p className="mt-2 max-w-xs text-body text-muted">
          {p.firstName} has your care instructions. {p.responseTime.replace("Usually", "They usually")} — you'll get a message when the booking is accepted.
        </p>

        <Card className="mt-6 w-full p-4 text-left">
          <div className="flex items-center gap-3 border-b border-line pb-3">
            <Avatar style={p.avatar} size={48} />
            <div className="min-w-0 flex-1">
              <p className="text-h5 font-bold">{p.name}</p>
              <p className="text-label text-muted">{serviceById(b.service).name}</p>
            </div>
            <StatusBadge status={b.status} />
          </div>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-body">
            <dt className="text-muted">When</dt>
            <dd className="text-right font-medium">{bookingWhen(b)}</dd>
            <dt className="text-muted">Pets</dt>
            <dd className="text-right font-medium">{ownerPets(b.petIds).map((x) => x.name).join(" & ")}</dd>
            <dt className="text-muted">Total (CAD)</dt>
            <dd className="text-right font-bold">{money(b.total, { cents: true })}</dd>
            <dt className="text-muted">Booking ID</dt>
            <dd className="text-right font-mono font-semibold">{b.id}</dd>
          </dl>
        </Card>
        <p className="mt-4 text-caption text-muted">Simulated request — no payment taken, no real sitter contacted.</p>
      </div>
    </Screen>
  );
}
