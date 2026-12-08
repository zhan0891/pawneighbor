export type PetKind = "cat" | "small-dog" | "large-dog";
export type ServiceId = "drop-in" | "dog-walk" | "pet-sitting";
export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";
export type Role = "owner" | "provider";

export interface Pet {
  id: string;
  name: string;
  kind: PetKind;
  breed: string;
  age: string;
  notes: string;
}

export interface User {
  id: string;
  name: string;
  city: string;
  pets: Pet[];
}

export interface Service {
  id: ServiceId;
  name: string;
  short: string;
  durationMin: number;
  description: string;
}

/** Daily availability window in 24h "HH:MM". unavailableToday = next opening is tomorrow. */
export interface Availability {
  start: string;
  end: string;
  unavailableToday?: boolean;
}

export interface Review {
  id: string;
  author: string;
  pets: string;
  rating: number;
  when: string;
  text: string;
}

export interface AvatarStyle {
  /** Optional photo (path under public/); falls back to the illustration. */
  photo?: string;
  skin: string;
  hair: string;
  hairStyle: "short" | "long" | "bun" | "curly" | "buzz";
  bg: string;
  shirt: string;
}

export interface Provider {
  id: string;
  name: string;
  firstName: string;
  rating: number;
  reviewCount: number;
  years: number;
  verified: boolean;
  verificationNote: string;
  petKinds: PetKind[];
  prices: Partial<Record<ServiceId, number>>;
  availability: Availability;
  distanceKm: number;
  neighbourhood: string;
  responseTime: string;
  repeatClients: number;
  bio: string;
  highlights: string[];
  reviews: Review[];
  avatar: AvatarStyle;
}

export type TimeWindow = "any" | "afternoon" | "evening" | "late";
export type SortKey = "recommended" | "price" | "rating" | "distance";

export interface SearchFilters {
  service: ServiceId;
  day: number; // 0 = today, 1 = tomorrow …
  window: TimeWindow;
  pets: PetKind[];
  verifiedOnly: boolean;
  maxPrice: number;
  sort: SortKey;
}

export interface ChecklistItem {
  label: string;
  labelZh?: string;
  done: boolean;
}

export interface CareUpdate {
  id: string;
  sentAt: string; // ISO
  note: string;
  noteZh?: string;
  checklist: ChecklistItem[];
  photo: "milo-coco" | "coco-walk";
}

export interface Booking {
  id: string;
  providerId: string;
  service: ServiceId;
  dateISO: string; // yyyy-mm-dd in America/Toronto
  start: string; // HH:MM
  end: string; // HH:MM
  petIds: string[];
  instructions: string;
  homeAccess: string;
  price: number;
  fee: number;
  total: number;
  status: BookingStatus;
  createdAt: string;
  acceptedAt?: string;
  cancelledAt?: string;
  updates: CareUpdate[];
  seeded?: boolean;
}

export interface Message {
  id: string;
  from: "owner" | "provider";
  text: string;
  /** Chinese version for seeded / scripted demo text (user-typed messages have none). */
  textZh?: string;
  /** Optional in-app link shown as a button under the message (e.g. the care update). */
  link?: string;
  sentAt: string;
  simulated?: boolean;
  system?: boolean;
}

export interface Conversation {
  providerId: string;
  messages: Message[];
  lastReadAt: string;
}
