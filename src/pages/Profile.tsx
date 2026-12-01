import { useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowLeftRight, Bell, BookOpen, ChevronRight, CreditCard, MapPin, Palette, RotateCcw, ShieldCheck } from "lucide-react";
import { Screen } from "../components/layout";
import { PetAvatar } from "../components/art";
import { Button, Card, Modal, SectionTitle, Toggle } from "../components/ui";
import { OWNER } from "../lib/mock-data";
import { useStore } from "../lib/store";

export default function Profile() {
  const { setRole, reset, toast } = useStore();
  const navigate = useNavigate();
  const [notify, setNotify] = useState(true);
  const [resetOpen, setResetOpen] = useState(false);

  return (
    <Screen title="Profile" nav="owner">
      <div className="flex flex-col gap-6 px-5 pt-5 pb-10">
        <div className="flex items-center gap-4">
          <span className="flex size-16 items-center justify-center rounded-full bg-secondary font-heading text-h3 font-extrabold text-primary-pressed" aria-hidden>
            MC
          </span>
          <div>
            <h2 className="text-h3 font-extrabold">{OWNER.name}</h2>
            <p className="flex items-center gap-1 text-label text-muted">
              <MapPin className="size-4" aria-hidden /> {OWNER.city} · demo account
            </p>
          </div>
        </div>

        <section aria-labelledby="my-pets">
          <SectionTitle id="my-pets">My pets</SectionTitle>
          <ul className="flex flex-col gap-3">
            {OWNER.pets.map((p) => (
              <li key={p.id}>
                <Card className="flex gap-3 p-4">
                  <PetAvatar kind={p.kind} size={56} />
                  <div className="min-w-0">
                    <p className="text-h5 font-bold">
                      {p.name} <span className="text-label font-normal text-muted">· {p.kind === "cat" ? "Cat" : "Small dog"}, {p.age}</span>
                    </p>
                    <p className="text-label text-muted">{p.breed}</p>
                    <p className="mt-1.5 text-label">{p.notes}</p>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="settings">
          <SectionTitle id="settings">Settings</SectionTitle>
          <Card className="px-4 py-1">
            <Toggle
              checked={notify}
              onChange={(v) => {
                setNotify(v);
                toast(v ? "Care update alerts on" : "Care update alerts off");
              }}
              label="Care update alerts"
              description="Notify me when a sitter sends a photo update (demo setting)."
            />
            <div className="flex min-h-12 items-center gap-3 border-t border-line text-body text-muted">
              <CreditCard className="size-5" aria-hidden /> Payment methods
              <span className="ml-auto text-caption">Out of scope for prototype</span>
            </div>
            <div className="flex min-h-12 items-center gap-3 border-t border-line text-body text-muted">
              <Bell className="size-5" aria-hidden /> Push notifications
              <span className="ml-auto text-caption">Out of scope for prototype</span>
            </div>
          </Card>
        </section>

        <section aria-labelledby="demo">
          <SectionTitle id="demo">Prototype</SectionTitle>
          <Card className="divide-y divide-line">
            <button
              type="button"
              onClick={() => {
                setRole("provider");
                navigate("/provider");
              }}
              className="flex min-h-14 w-full items-center gap-3 px-4 text-left hover:bg-bg"
            >
              <ArrowLeftRight className="size-5 text-primary" aria-hidden />
              <span className="flex-1">
                <span className="block text-body font-semibold">Switch to provider demo</span>
                <span className="block text-caption text-muted">See the app as Alex Morgan, a local sitter</span>
              </span>
              <ChevronRight className="size-5 text-muted" aria-hidden />
            </button>
            <RowLink to="/design-system" icon={<Palette className="size-5 text-primary" aria-hidden />} title="Design system" sub="Colours, type, components, accessibility" />
            <RowLink to="/process" icon={<BookOpen className="size-5 text-primary" aria-hidden />} title="Research & decisions" sub="Personas, scenario, trade-offs, test log" />
            <button type="button" onClick={() => setResetOpen(true)} className="flex min-h-14 w-full items-center gap-3 px-4 text-left hover:bg-bg">
              <RotateCcw className="size-5 text-error" aria-hidden />
              <span className="flex-1">
                <span className="block text-body font-semibold">Reset demo data</span>
                <span className="block text-caption text-muted">Clears bookings and messages you created</span>
              </span>
            </button>
          </Card>
        </section>

        <p className="flex items-start gap-2 text-caption text-muted">
          <ShieldCheck className="size-4 shrink-0 text-primary" aria-hidden />
          No real accounts, payments or personal data. Everything is stored only in this browser (localStorage).
        </p>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        sheet={false}
        title="Reset demo data?"
        footer={
          <div className="flex flex-col gap-2">
            <Button
              variant="destructive"
              block
              onClick={() => {
                reset();
                setResetOpen(false);
                toast("Demo data reset");
                navigate("/home");
              }}
            >
              Reset
            </Button>
            <Button variant="tertiary" block onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
          </div>
        }
      >
        <p className="text-body text-muted">New bookings, messages and updates will be removed and the original demo scenario restored.</p>
      </Modal>
    </Screen>
  );
}

function RowLink({ to, icon, title, sub }: { to: string; icon: ReactNode; title: string; sub: string }) {
  return (
    <Link to={to} className="flex min-h-14 items-center gap-3 px-4 hover:bg-bg">
      {icon}
      <span className="flex-1">
        <span className="block text-body font-semibold">{title}</span>
        <span className="block text-caption text-muted">{sub}</span>
      </span>
      <ChevronRight className="size-5 text-muted" aria-hidden />
    </Link>
  );
}
