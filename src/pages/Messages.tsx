import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router";
import { Camera, MessageCircle, SendHorizontal, Info } from "lucide-react";
import { Screen } from "../components/layout";
import { Avatar } from "../components/art";
import { ButtonLink, EmptyState, IconButton, cx } from "../components/ui";
import { scriptedReply } from "../lib/demo";
import { providerById } from "../lib/mock-data";
import { unreadCount, useStore } from "../lib/store";
import { formatInstantDay, formatInstantTime } from "../lib/time";
import NotFound from "./NotFound";
import { useLang } from "../lib/i18n";

export function MessagesList() {
  const { state } = useStore();
  const { t } = useLang();
  const convos = [...state.conversations].sort((a, b) => (b.messages.at(-1)?.sentAt ?? "").localeCompare(a.messages.at(-1)?.sentAt ?? ""));
  return (
    <Screen title={t("Messages", "消息")} nav="owner">
      {convos.length === 0 ? (
        <EmptyState icon={<MessageCircle className="size-7" aria-hidden />} title={t("No messages yet", "还没有消息")} action={<ButtonLink to="/home">{t("Find a sitter", "找保姆")}</ButtonLink>}>
          {t("Ask a sitter a question before booking — it’s a good way to build trust.", "预约前可以先问保姆问题——这是建立信任的好方法。")}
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
                      {last && <span className="shrink-0 text-caption text-muted">{formatInstantDay(last.sentAt) === t("Today", "今天") ? formatInstantTime(last.sentAt) : formatInstantDay(last.sentAt)}</span>}
                    </div>
                    <p className={cx("truncate text-label", unread ? "font-semibold text-ink" : "text-muted")}>
                      {last?.from === "owner" && !last.system ? t("You: ", "我：") : ""}
                      {last && t(last.text, last.textZh ?? last.text)}
                    </p>
                  </div>
                  {unread > 0 && (
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-caption font-bold text-white">
                      {unread}
                      <span className="sr-only">{t(" unread", " 条未读")}</span>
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
  const { t } = useLang();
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
      setError(t("Type a message first.", "请先输入消息。"));
      inputRef.current?.focus();
      return;
    }
    setError("");
    sendMessage(p.id, "owner", text);
    setDraft("");
    setTyping(true);
    window.setTimeout(() => {
      const r = scriptedReply(text, p.id);
      sendMessage(p.id, "provider", r.en, { simulated: true, textZh: r.zh });
      setTyping(false);
    }, 1600);
  };

  let lastDay = "";
  return (
    <Screen
      back="/messages"
      title={p.name}
      right={
        <Link to={`/sitters/${p.id}`} aria-label={t(`View ${p.name}'s profile`, `查看 ${p.name} 的资料`)} className="mr-1 rounded-full">
          <Avatar style={p.avatar} size={36} />
        </Link>
      }
      footer={
        <form onSubmit={send} className="flex flex-col gap-1">
          <div className="flex items-end gap-2">
            <label htmlFor="composer" className="sr-only">
              {t(`Message ${p.firstName}`, `给 ${p.firstName} 发消息`)}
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
              placeholder={t(`Message ${p.firstName}…`, `给 ${p.firstName} 发消息…`)}
              maxLength={600}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? "composer-error" : undefined}
              className={cx(
                "max-h-28 min-h-11 flex-1 resize-none rounded-[22px] border bg-surface px-4 py-2.5 text-body focus:border-focus focus:ring-2 focus:ring-focus/30 focus:outline-none",
                error ? "border-error" : "border-line-strong",
              )}
            />
            <IconButton label={t("Send message", "发送消息")} type="submit" className="bg-primary text-white hover:bg-primary-hover active:bg-primary-pressed disabled:bg-disabled-bg" disabled={!draft.trim()}>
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
          <Info className="mt-px size-3.5 shrink-0" aria-hidden />{" "}
          {t(
            `Demo chat. ${p.firstName}'s replies are scripted and marked “simulated”. Nothing is sent to a real person.`,
            `演示聊天。${p.firstName} 的回复是预设的，并标注为“模拟”。消息不会发给真人。`,
          )}
        </p>
        {activeBooking && (
          <Link to={`/bookings/${activeBooking.id}`} className="rounded-card border border-line bg-surface px-3.5 py-2.5 text-label hover:border-primary">
            <span className="font-semibold">{activeBooking.id}</span> · <span className="text-muted">{t("View booking details →", "查看预约详情 →")}</span>
          </Link>
        )}
        {messages.length === 0 && (
          <p className="py-8 text-center text-body text-muted">
            {t(
              `Say hi to ${p.firstName} — ask about your pets’ routine or a meet-and-greet before booking.`,
              `和 ${p.firstName} 打个招呼吧——预约前可以问问宠物的日常安排，或约个时间先见面。`,
            )}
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
                <p className="mx-auto my-1 rounded-full bg-secondary px-3 py-1 text-caption font-medium text-primary-pressed">{t(m.text, m.textZh ?? m.text)}</p>
              ) : (
                <div className={cx("flex max-w-[82%] flex-col", m.from === "owner" ? "self-end items-end" : "self-start items-start")}>
                  <p
                    className={cx(
                      "rounded-[18px] px-3.5 py-2 text-body whitespace-pre-line",
                      m.from === "owner" ? "rounded-br-md bg-primary text-white" : "rounded-bl-md border border-line bg-surface text-ink",
                    )}
                  >
                    {t(m.text, m.textZh ?? m.text)}
                  </p>
                  {m.link && (
                    <Link
                      to={m.link}
                      className="mt-1.5 inline-flex min-h-10 items-center gap-2 rounded-full bg-primary px-4 text-label font-semibold text-white shadow-card hover:bg-primary-hover"
                    >
                      <Camera className="size-4" aria-hidden /> {t("View care update", "查看照护动态")}
                    </Link>
                  )}
                  <span className="mt-0.5 px-1 text-caption text-muted">
                    {formatInstantTime(m.sentAt)}
                    {m.simulated && t(" · simulated", " · 模拟")}
                  </span>
                </div>
              )}
            </div>
          );
        })}
        {typing && (
          <div className="flex items-center gap-1 self-start rounded-[18px] rounded-bl-md border border-line bg-surface px-4 py-3" aria-label={t(`${p.firstName} is typing`, `${p.firstName} 正在输入`)} role="status">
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
