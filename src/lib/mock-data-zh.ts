// Simplified Chinese text for the synthetic demo data in mock-data.ts.
// Use the l* helpers below in components: they return the right language automatically.
import { getLang } from "./i18n";
import type { Pet, PetKind, Provider, Review, Service, ServiceId } from "./types";

const zh = () => getLang() === "zh";

const SERVICE_ZH: Record<ServiceId, { name: string; short: string; description: string }> = {
  "drop-in": { name: "上门探访", short: "上门", description: "30 分钟上门：喂食、清理猫砂、换水，并简单查看宠物状况。" },
  "dog-walk": { name: "遛狗", short: "遛狗", description: "30 分钟社区遛狗，上门接送。" },
  "pet-sitting": { name: "居家陪伴", short: "陪伴", description: "3 小时居家陪伴——适合需要晚归的夜晚。" },
};

const PET_ZH: Record<string, { breed: string; age: string; notes: string }> = {
  milo: { breed: "英国短毛猫", age: "4 岁", notes: "只养在室内——会趁机从前门溜出去。干粮，晚上 7 点喂半杯。" },
  coco: { breed: "西施混血犬", age: "6 岁", notes: "性格友好，拉绳时会稍微往前拽。散步 10 分钟就够了。" },
};

export const PET_KIND_ZH: Record<PetKind, string> = { cat: "猫", "small-dog": "小型犬", "large-dog": "大型犬" };

const PROVIDER_ZH: Record<string, { verificationNote: string; responseTime: string; bio: string; highlights: string[]; reviews: Record<string, { pets: string; when: string; text: string }> }> = {
  alex: {
    verificationNote: "已核验政府证件与自拍比对（演示）。已有背景调查记录（演示）。",
    responseTime: "通常 10 分钟内回复",
    bio: "你好！我是 Alex，在 Glebe 和 Centretown 一带照顾猫狗已有三年。我晚上和周末有空，会按你的习惯照顾宠物，每次上门后都会发照片动态，让你放心。",
    highlights: ["懂猫：防止猫咪冲出门", "擅长照顾多宠家庭", "受过宠物急救培训（演示说明）"],
    reviews: {
      r1: { pets: "2 只猫", when: "2 周前", text: "Alex 完全按照我对胆小猫咪的说明来照顾，每次都发照片。把钥匙交给他我很放心。" },
      r2: { pets: "金毛寻回犬", when: "1 个月前", text: "那天我被困在公司，当天就约上了。准时到达，Biscuit 回家时又开心又累。" },
      r3: { pets: "猫 + 小型犬", when: "2 个月前", text: "两只宠物都照顾得很好，回复也快。有一次晚到 10 分钟左右，但提前发了消息。" },
    },
  },
  jordan: {
    verificationNote: "已核验政府证件（演示）。",
    responseTime: "通常 30 分钟内回复",
    bio: "曾任兽医诊所助理，有五年上门照护经验。对胆小的猫和老年宠物很有耐心，也可以喂药。",
    highlights: ["可以喂口服药", "有照顾老年宠物的经验", "曾任兽医诊所助理（演示说明）"],
    reviews: {
      r1: { pets: "老年猫", when: "3 周前", text: "Jordan 给我的猫喂药一点都不费劲。非常专业，记录也很详细。" },
      r2: { pets: "小型犬", when: "2 个月前", text: "可靠又温柔。价格稍高，但很安心，值得。" },
    },
  },
  sam: {
    verificationNote: "尚未完成身份核验。",
    responseTime: "通常 1 小时内回复",
    bio: "大学生，从小就喜欢动物。晚上时间灵活，遛狗精力充沛，对猫也很温柔。",
    highlights: ["价格实惠", "高强度遛狗", "晚上和周末有空"],
    reviews: {
      r1: { pets: "大型犬", when: "1 个月前", text: "Sam 居然把我家哈士奇遛累了——头一回！人很友好，预约也方便。" },
      r2: { pets: "猫", when: "2 个月前", text: "上门服务不错，价格合理。只是照片动态晚上发得有点晚。" },
    },
  },
  priya: {
    verificationNote: "已核验政府证件（演示）。",
    responseTime: "通常 15 分钟内回复",
    bio: "猫咪专家。清理猫砂、按时喂食、陪玩，对胆小的猫咪特别有耐心。",
    highlights: ["只照顾猫", "擅长胆小的猫"],
    reviews: { r1: { pets: "2 只猫", when: "1 个月前", text: "我家胆小的猫竟然主动出来打招呼了。Priya 太棒了。" } },
  },
  ben: {
    verificationNote: "尚未完成身份核验。",
    responseTime: "通常 2 小时内回复",
    bio: "遛狗师，有一个大后院和更大的热情。很会照顾精力旺盛的狗狗。",
    highlights: ["只照顾狗", "适合大型犬"],
    reviews: { r1: { pets: "拉布拉多", when: "3 周前", text: "Ben 很会照顾大狗，还会再约。" } },
  },
};

/** Localised service text. */
export function lService(s: Service) {
  return zh() ? { ...s, ...SERVICE_ZH[s.id] } : s;
}

/** Localised pet text (breed, age, notes) and kind label. */
export function lPet(p: Pet) {
  const kind = zh() ? PET_KIND_ZH[p.kind] : p.kind === "cat" ? "Cat" : p.kind === "small-dog" ? "Small dog" : "Large dog";
  return zh() && PET_ZH[p.id] ? { ...p, ...PET_ZH[p.id], kindLabel: kind } : { ...p, kindLabel: kind };
}

/** Localised provider text, including reviews. */
export function lProvider(p: Provider): Provider {
  const z = PROVIDER_ZH[p.id];
  if (!zh() || !z) return p;
  return {
    ...p,
    verificationNote: z.verificationNote,
    responseTime: z.responseTime,
    bio: z.bio,
    highlights: z.highlights,
    reviews: p.reviews.map((r: Review) => ({ ...r, ...(z.reviews[r.id] ?? {}) })),
  };
}

/** "Cats" / "猫" etc. for filters and lists. */
export function petKindLabel(k: PetKind, plural = true) {
  if (zh()) return PET_KIND_ZH[k];
  const en = { cat: "Cat", "small-dog": "Small dog", "large-dog": "Large dog" }[k];
  return plural ? `${en}s` : en;
}
