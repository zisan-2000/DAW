"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle, Send, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { CHAT_LIMITS, type ChatMessageDTO, type ServerEvent, type VisitorConversationDTO } from "@/lib/chat/shared";
import { easeOutExpo } from "@/lib/motion";
import { coalescedRefresh, subscribeRealtime } from "@/lib/realtime/client";

const inputClass =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none";

function post(path: string, body: unknown) {
  return fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function MessageButton() {
  const t = useTranslations("messageWidget");
  const locale = useLocale();
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [conversation, setConversation] = useState<VisitorConversationDTO | null>(null);
  const [messages, setMessages] = useState<ChatMessageDTO[]>([]);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const thread = useRef<HTMLDivElement>(null);
  const pending = useRef<{ body: string; clientId: string } | null>(null);
  const sending = useRef(false);
  const conversationId = conversation?.id;

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    const { signal } = controller;
    const updates = coalescedRefresh(async () => {
      if (document.hidden || sending.current) return;
      try {
        const response = await fetch("/api/chat/session", { cache: "no-store", signal });
        if (!response.ok) throw new Error("Chat session unavailable");
        const data: {
          conversation: VisitorConversationDTO | null;
          messages?: ChatMessageDTO[];
          prefill?: { name: string; email: string };
        } = await response.json();
        if (signal.aborted || sending.current) return;
        setConversation(data.conversation);
        setMessages(data.messages ?? []);
        if (data.prefill) {
          const { name, email } = data.prefill;
          setForm((current) => ({ ...current, name: current.name || name, email: current.email || email }));
        }
        if (data.messages?.some((message) => message.senderType === "ADMIN" && !message.readAt)) {
          void post("/api/chat/poll", { t: "read" }).catch(() => {});
        }
      } catch {
        if (!signal.aborted) setError(true);
      } finally {
        if (!signal.aborted) setLoading(false);
      }
    });

    const refresh = () => { void updates.refresh(); };
    refresh();
    document.addEventListener("visibilitychange", refresh);
    const stop = conversationId
      ? subscribeRealtime("visitor", (event) => {
          if (event.scope === "chat" || event.scope === "poll" || event.scope === "sync") refresh();
        })
      : undefined;

    return () => {
      controller.abort();
      updates.stop();
      stop?.();
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [isOpen, conversationId]);

  useEffect(() => {
    const list = thread.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages.length, isOpen]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = form.message.trim();
    if (!body || sending.current) return;

    sending.current = true;
    setBusy(true);
    setError(false);
    try {
      if (!conversation) {
        const started = await post("/api/chat/session", { name: form.name.trim(), email: form.email.trim(), locale, path: pathname });
        if (!started.ok) throw new Error("Could not start the conversation");
        const result: { conversation: VisitorConversationDTO } = await started.json();
        setConversation(result.conversation);
      }

      if (pending.current?.body !== body) {
        const clientId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        pending.current = { body, clientId };
      }

      const response = await post("/api/chat/poll", { t: "send", ...pending.current });
      if (!response.ok) throw new Error("Could not send the message");
      const { events }: { events: ServerEvent[] } = await response.json();
      const ack = events.find((entry) => entry.t === "ack");
      if (!ack) throw new Error("Message not acknowledged");

      setMessages((current) => current.some((message) => message.id === ack.message.id)
        ? current
        : [...current, ack.message]);
      pending.current = null;
      setForm((current) => ({ ...current, message: "" }));
    } catch {
      setError(true);
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(false);
          setIsOpen((current) => !current);
        }}
        className="fixed right-8 bottom-24 z-50 flex size-12 items-center justify-center rounded-full bg-action text-action-foreground shadow-lg transition-transform hover:scale-110"
        aria-label={isOpen ? t("close") : t("open")}
        aria-expanded={isOpen}
      >
        {isOpen ? <X size={20} aria-hidden /> : <MessageCircle size={20} aria-hidden />}
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.25, ease: easeOutExpo }}
            className="fixed right-8 bottom-40 z-50 w-[min(22rem,calc(100vw-2.5rem))] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
            role="dialog"
            aria-label={t("title")}
          >
            <header className="bg-surface-ink px-5 py-4 text-surface-ink-foreground">
              <h2 className="font-display text-sm font-semibold">{t("title")}</h2>
              <p className="mt-1 text-xs text-surface-ink-foreground/70">{t("subtitle")}</p>
            </header>
            <div className="space-y-3 p-5">
              {messages.length > 0 && (
                <div ref={thread} role="log" aria-live="polite" className="max-h-36 space-y-2 overflow-y-auto">
                  {messages.map((message) => (
                    <p key={message.id} className={`w-fit max-w-[90%] whitespace-pre-wrap break-words rounded-lg px-3 py-2 text-sm ${message.senderType === "VISITOR" ? "ms-auto bg-accent/15" : "bg-muted"}`}>
                      {message.body}
                    </p>
                  ))}
                </div>
              )}
              {loading ? (
                <p role="status" className="text-sm text-muted-foreground">{t("loading")}</p>
              ) : conversation?.status === "CLOSED" ? (
                <p role="status" className="text-sm text-muted-foreground">{t("closed")}</p>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3">
                  {!conversation && (
                    <>
                      <input
                        required
                        autoComplete="name"
                        maxLength={CHAT_LIMITS.name}
                        aria-label={t("namePlaceholder")}
                        placeholder={t("namePlaceholder")}
                        value={form.name}
                        onChange={(event) => setForm({ ...form, name: event.target.value })}
                        className={inputClass}
                      />
                      <input
                        type="email"
                        required
                        autoComplete="email"
                        maxLength={CHAT_LIMITS.email}
                        aria-label={t("emailPlaceholder")}
                        placeholder={t("emailPlaceholder")}
                        value={form.email}
                        onChange={(event) => setForm({ ...form, email: event.target.value })}
                        className={inputClass}
                      />
                    </>
                  )}
                  <textarea
                    required
                    rows={conversation ? 2 : 4}
                    maxLength={CHAT_LIMITS.body}
                    aria-label={t("messagePlaceholder")}
                    placeholder={t("messagePlaceholder")}
                    value={form.message}
                    onChange={(event) => setForm({ ...form, message: event.target.value })}
                    className={`${inputClass} resize-none`}
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    aria-busy={busy}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-action px-4 py-2.5 text-sm font-semibold text-action-foreground hover:bg-action-hover disabled:opacity-60"
                  >
                    {t("send")} <Send size={15} aria-hidden />
                  </button>
                </form>
              )}
              {error && <p role="alert" className="text-sm text-destructive">{t("error")}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
