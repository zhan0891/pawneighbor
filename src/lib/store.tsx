import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { OWNER, providerById } from "./mock-data";
import { addDaysISO, demoNow, torontoDateISO, torontoInstant } from "./time";
import type { Booking, BookingStatus, CareUpdate, Conversation, Message, Role } from "./types";

// Versioned key: bump STORAGE_VERSION when the shape changes so stale data is discarded.
export const STORAGE_KEY = "pawneighbor:state";
const STORAGE_VERSION = 3;

export interface AppState {
  version: number;
  role: Role;
  sessionStartedMs: number;
  bookings: Booking[];
  conversations: Conversation[];
}

// ---------- Seed (all synthetic) ----------
function seed(): AppState {
  const today = torontoDateISO();
  const lastWeek = addDaysISO(today, -6);
  const threeDaysAgo = addDaysISO(today, -3);
  const pastBooking: Booking = {
    id: "PN-1987",
    providerId: "jordan",
    service: "dog-walk",
    dateISO: lastWeek,
    start: "12:00",
    end: "12:30",
    petIds: ["coco"],
    instructions: "Coco pulls a little at the start. Harness is on the hook by the door.",
    homeAccess: "Lockbox code shared in chat",
    price: 27,
    fee: 3,
    total: 30,
    status: "completed",
    createdAt: torontoInstant(addDaysISO(today, -7), "18:10"),
    acceptedAt: torontoInstant(addDaysISO(today, -7), "18:25"),
    updates: [
      {
        id: "u-seed",
        sentAt: torontoInstant(lastWeek, "12:36"),
        note: "Coco did a lovely loop around the park and drank lots of water after. Harness is back on the hook.",
        checklist: [
          { label: "30-min walk", done: true },
          { label: "Fresh water", done: true },
          { label: "Door locked", done: true },
        ],
        photo: "coco-walk",
      },
    ],
    seeded: true,
  };
  return {
    version: STORAGE_VERSION,
    role: "owner",
    sessionStartedMs: Date.now(),
    bookings: [pastBooking],
    conversations: [
      {
        providerId: "alex",
        lastReadAt: torontoInstant(threeDaysAgo, "21:00"),
        messages: [
          {
            id: "m1",
            from: "owner",
            text: "Hi Alex! Do you take cats that like to dash out the front door? Thinking of booking you sometime.",
            sentAt: torontoInstant(threeDaysAgo, "20:02"),
          },
          {
            id: "m2",
            from: "provider",
            text: "Hi Maya! Yes — I always come in with the door just barely open and close it behind me before putting anything down. Happy to meet Milo and Coco first if that helps.",
            sentAt: torontoInstant(threeDaysAgo, "20:11"),
          },
        ],
      },
      {
        providerId: "jordan",
        lastReadAt: torontoInstant(lastWeek, "13:00"),
        messages: [
          {
            id: "m1",
            from: "provider",
            text: "All done! Coco was great today. I hung the harness back on the hook.",
            sentAt: torontoInstant(lastWeek, "12:37"),
          },
          { id: "m2", from: "owner", text: "Thank you so much, Jordan!", sentAt: torontoInstant(lastWeek, "12:52") },
        ],
      },
    ],
  };
}

function isValid(s: unknown): s is AppState {
  if (!s || typeof s !== "object") return false;
  const o = s as Partial<AppState>;
  return (
    o.version === STORAGE_VERSION &&
    (o.role === "owner" || o.role === "provider") &&
    typeof o.sessionStartedMs === "number" &&
    Array.isArray(o.bookings) &&
    Array.isArray(o.conversations) &&
    o.bookings.every((b) => b && typeof b.id === "string" && !!providerById(b.providerId)) &&
    o.conversations.every((c) => c && Array.isArray(c.messages) && !!providerById(c.providerId))
  );
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    if (!isValid(parsed)) return seed();
    // The seeded scenario is anchored to "today"; reseed if persisted state is from an earlier day.
    if (torontoDateISO(new Date(parsed.sessionStartedMs)) !== torontoDateISO()) return seed();
    return parsed;
  } catch {
    return seed(); // corrupt JSON or storage blocked
  }
}

// ---------- Reducer ----------
type Action =
  | { type: "createBooking"; booking: Booking }
  | { type: "setStatus"; id: string; status: BookingStatus; at: string }
  | { type: "addUpdate"; id: string; update: CareUpdate }
  | { type: "sendMessage"; providerId: string; message: Message }
  | { type: "markRead"; providerId: string; at: string }
  | { type: "setInstructions"; id: string; text: string }
  | { type: "setRole"; role: Role }
  | { type: "reset" };

