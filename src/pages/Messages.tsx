import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { MessageCircle, SendHorizontal, Info } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar } from "../components/art";
import { ButtonLink, EmptyState, IconButton, cx } from "../components/ui";
import { scriptedReply } from "../lib/demo";
import { providerById } from "../lib/mock-data";
import { unreadCount, useStore } from "../lib/store";
import { formatInstantDay, formatInstantTime } from "../lib/time";
import NotFound from "./NotFound";

export function MessagesList() {
  const { state } = useStore();
  const convos = [...state.conversations].sort((a, b) => (b.messages.at(-1)?.sentAt ?? "").localeCompare(a.messages.at(-1)?.sentAt ?? ""));
  return (
    <Screen title="Messages" nav="owner">
      {convos.length === 0 ? (
        <EmptyState icon={<MessageCircle className="size-7" aria-hidden />} title="No messages yet" action={<ButtonLink to="/home">Find a sitter</ButtonLink>}>
          Ask a sitter a question before booking — it’s a good way to build trust.
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line">
          {convos.map((c) => {
            const p = providerById(c.providerId)!;
            const last = c.messages.at(-1);
            const unread = unreadCount(c);
            return (
              <li key={c.providerId}>
                <Link to={`/messages/${p.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-surface">
                  <Avatar style={p.avatar} size={52} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className={cx("truncate text-h6", unread ? "font-extrabold" : "font-bold")}>{p.name}</p>
                      {last && <span className="shrink-0 text-caption text-muted">{formatInstantDay(last.sentAt) === "Today" ? formatInstantTime(last.sentAt) : formatInstantDay(last.sentAt)}</span>}
                    </div>
                    <p className={cx("truncate text-label", unread ? "font-semibold text-ink" : "text-muted")}>
                      {last?.from === "owner" && !last.system ? "You: " : ""}
                      {last?.text}
                    </p>
                  </div>
                  {unread > 0 && (
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-caption font-bold text-white">
                      {unread}
                      <span className="sr-only"> unread</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Screen>
  );
}

export function Chat() {
  const { id } = useParams();
  const p = providerById(id ?? "");
  const { state, sendMessage, markRead } = useStore();
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const convo = state.conversations.find((c) => c.providerId === id);
  const messages = convo?.messages ?? [];
  const count = messages.length;
  const activeBooking = state.bookings.find((b) => b.providerId === id && (b.status === "pending" || b.status === "confirmed"));

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
    if (p && convo && unreadCount(convo) > 0) markRead(p.id);
  }, [count, typing]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!p) return <NotFound />;

  const send = (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) {
      setError("Type a message first.");
      inputRef.current?.focus();
      return;
    }
    setError("");
    sendMessage(p.id, "owner", text);
    setDraft("");
    setTyping(true);
    window.setTimeout(() => {
      sendMessage(p.id, "provider", scriptedReply(text, p.id), { simulated: true });
      setTyping(false);
    }, 1600);
  };

  let lastDay = "";
  return (
    <Screen
      back="/messages"
      title={p.name}
      right={
        <Link to={`/sitters/${p.id}`} aria-label={`View ${p.name}'s profile`} className="mr-1 rounded-full">
          <Avatar style={p.avatar} size={36} />
        </Link>
      }
      footer={
        <form onSubmit={send} className="flex flex-col gap-1">
          <div className="flex items-end gap-2">
            <label htmlFor="composer" className="sr-only">
              Message {p.firstName}
            </label>
            <textarea
              ref={inputRef}
              id="composer"
              rows={1}
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (error) setError("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(e);
                }
              }}
              placeholder={`Message ${p.firstName}…`}
              maxLength={600}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? "composer-error" : undefined}
              className={cx(
                "max-h-28 min-h-11 flex-1 resize-none rounded-[22px] border bg-surface px-4 py-2.5 text-body focus:border-focus focus:ring-2 focus:ring-focus/30 focus:outline-none",
                error ? "border-error" : "border-line-strong",
              )}
            />
            <IconButton label="Send message" type="submit" className="bg-primary text-white hover:bg-primary-hover active:bg-primary-pressed disabled:bg-disabled-bg" disabled={!draft.trim()}>
              <SendHorizontal className="size-5" aria-hidden />
            </IconButton>
          </div>
          {error && (
            <p id="composer-error" role="alert" className="px-2 text-caption font-medium text-error">
              {error}
            </p>
          )}
        </form>
      }
    >
      <div className="flex flex-col gap-2 px-4 pt-4 pb-4">
        <p className="mx-auto flex max-w-[300px] items-start gap-1.5 rounded-field bg-surface px-3 py-2 text-center text-caption text-muted">
          <Info className="mt-px size-3.5 shrink-0" aria-hidden /> Demo chat. {p.firstName}'s replies are scripted and marked “simulated”. Nothing is sent to a real person.
        </p>
        {activeBooking && (
          <Link to={`/bookings/${activeBooking.id}`} className="rounded-card border border-line bg-surface px-3.5 py-2.5 text-label hover:border-primary">
            <span className="font-semibold">{activeBooking.id}</span> · <span className="text-muted">View booking details →</span>
          </Link>
        )}
        {messages.length === 0 && (
          <p className="py-8 text-center text-body text-muted">
            Say hi to {p.firstName} — ask about your pets’ routine or a meet-and-greet before booking.
          </p>
        )}
        {messages.map((m) => {
          const day = formatInstantDay(m.sentAt);
          const showDay = day !== lastDay;
          lastDay = day;
          return (
            <div key={m.id} className="flex flex-col">
              {showDay && <p className="my-2 text-center text-caption font-medium text-muted">{day}</p>}
              {m.system ? (
                <p className="mx-auto my-1 rounded-full bg-secondary px-3 py-1 text-caption font-medium text-primary-pressed">{m.text}</p>
              ) : (
                <div className={cx("flex max-w-[82%] flex-col", m.from === "owner" ? "self-end items-end" : "self-start items-start")}>
                  <p
                    className={cx(
                      "rounded-[18px] px-3.5 py-2 text-body whitespace-pre-line",
                      m.from === "owner" ? "rounded-br-md bg-primary text-white" : "rounded-bl-md border border-line bg-surface text-ink",
                    )}
                  >
                    {m.text}
                  </p>
                  <span className="mt-0.5 px-1 text-caption text-muted">
                    {formatInstantTime(m.sentAt)}
                    {m.simulated && " · simulated"}
                  </span>
                </div>
              )}
            </div>
          );
        })}
        {typing && (
          <div className="flex items-center gap-1 self-start rounded-[18px] rounded-bl-md border border-line bg-surface px-4 py-3" aria-label={`${p.firstName} is typing`} role="status">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 animate-bounce-soft rounded-full bg-muted" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>
    </Screen>
  );
}
