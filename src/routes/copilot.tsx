import { useChat } from "@ai-sdk/react";
import { createFileRoute } from "@tanstack/react-router";
import { DefaultChatTransport } from "ai";
import { BotMessageSquare, RotateCcw, Sparkle } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { Button } from "@/components/ui/button";
import { buildBusinessContext, getHealthScore, getKpis } from "@/lib/analytics";
import { formatCurrency } from "@/lib/demo-data";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/copilot")({
  head: () => ({
    meta: [
      { title: "AI Copilot — StockPilot AI" },
      {
        name: "description",
        content:
          "Ask natural-language questions about your shop: what to restock, what's profitable, what expires soon and how to grow profit.",
      },
      { property: "og:title", content: "StockPilot AI Copilot" },
      {
        property: "og:description",
        content: "Your business data, answered in plain language with actionable next steps.",
      },
    ],
  }),
  component: CopilotPage,
});

const SUGGESTIONS = [
  "Which products should I restock this week?",
  "Which items are making the highest profit?",
  "Which products are selling slowly?",
  "Which products may expire soon?",
  "Show today's business summary.",
  "How can I increase my profits?",
  "Which products should I discount?",
];

function CopilotPage() {
  const { products } = useStore();
  const context = useMemo(() => buildBusinessContext(products), [products]);
  const kpis = getKpis(products);
  const health = getHealthScore(products);
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: () => ({ context }),
      }),
    [context],
  );

  const { messages, sendMessage, status, setMessages, error } = useChat({
    transport,
    onError: (err) => toast.error(err.message || "The copilot could not respond."),
  });

  const busy = status === "submitted" || status === "streaming";

  const focusInput = useCallback(() => textareaRef.current?.focus(), []);
  useEffect(() => {
    if (!busy) focusInput();
  }, [busy, focusInput]);

  const ask = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || busy) return;
      setInput("");
      void sendMessage({ text: trimmed });
      focusInput();
    },
    [busy, focusInput, sendMessage],
  );

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <header className="glass-card grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-5">
        <div className="flex min-w-0 items-center gap-3">
          <div className="brand-gradient grid size-11 shrink-0 place-items-center rounded-2xl">
            <BotMessageSquare className="size-5 text-primary-foreground" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate font-display text-lg font-bold">AI Business Copilot</h1>
            <p className="truncate text-xs text-muted-foreground">
              Health {health.score}/100 · {formatCurrency(kpis.revenue30)} revenue ·{" "}
              {kpis.lowStock.length + kpis.outOfStock.length} stock issues
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setMessages([]);
            focusInput();
          }}
          disabled={messages.length === 0}
        >
          <RotateCcw className="size-4" />
          <span className="hidden sm:inline">New chat</span>
        </Button>
      </header>

      <div className="glass-card flex min-h-[60vh] flex-col overflow-hidden">
        <Conversation className="flex-1">
          <ConversationContent className="gap-4">
            {messages.length === 0 && (
              <div className="mx-auto max-w-xl py-10 text-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-primary/12 px-3 py-1 text-xs font-semibold text-primary">
                  <Sparkle className="size-3" /> Connected to your live shop data
                </span>
                <h2 className="mt-3 font-display text-xl font-bold">
                  Ask me anything about your business
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  I can see your {products.length} products, 90 days of sales, expenses, customer
                  credit and commodity prices.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => ask(s)}
                      className="rounded-full border border-border bg-card/70 px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => {
              const text = message.parts
                .map((part) => (part.type === "text" ? part.text : ""))
                .join("");
              if (!text) return null;
              return (
                <Message key={message.id} from={message.role}>
                  <MessageContent
                    className={
                      message.role === "assistant" ? "bg-transparent p-0 text-foreground" : undefined
                    }
                  >
                    <MessageResponse>{text}</MessageResponse>
                  </MessageContent>
                </Message>
              );
            })}

            {status === "submitted" && (
              <Shimmer className="px-1 text-sm">Reading your business data...</Shimmer>
            )}
            {error && (
              <p className="rounded-xl border border-destructive/30 bg-destructive/8 p-3 text-sm text-destructive">
                {error.message}
              </p>
            )}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        <div className="border-t border-border/60 p-3">
          <PromptInput
            onSubmit={(_, event) => {
              event.preventDefault();
              ask(input);
            }}
          >
            <PromptInputTextarea
              ref={textareaRef}
              autoFocus
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g. What should I order this week?"
            />
            <PromptInputFooter className="justify-end">
              <PromptInputSubmit status={status} disabled={!input.trim() && !busy} />
            </PromptInputFooter>
          </PromptInput>
          {messages.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {SUGGESTIONS.slice(0, 4).map((s) => (
                <button
                  key={s}
                  onClick={() => ask(s)}
                  className="rounded-full border border-border px-2.5 py-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
