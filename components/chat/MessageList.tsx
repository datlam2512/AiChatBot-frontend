"use client";
import { useEffect, useRef } from "react";
import { AlertCircle, RotateCw } from "lucide-react";
import type { Message } from "@/types/chat";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import { useLanguage } from "@/lib/language-context";

interface Props { messages: Message[]; loading: boolean; error: string | null; onRetry: () => void }

export default function MessageList({ messages, loading, error, onRetry }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const { t } = useLanguage();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, loading, error]);

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-3 py-5 sm:gap-8 sm:px-6 sm:py-8">
        {messages.map((m) => <MessageBubble key={m.id} message={m} />)}
        {loading && <TypingIndicator />}
        {error && (
          <div className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
            <AlertCircle size={18} className="shrink-0" />
            <span className="min-w-0 flex-1 break-words">{error}</span>
            <button onClick={onRetry} className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 font-medium hover:bg-red-100 dark:hover:bg-red-900/50">
              <RotateCw size={14} /> {t("chat.retry")}
            </button>
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
