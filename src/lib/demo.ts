// Scripted, clearly-simulated provider behaviour (no real communication, no AI).
import { OWNER, providerById } from "./mock-data";
import { formatTime, fromMinutes, toMinutes, torontoInstant } from "./time";
import type { Booking, CareUpdate, ChecklistItem } from "./types";

export function defaultChecklist(b: Booking): ChecklistItem[] {
  const pets = OWNER.pets.filter((p) => b.petIds.includes(p.id));
  const items: ChecklistItem[] = [];
  for (const p of pets) {
    if (p.kind === "cat") items.push({ label: `Fed ${p.name} dinner`, done: true });
    else items.push({ label: `Short walk for ${p.name}`, done: true });
  }
  items.push({ label: "Fresh water topped up", done: true });
  if (b.petIds.includes("milo")) items.push({ label: "Front door kept closed", done: true });
  items.push({ label: "Door locked on the way out", done: true });
  return items;
}

export function defaultNote(b: Booking): string {
  const names = OWNER.pets.filter((p) => b.petIds.includes(p.id)).map((p) => p.name);
  if (names.length === 2) return "Milo ate dinner and Coco finished a short walk. Both are doing well.";
  if (names[0] === "Milo") return "Milo ate all his dinner and had a little play with the wand toy. He's doing well.";
  return "Coco finished a short walk and had some water. She's doing well.";
}

export function simulatedUpdate(b: Booking): Omit<CareUpdate, "id" | "sentAt"> & { sentAt: string } {
  return {
    note: defaultNote(b),
    checklist: defaultChecklist(b),
    photo: b.petIds.length === 1 && b.petIds[0] === "coco" ? "coco-walk" : "milo-coco",
    // Coherent timestamp: 5 minutes after the scheduled visit ends.
    sentAt: torontoInstant(b.dateISO, fromMinutes(toMinutes(b.end) + 5)),
  };
}

export function acceptMessage(b: Booking): string {
  const p = providerById(b.providerId)!;
  return `Hi Maya, I've accepted ${b.id} — see you at ${formatTime(b.start)}! I've read your notes and will keep the front door closed. — ${p.firstName}`;
}

/** Keyword-based scripted reply, always labelled as simulated in the UI. */
export function scriptedReply(text: string, providerId: string): string {
  const p = providerById(providerId)!;
  const t = text.toLowerCase();
  if (/meet|greet/.test(t)) return `Happy to do a quick meet-and-greet first — I could stop by 15 minutes before the visit.`;
  if (/door|escape|dash|slip/.test(t)) return `Noted! I always close the door behind me before putting anything down.`;
  if (/price|cost|fee|\$/.test(t)) return `My drop-in is ${p.prices["drop-in"] ? `$${p.prices["drop-in"]}` : "listed on my profile"}; the app adds a small service fee you'll see before confirming.`;
  if (/key|lockbox|access|code/.test(t)) return `Thanks — please share the lockbox code here once the booking is confirmed.`;
  if (/thank/.test(t)) return `You're welcome! 🐾`;
  if (/tonight|today|available|free/.test(t)) return `Yes, I'm free this evening between ${formatTime(p.availability.start)} and ${formatTime(p.availability.end)}.`;
  return `Thanks for the message! I'll take a look and get back to you shortly.`;
}
