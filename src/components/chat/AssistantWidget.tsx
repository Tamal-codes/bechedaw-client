"use client";

import { AnimatePresence, motion } from "framer-motion";
import { RotateCcw, SendHorizontal, Sparkles, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import ChatListingCard from "@/components/chat/ChatListingCard";
import SimpleMarkdown from "@/components/chat/SimpleMarkdown";
import { sendChat, type ChatListing, type ChatRole } from "@/lib/services/assistant";

type ChatItem = { role: ChatRole; content: string; listings?: ChatListing[] };

const SUGGESTIONS = [
  "Used iPhone under 30,000 BDT in Dhaka",
  "How do payments work?",
  "How do I become a seller?",
];
const MAX_LENGTH = 500;

export default function AssistantWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatItem[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, loading, error]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (pathname?.startsWith("/dashboard")) return null;

  const run = async (history: ChatItem[]) => {
    setLoading(true);
    setSlow(false);
    setError(null);
    // ২ সেকেন্ডের বেশি লাগলে "Searching listings..." দেখানো হয়
    const slowTimer = setTimeout(() => setSlow(true), 2000);

    try {
      const result = await sendChat(history.map(({ role, content }) => ({ role, content })));
      setMessages([...history, { role: "assistant", content: result.reply, listings: result.listings }]);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "The assistant is unavailable right now. Please try again.",
      );
    } finally {
      clearTimeout(slowTimer);
      setSlow(false);
      setLoading(false);
    }
  };

  const send = (text: string) => {
    const value = text.trim().slice(0, MAX_LENGTH);
    if (!value || loading) return;
    const next: ChatItem[] = [...messages, { role: "user", content: value }];
    setMessages(next);
    setInput("");
    void run(next);
  };

  const reset = () => {
    setMessages([]);
    setError(null);
    setInput("");
    inputRef.current?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send(input);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={open ? "Close Bechedaw Assistant" : "Open Bechedaw Assistant"}
        aria-expanded={open}
        className={`fixed bottom-5 right-5 z-40 inline-flex h-14 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white shadow-xl shadow-brand-600/30 transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200 ${
          open ? "hidden sm:inline-flex" : ""
        }`}
      >
        {open ? (
          <X className="size-5" aria-hidden="true" />
        ) : (
          <Sparkles className="size-5" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{open ? "Close" : "Ask Bechedaw"}</span>
      </button>

      <AnimatePresence>
        {open ? (
          <motion.section
            role="dialog"
            aria-label="Bechedaw Assistant chat"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex flex-col bg-white sm:inset-auto sm:bottom-24 sm:right-5 sm:h-140 sm:w-100 sm:overflow-hidden sm:rounded-3xl sm:border sm:border-slate-200 sm:shadow-2xl"
          >
            <header className="flex items-center gap-3 border-b border-slate-100 bg-brand-600 px-4 py-3 text-white">
              <span className="grid size-10 place-items-center rounded-full bg-white/15">
                <Sparkles className="size-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold leading-tight">Bechedaw Assistant</p>
                <p className="truncate text-[11px] text-white/80">
                  Ask about listings, buying and selling
                </p>
              </div>
              <button
                type="button"
                onClick={reset}
                disabled={loading}
                aria-label="Start a new chat"
                className="rounded-full p-2 text-white/80 transition hover:bg-white/15 hover:text-white disabled:opacity-50"
              >
                <RotateCcw className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="rounded-full p-2 text-white/80 transition hover:bg-white/15 hover:text-white"
              >
                <X className="size-5" />
              </button>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto bg-slate-50 px-4 py-4">
              <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-800">
                Hi! I&apos;m the Bechedaw Assistant. Tell me what you are looking for, like item,
                budget and area, or ask how buying and selling works.
              </div>

              {messages.length === 0 ? (
                <div className="flex flex-wrap gap-2">
                  {SUGGESTIONS.map((text) => (
                    <button
                      key={text}
                      type="button"
                      onClick={() => send(text)}
                      disabled={loading}
                      className="rounded-full border border-brand-200 bg-white px-3 py-1.5 text-xs font-medium text-brand-700 transition hover:bg-brand-50 disabled:opacity-50"
                    >
                      {text}
                    </button>
                  ))}
                </div>
              ) : null}

              {messages.map((message, index) =>
                message.role === "user" ? (
                  <div key={index} className="flex justify-end">
                    <div className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-md bg-brand-600 px-3.5 py-2.5 text-sm leading-relaxed text-white">
                      {message.content}
                    </div>
                  </div>
                ) : (
                  <div key={index} className="space-y-2">
                    <div className="max-w-[90%] rounded-2xl rounded-tl-md border border-slate-200 bg-white px-3.5 py-2.5 text-slate-800">
                      <SimpleMarkdown content={message.content} />
                    </div>
                    {message.listings && message.listings.length > 0 ? (
                      <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
                        {message.listings.map((listing) => (
                          <ChatListingCard key={listing._id} listing={listing} />
                        ))}
                      </div>
                    ) : null}
                  </div>
                ),
              )}

              {loading ? (
                <div className="space-y-1">
                  <div
                    className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-slate-200 bg-white px-4 py-3"
                    role="status"
                    aria-label="Assistant is typing"
                  >
                    {[0, 1, 2].map((dot) => (
                      <span
                        key={dot}
                        className="size-2 animate-bounce rounded-full bg-brand-400"
                        style={{ animationDelay: `${dot * 0.15}s` }}
                      />
                    ))}
                  </div>
                  {slow ? (
                    <p className="pl-1 text-[11px] text-slate-500">Searching listings...</p>
                  ) : null}
                </div>
              ) : null}

              {error ? (
                <div className="max-w-[90%] rounded-2xl rounded-tl-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
                  <p>{error}</p>
                  <button
                    type="button"
                    onClick={() => void run(messages)}
                    disabled={loading}
                    className="mt-2 inline-flex h-8 items-center rounded-full bg-white px-3 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 transition hover:bg-rose-100 disabled:opacity-50"
                  >
                    Try again
                  </button>
                </div>
              ) : null}

              <div ref={bottomRef} />
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                send(input);
              }}
              className="border-t border-slate-100 bg-white p-3"
            >
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value.slice(0, MAX_LENGTH))}
                  onKeyDown={onKeyDown}
                  disabled={loading}
                  rows={1}
                  placeholder="Type your question..."
                  aria-label="Message"
                  className="max-h-24 min-h-11 flex-1 resize-none rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-300 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:opacity-60"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-brand-600 text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <SendHorizontal className="size-5" />
                </button>
              </div>
              {input.length > 400 ? (
                <p className="mt-1 text-right text-[11px] text-slate-400">
                  {input.length}/{MAX_LENGTH}
                </p>
              ) : null}
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>
    </>
  );
}
