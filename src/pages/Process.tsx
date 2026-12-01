import type { ReactNode } from "react";
import { Link } from "react-router";
import { ArrowRight, FlaskConical } from "lucide-react";
import { DocPage } from "../components/layout";
import { BeforeAfter, ConfirmationLink, IADiagram, QuickLinks, Wireframes } from "./process-parts";
import { Avatar } from "../components/art";
import { providerById } from "../lib/mock-data";
import { cx } from "../components/ui";

const INTERVIEWS = [
  {
    who: "Emily, 24 · student",
    context: "British Shorthair cat; weekend trip; roommate helped",
    needs: "Reliable, cat-experienced sitter; reasonable price; avoid escape or missed feeding; reviews; pre-chat; photo updates",
  },
  {
    who: "Jason, 29 · full-time worker",
    context: "Golden retriever; overtime; a friend walks the dog",
    needs: "Flexible same-day availability; large-dog experience; safety; real reviews; ID verification; meet first",
  },
  {
    who: "Sarah, 32 · office worker",
    context: "Cat and small dog; week-long trip; hands over home key",
    needs: "Trust; communication; home & pet safety; clear instructions; photo updates; price/time comparison is hard; slow replies",
  },
];

const QUOTES = [
  ["Emily", "Reliability matters most. It’s even better if they have experience with cats."],
  ["Jason", "I’d feel safer if there were identity verification, and I’d prefer to meet the person first."],
  ["Sarah", "Trust and communication matter most because I have to give the person a key to my home."],
  ["Sarah", "I want photos or a short update after each visit."],
];

const DECISIONS: { evidence: string; decision: string; where: { label: string; to: string }; tradeoff: string }[] = [
  {
    evidence: "All 3 participants emphasised trust/safety; Jason asked for ID verification; all wanted reviews/experience.",
    decision: "Results and profiles lead with verification badge, rating + review count and years of experience — price is shown but not the headline. “Recommended” sort ranks verified, well-reviewed sitters first.",
    where: { label: "Results", to: "/search" },
    tradeoff: "Cheaper unverified sitters rank lower; owners can still sort by price.",
  },
  {
    evidence: "Jason wanted to meet first; Emily wanted pre-chat; Sarah disliked slow replies.",
    decision: "Message CTA sits beside Book on every profile; response time is shown. No forced instant matching.",
    where: { label: "Sitter profile", to: "/sitters/alex" },
    tradeoff: "An extra conversation adds time to a same-day task, but supports trust before handing over a key.",
  },
  {
    evidence: "Sarah found price/time comparison difficult; Jack’s Assignment 5 feedback asked for clearer totals and fees.",
    decision: "Per-visit price on each card; full breakdown (visit + service fee = total, CAD) before the request, pinned total in the sticky footer.",
    where: { label: "Booking details", to: "/booking/new?sitter=alex&service=drop-in&day=0" },
    tradeoff: "Showing the fee up front may feel less ‘cheap’ than a teaser price, but avoids surprise.",
  },
  {
    evidence: "Sarah: clear instructions and home safety; Alex persona: incomplete pet info is a frustration.",
    decision: "Care instructions are prefilled from pet profiles, editable, required (≥10 chars) and shown to the sitter before they accept. Home-access details are released only after acceptance.",
    where: { label: "Provider request", to: "/provider" },
    tradeoff: "One more required field in the booking form.",
  },
  {
    evidence: "Emily and Sarah both asked for photo updates.",
    decision: "Every booking includes an automatic photo + checklist + note after the visit; this is stated on the profile, in the price box and on the update screen.",
    where: { label: "Care update", to: "/bookings/PN-1987/update" },
    tradeoff: "Sitters must spend a minute after each visit; the provider flow prefills the checklist to keep it quick.",
  },
  {
    evidence: "Jason and the Maya scenario need same-day evening care.",
    decision: "Home has one primary action, ‘Find a sitter’, which opens a guided search asking one question per screen (service → when → which pets) with a progress bar. A ‘Need care tonight?’ shortcut skips straight to tonight’s sitters using Maya’s defaults. Once a booking exists, Home shows it with the next step.",
    where: { label: "Home", to: "/home" },
    tradeoff: "Three screens instead of one form adds taps, but each decision is simpler; the tonight shortcut keeps the urgent path to one tap.",
  },
  {
    evidence: "Booking state must stay coherent for both roles (Alex persona: cancellations / no-shows).",
    decision: "Bookings move pending → confirmed → completed (or cancelled). The owner sees ‘Awaiting sitter’ until Alex accepts — either in the provider view or with a labelled demo control.",
    where: { label: "Bookings", to: "/bookings" },
    tradeoff: "A request/accept step is slower than instant booking but sets honest expectations.",
  },
];