function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case "createBooking":
      if (s.bookings.some((b) => b.id === a.booking.id)) return s;
      return { ...s, bookings: [a.booking, ...s.bookings] };
    case "setStatus":
      return {
        ...s,
        bookings: s.bookings.map((b) =>
          b.id !== a.id
            ? b
            : {
                ...b,
                status: a.status,
                acceptedAt: a.status === "confirmed" ? a.at : b.acceptedAt,
                cancelledAt: a.status === "cancelled" ? a.at : b.cancelledAt,
              },
        ),
      };
    case "addUpdate":
      return {
        ...s,
        bookings: s.bookings.map((b) => (b.id === a.id ? { ...b, status: "completed", updates: [...b.updates, a.update] } : b)),
      };
    case "sendMessage": {
      const exists = s.conversations.some((c) => c.providerId === a.providerId);
      const conversations = exists
        ? s.conversations.map((c) => (c.providerId === a.providerId ? { ...c, messages: [...c.messages, a.message] } : c))
        : [{ providerId: a.providerId, messages: [a.message], lastReadAt: a.message.sentAt }, ...s.conversations];
      return { ...s, conversations };
    }
    case "markRead":
      return {
        ...s,
        conversations: s.conversations.map((c) => (c.providerId === a.providerId ? { ...c, lastReadAt: a.at } : c)),
      };
    case "setInstructions":
      return { ...s, bookings: s.bookings.map((b) => (b.id === a.id ? { ...b, instructions: a.text } : b)) };
    case "setRole":
      return { ...s, role: a.role };
    case "reset":
      return seed();
  }
}

// ---------- Context ----------
interface Toast {
  id: number;
  text: string;
}

interface Store {
  state: AppState;
  now: () => string;
  createBooking: (b: Omit<Booking, "id" | "createdAt" | "status" | "updates">) => Booking;
  setStatus: (id: string, status: BookingStatus) => void;
  completeWithUpdate: (id: string, update: Omit<CareUpdate, "id" | "sentAt">, sentAt?: string) => void;
  sendMessage: (providerId: string, from: Message["from"], text: string, opts?: { simulated?: boolean; system?: boolean }) => void;
  markRead: (providerId: string) => void;
  setInstructions: (id: string, text: string) => void;
  setRole: (role: Role) => void;
  reset: () => void;
  toast: (text: string) => void;
  toasts: Toast[];
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked — prototype keeps working in memory */
    }
  }, [state]);

  const now = useCallback(() => demoNow(stateRef.current.sessionStartedMs), []);

  const toast = useCallback((text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const store = useMemo<Store>(
    () => ({
      state,
      now,
      toasts,
      toast,
      createBooking: (input) => {
        const n = 2041 + stateRef.current.bookings.filter((b) => !b.seeded).length;
        const booking: Booking = { ...input, id: `PN-${n}`, createdAt: now(), status: "pending", updates: [] };
        dispatch({ type: "createBooking", booking });
        const p = providerById(input.providerId)!;
        dispatch({
          type: "sendMessage",
          providerId: p.id,
          message: { id: `sys-${booking.id}`, from: "owner", text: `Booking request ${booking.id} sent to ${p.firstName}.`, sentAt: now(), system: true },
        });
        return booking;
      },
      setStatus: (id, status) => dispatch({ type: "setStatus", id, status, at: now() }),
      completeWithUpdate: (id, update, sentAt) =>
        dispatch({ type: "addUpdate", id, update: { ...update, id: `u-${Date.now()}`, sentAt: sentAt ?? now() } }),
      sendMessage: (providerId, from, text, opts) =>
        dispatch({
          type: "sendMessage",
          providerId,
          message: { id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, from, text, sentAt: now(), ...opts },
        }),
      markRead: (providerId) => dispatch({ type: "markRead", providerId, at: now() }),
      setInstructions: (id, text) => dispatch({ type: "setInstructions", id, text }),
      setRole: (role) => dispatch({ type: "setRole", role }),
      reset: () => {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          /* ignore */
        }
        dispatch({ type: "reset" });
      },
    }),
    [state, toasts, toast, now],
  );

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}

export function useBooking(id: string | undefined) {
  const { state } = useStore();
  return state.bookings.find((b) => b.id === id);
}

export function unreadCount(c: Conversation) {
  return c.messages.filter((m) => m.from === "provider" && m.sentAt > c.lastReadAt).length;
}

export const ownerPets = (ids: string[]) => OWNER.pets.filter((p) => ids.includes(p.id));
