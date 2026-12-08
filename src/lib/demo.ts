// Scripted, clearly-simulated provider behaviour (no real communication, no AI).
// Every generated text has an English and a Chinese version so it shows in either language.
import { OWNER, providerById } from "./mock-data";
import { fromMinutes, toMinutes, torontoInstant } from "./time";
import type { Booking, CareUpdate, ChecklistItem } from "./types";

export interface Bi {
  en: string;
  zh: string;
}

/** "19:30" -> { en: "7:30 PM", zh: "19:30" } regardless of the current UI language. */
function clock(hhmm: string): Bi {
  const [h, m] = hhmm.split(":").map(Number);
  const mm = String(m).padStart(2, "0");
  return { en: `${h % 12 === 0 ? 12 : h % 12}:${mm} ${h >= 12 ? "PM" : "AM"}`, zh: `${h}:${mm}` };
}

export function defaultChecklist(b: Booking): ChecklistItem[] {
  const pets = OWNER.pets.filter((p) => b.petIds.includes(p.id));
  const items: ChecklistItem[] = [];
  for (const p of pets) {
    if (p.kind === "cat") items.push({ label: `Fed ${p.name} dinner`, labelZh: `${p.name} 已吃晚饭`, done: true });
    else items.push({ label: `Short walk for ${p.name}`, labelZh: `带 ${p.name} 短距离散步`, done: true });
  }
  items.push({ label: "Fresh water topped up", labelZh: "已换清水", done: true });
  if (b.petIds.includes("milo")) items.push({ label: "Front door kept closed", labelZh: "前门始终关好", done: true });
  items.push({ label: "Door locked on the way out", labelZh: "离开时已锁门", done: true });
  return items;
}

export function defaultNote(b: Booking): Bi {
  const names = OWNER.pets.filter((p) => b.petIds.includes(p.id)).map((p) => p.name);
  if (names.length === 2)
    return { en: "Milo ate dinner and Coco finished a short walk. Both are doing well.", zh: "Milo 吃完了晚饭，Coco 也散完步了。两只都很好。" };
  if (names[0] === "Milo")
    return { en: "Milo ate all his dinner and had a little play with the wand toy. He's doing well.", zh: "Milo 把晚饭吃光了，还玩了一会儿逗猫棒。它很好。" };
  return { en: "Coco finished a short walk and had some water. She's doing well.", zh: "Coco 散完步，喝了些水。它很好。" };
}

export function simulatedUpdate(b: Booking): Omit<CareUpdate, "id" | "sentAt"> & { sentAt: string } {
  const note = defaultNote(b);
  return {
    note: note.en,
    noteZh: note.zh,
    checklist: defaultChecklist(b),
    photo: b.petIds.length === 1 && b.petIds[0] === "coco" ? "coco-walk" : "milo-coco",
    // Coherent timestamp: 5 minutes after the scheduled visit ends.
    sentAt: torontoInstant(b.dateISO, fromMinutes(toMinutes(b.end) + 5)),
  };
}

export function acceptMessage(b: Booking): Bi {
  const p = providerById(b.providerId)!;
  const t = clock(b.start);
  return {
    en: `Hi Maya, I've accepted ${b.id} — see you at ${t.en}! I've read your notes and will keep the front door closed. — ${p.firstName}`,
    zh: `Maya 你好，我已接受预约 ${b.id}，${t.zh} 见！你的说明我都看过了，会一直关好前门。—— ${p.firstName}`,
  };
}

export function doneMessage(b: Booking): Bi {
  return {
    en: `All done for tonight — I've sent your photo update for ${b.id}. 🐾`,
    zh: `今晚的照护完成了——${b.id} 的照片动态已经发给你了。🐾`,
  };
}

/** Keyword-based scripted reply (English or Chinese input), always labelled as simulated in the UI. */
export function scriptedReply(text: string, providerId: string): Bi {
  const p = providerById(providerId)!;
  const t = text.toLowerCase();
  if (/meet|greet|见面/.test(t))
    return { en: "Happy to do a quick meet-and-greet first — I could stop by 15 minutes before the visit.", zh: "可以先见个面——我可以在上门前 15 分钟过来。" };
  if (/door|escape|dash|slip|run|门|跑|溜/.test(t))
    return { en: "Noted! I always close the door behind me before putting anything down.", zh: "明白！我进门后会先把门关好，再放下东西。" };
  if (/price|cost|fee|\$|价格|多少钱|费用/.test(t)) {
    const price = p.prices["drop-in"];
    return {
      en: `My drop-in is ${price ? `$${price}` : "listed on my profile"}; the app adds a small service fee you'll see before confirming.`,
      zh: `我的上门探访是 ${price ? `$${price}` : "资料页上的价格"}；App 会另加一点服务费，确认前你能看到。`,
    };
  }
  if (/key|lockbox|access|code|钥匙|密码/.test(t))
    return { en: "Thanks — please share the lockbox code here once the booking is confirmed.", zh: "谢谢——预约确认后，请在这里告诉我密码盒的密码。" };
  if (/thank|谢/.test(t)) return { en: "You're welcome! 🐾", zh: "不客气！🐾" };
  if (/tonight|today|available|free|今晚|今天|有空/.test(t)) {
    const s = clock(p.availability.start);
    const e = clock(p.availability.end);
    return { en: `Yes, I'm free this evening between ${s.en} and ${e.en}.`, zh: `可以，我今晚 ${s.zh} 到 ${e.zh} 有空。` };
  }
  return { en: "Thanks for the message! I'll take a look and get back to you shortly.", zh: "谢谢你的消息！我看一下，马上回复你。" };
}