const FEEDBACK = [
  {
    who: "Rachel",
    check: "Booking button on the sitter profile should be easier to find.",
    proposed: "Make the Book action prominent and always visible on the profile.",
    refinement: "Book is a full-width sticky footer button (with price) that never scrolls away; Message sits beside it.",
  },
  {
    who: "Jack",
    check: "Total price and fees need to be clear before confirming.",
    proposed: "Show an itemised price and the final total before the booking request.",
    refinement: "Itemised breakdown (visit + service fee = total CAD) plus the total pinned beside the Request button; the sitter sees their payout separately.",
  },
  {
    who: "Elv",
    check: "It wasn’t clear that photo updates are sent automatically after a visit.",
    proposed: "State that photo updates are included wherever the owner decides to book.",
    refinement: "“Photo update included” appears on the profile, booking form and booking progress tracker, and the update screen explains when updates are sent.",
  },
];

export default function Process() {
  const alex = providerById("alex")!;
  return (
    <DocPage
      title="Research, decisions & test log"
      intro={
        <>
          How the PawNeighbor prototype traces back to earlier MAD9034 coursework (interviews, personas, scenario, Assignment 5 paper prototype). Sources: the
          student’s project notes summarised in <code className="rounded bg-surface px-1">PROJECT_SPEC.md</code>. Interviews were small and qualitative (n = 3) — they
          show needs to design for, not market-wide statistics.
        </>
      }
    >
      <QuickLinks />

      <Section id="research" title="1. Interview findings (n = 3)">
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[640px] text-left text-label">
            <thead className="bg-bg text-muted">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Participant</th>
                <th className="px-4 py-2.5 font-semibold">Context</th>
                <th className="px-4 py-2.5 font-semibold">Needs / pain points</th>
              </tr>
            </thead>
            <tbody>
              {INTERVIEWS.map((r) => (
                <tr key={r.who} className="border-t border-line align-top">
                  <td className="px-4 py-3 font-semibold">{r.who}</td>
                  <td className="px-4 py-3">{r.context}</td>
                  <td className="px-4 py-3">{r.needs}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {QUOTES.map(([who, q]) => (
            <blockquote key={q} className="rounded-card border-l-4 border-primary bg-surface p-4 text-body">
              “{q}” <footer className="mt-1 text-label text-muted">— {who}, interview</footer>
            </blockquote>
          ))}
        </div>
        <p className="mt-4 text-body">
          <strong>Themes:</strong> trust, reliability and safety (all three); evidence such as experience, reviews and verification (all three); availability;
          communication; clear instructions; photo updates.
        </p>
      </Section>

      <Section id="personas" title="2. Personas">
        <div className="grid gap-4 md:grid-cols-2">
          <PersonaCard
            badge="Primary"
            name="Maya Chen, 30"
            avatar={<span className="flex size-14 items-center justify-center rounded-full bg-secondary font-heading text-h4 font-extrabold text-primary-pressed">MC</span>}
            role="Office professional (hybrid), Ottawa · cat Milo + small dog Coco"
            quote="I need someone I can trust with my pets and my home, especially when plans change at the last minute."
            goals={["Quickly find a trustworthy nearby caregiver", "Compare availability, reviews and experience", "Receive photo/status updates"]}
            frustrations={["Hard to assess trust", "Last-minute availability", "Time spent comparing prices and messaging"]}
          />
          <PersonaCard
            badge="Secondary"
            name="Alex Morgan, 31"
            avatar={<Avatar style={alex.avatar} size={56} />}
            role="Freelance pet care provider, 3–5 yrs, evenings & weekends, Ottawa"
            quote="I want steady local clients, but clear pet instructions and reliable bookings matter just as much as pay."
            goals={["Build reputation and repeat clients", "Predictable schedule, less travel", "Complete care instructions before accepting"]}
            frustrations={["Cancellations and no-shows", "Incomplete pet information", "Too much back-and-forth"]}
          />
        </div>
        <p className="mt-3 text-caption text-muted">Persona quotes are synthesised from research, not verbatim participant quotes.</p>
      </Section>

      <Section id="scenario" title="3. Scenario & usability task">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-caption font-semibold tracking-wide text-primary uppercase">Primary scenario (Assignment 4)</p>
            <p className="mt-2 text-body">
              Maya learns at work that she has to stay late tonight and her friend is unavailable. Between meetings she searches for trustworthy nearby care for
              Milo and Coco this evening, reviews profiles, experience and reviews, checks availability and price, contacts a sitter, books, shares care
              instructions and receives a photo/status update. Limited time and home-access safety matter.
            </p>
          </div>
          <div className="rounded-card border border-line bg-surface p-5">
            <p className="text-caption font-semibold tracking-wide text-primary uppercase">Participant task (don’t say where to click)</p>
            <p className="mt-2 text-h5 font-semibold">
              “You unexpectedly need to work late tonight. Find and book a trustworthy nearby pet sitter who is available this evening. Make sure the sitter knows how
              to care for your pets, then check the care update.”
            </p>
          </div>
          <div className="rounded-card border border-dashed border-line-strong/60 bg-bg p-5 md:col-span-2">
            <p className="flex items-center gap-2 text-caption font-semibold tracking-wide text-warning uppercase">
              <FlaskConical className="size-4" aria-hidden /> Proposed extension — not previously researched
            </p>
            <p className="mt-2 text-body">
              Secondary scenario derived from Alex’s persona: Alex receives a local same-day request, checks the schedule and pet instructions, accepts, and sends a care
              update after the visit. Implemented as a role-switch demo (Profile → Switch to provider demo).
            </p>
          </div>
        </div>
      </Section>

      <Section id="wireframes" title="4. Assignment 5 low-fidelity prototype">
        <Wireframes />
      </Section>

      <Section id="ia" title="5. Information architecture">
        <IADiagram />
        <h3 className="mt-10 mb-3 text-h4 font-extrabold">Main task flow</h3>
        <ol className="flex flex-wrap items-center gap-2 text-label">
          {(
            [
              ["Splash", "/"],
              ["Home", "/home"],
              ["Guided search (3 steps)", "/find"],
              ["Results + filters", "/search"],
              ["Sitter profile", "/sitters/alex"],
              ["Booking details", "/booking/new?sitter=alex&service=drop-in&day=0"],
              ["Confirmation", null],
              ["Booking detail", "/bookings/PN-1987"],
              ["Care update", "/bookings/PN-1987/update"],
            ] as const
          ).map(([label, to], i, arr) => {
            const cls = cx(
              "rounded-full border px-3 py-1.5 font-semibold hover:border-primary",
              i >= 3 && i <= 7 ? "border-primary bg-secondary text-primary-pressed" : "border-line bg-surface",
            );
            return (
              <li key={label} className="flex items-center gap-2">
                {to ? (
                  <Link to={to} className={cls}>
                    {label}
                  </Link>
                ) : (
                  <ConfirmationLink className={cls}>{label}</ConfirmationLink>
                )}
                {i < arr.length - 1 && <ArrowRight className="size-4 text-muted" aria-hidden />}
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-label text-muted">
          Highlighted = main feature flow (5 screens). Branches: pre-booking chat from the profile; post-booking Messages; provider mini-flow (Dashboard → Request →
          Accept → Send update). “Confirmation” opens the confirmation for your open request, or creates a sample request with Alex. “Booking detail” and “Care update”
          open the seeded completed booking PN-1987.
        </p>
      </Section>

      <Section id="decisions" title="6. Research → design decisions">
        <div className="flex flex-col gap-3">
          {DECISIONS.map((d) => (
            <div key={d.decision} className="grid gap-3 rounded-card border border-line bg-surface p-4 md:grid-cols-[1fr_1.4fr_1fr]">
              <div>
                <p className="text-caption font-semibold text-muted uppercase">Evidence</p>
                <p className="mt-1 text-label">{d.evidence}</p>
              </div>
              <div>
                <p className="text-caption font-semibold text-muted uppercase">Decision</p>
                <p className="mt-1 text-label">{d.decision}</p>
                <Link to={d.where.to} className="mt-1 inline-block text-label font-semibold text-primary hover:underline">
                  See it: {d.where.label} →
                </Link>
              </div>
              <div>
                <p className="text-caption font-semibold text-muted uppercase">Trade-off</p>
                <p className="mt-1 text-label">{d.tradeoff}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section id="feedback" title="7. Assignment 5 feedback → before & after">
        <p className="mb-4 max-w-3xl text-body text-muted">
          Feedback from classmates who reviewed the Assignment 5 paper prototype, and how this high-fidelity version responds. Feedback is summarised in our own words (no
          verbatim quotes).
        </p>
        <div className="grid gap-3 md:grid-cols-3">
          {FEEDBACK.map((h) => (
            <div key={h.who} className="flex flex-col rounded-card border border-line bg-surface p-4">
              <p className="text-h6 font-bold">{h.who}</p>
              <p className="mt-1 text-caption font-semibold text-muted uppercase">Feedback</p>
              <p className="mt-1 text-label">{h.check}</p>
              <p className="mt-3 text-caption font-semibold text-muted uppercase">Change in Assignment 6</p>
              <p className="mt-1 text-label">{h.refinement}</p>
            </div>
          ))}
        </div>

        <div id="before-after" className="mt-8 flex scroll-mt-20 flex-col gap-6">
          <BeforeAfter
            n={1}
            title="Booking button discoverability"
            who="Rachel"
            feedback={FEEDBACK[0].check}
            before="process/a5/a5-3-profile.jpg"
            beforeAlt="Assignment 5 sketch of the sitter profile: Book button at the bottom of the content"
            beforeNote="Book sat at the end of the profile content, below the bio, so it could scroll out of view."
            after="process/after/booking-button.png"
            afterAlt="Assignment 6 sitter profile with a sticky footer containing Message and Book · $28 buttons"
            changes={[
              "Sticky footer: “Book · $28” is always visible while scrolling the profile.",
              "Full-width primary button with the price inside, plus Message beside it for pre-booking questions.",
              "Service choice on the profile carries straight into the booking form.",
            ]}
            tryIt={{ label: "Open Alex’s profile", to: "/sitters/alex" }}
          />
          <BeforeAfter
            n={2}
            title="Price breakdown and total cost"
            who="Jack"
            feedback={FEEDBACK[1].check}
            before="process/a5/a5-4-booking.jpg"
            beforeAlt="Assignment 5 sketch of booking details: a price summary line and Total $31.00"
            beforeNote="A single “Price summary” line and the total — it wasn’t clear what made up $31."
            after="process/after/price-breakdown.png"
            afterAlt="Assignment 6 booking form showing visit price $28.00, service fee $3.00 and total $31.00 CAD, with the total pinned beside Request booking"
            changes={[
              "Itemised: visit price $28.00 + PawNeighbor service fee $3.00 = total $31.00 CAD.",
              "Total stays pinned next to “Request booking” in the footer.",
              "States when you’re charged and the cancellation window; sitter sees their payout separately.",
            ]}
            tryIt={{ label: "Open the booking form", to: "/booking/new?sitter=alex&service=drop-in&day=0" }}
          />
          <BeforeAfter
            n={3}
            title="Photo update visibility"
            who="Elv"
            feedback={FEEDBACK[2].check}
            before="process/a5/a5-6-update.jpg"
            beforeAlt="Assignment 5 sketch of the care update screen: a photo placeholder and the sitter’s name"
            beforeNote="The photo update appeared only on its own screen at the end of the flow; earlier screens didn’t mention it."
            after="process/after/photo-update.png"
            afterAlt="Assignment 6 care update with an illustrated photo of Milo and Coco, the sitter’s note and a visit checklist"
            changes={[
              "“Photo update included” on the profile, the booking form and the Home guide.",
              "Booking progress tracker ends with a “Photo update” step.",
              "Update shows photo, timestamp, note and checklist, and explains it is sent after every visit.",
            ]}
            tryIt={{ label: "Open a care update", to: "/bookings/PN-1987/update" }}
          />
        </div>
      </Section>

      <Section id="test-log" title="8. Classmate test log">
        <p className="mb-4 max-w-3xl text-body text-muted">
          Assignment 5 review of the paper prototype. Cells marked “Not recorded” were not captured in the Assignment 5 notes. Add a new row for each Assignment 6 session,
          including retests of these changes on the high-fidelity prototype.
        </p>
        <div className="overflow-x-auto rounded-card border border-line bg-surface">
          <table className="w-full min-w-[1080px] text-left text-label">
            <thead className="bg-bg text-muted">
              <tr>
                {["Participant", "Prototype & task", "Completed?", "Assistance", "Observed friction", "Quote", "Proposed change", "Implemented change (A6)", "Retest outcome"].map((h) => (
                  <th key={h} scope="col" className="px-3 py-2.5 align-bottom font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FEEDBACK.map((f) => (
                <tr key={f.who} className="border-t border-line align-top">
                  <th scope="row" className="px-3 py-3 font-bold">
                    {f.who}
                  </th>
                  <td className="px-3 py-3">Assignment 5 paper prototype review</td>
                  <td className="px-3 py-3 text-muted">Not recorded</td>
                  <td className="px-3 py-3 text-muted">Not recorded</td>
                  <td className="px-3 py-3">{f.check}</td>
                  <td className="px-3 py-3 text-muted">Not recorded</td>
                  <td className="px-3 py-3">{f.proposed}</td>
                  <td className="px-3 py-3">{f.refinement}</td>
                  <td className="px-3 py-3 text-muted">Not yet retested</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-caption text-muted">Feedback summarised from Assignment 5; names used as given in the course project.</p>
      </Section>

      <Section id="limits" title="9. Mock data & limitations">
        <ul className="list-disc space-y-1.5 pl-5 text-body">
          <li>All sitters, reviews, ratings, prices (CAD, illustrative), verification badges and messages are fictional. Portraits and pet photos are original illustrations.</li>
          <li>No backend, accounts, payments, real notifications or maps. Bookings and messages live in this browser’s localStorage (reset from Profile).</li>
          <li>Sitter replies are scripted and labelled “simulated”; acceptance and visit completion use labelled demo controls or the provider role switch.</li>
          <li>The scenario always happens “today” with a demo clock starting at 4:20 PM Ottawa time, so the tonight task works whenever the prototype is opened.</li>
          <li>“PawNeighbor” is a working name and has not been trademark-cleared.</li>
        </ul>
      </Section>
    </DocPage>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mt-12 scroll-mt-20">
      <h2 id={`${id}-h`} className="mb-4 text-h2 font-extrabold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function PersonaCard({
  badge,
  name,
  avatar,
  role,
  quote,
  goals,
  frustrations,
}: {
  badge: string;
  name: string;
  avatar: ReactNode;
  role: string;
  quote: string;
  goals: string[];
  frustrations: string[];
}) {
  return (
    <article className="rounded-card border border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        {avatar}
        <div>
          <p className="text-caption font-semibold tracking-wide text-primary uppercase">{badge} persona</p>
          <h3 className="text-h4 font-bold">{name}</h3>
          <p className="text-label text-muted">{role}</p>
        </div>
      </div>
      <p className="mt-3 text-body italic">“{quote}”</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <p className="text-h6 font-bold">Goals</p>
          <ul className="mt-1 list-disc pl-5 text-label">
            {goals.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-h6 font-bold">Frustrations</p>
          <ul className="mt-1 list-disc pl-5 text-label">
            {frustrations.map((g) => (
              <li key={g}>{g}</li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
