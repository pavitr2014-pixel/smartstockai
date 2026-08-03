import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

type ChatRequestBody = { messages?: unknown; context?: unknown };

const SYSTEM_PROMPT = `You are StockPilot AI, an expert business copilot for a small local shop owner.

You receive a JSON snapshot of the shop's live business data (KPIs, products, restock plan, commodity prices, customers, and a business health score). Use ONLY that data for numbers — never invent figures.

How to answer:
- Lead with the direct answer in one sentence.
- Then give a short markdown table or bullet list with the concrete products, quantities, dates and money amounts involved.
- Finish with a short "What to do next" line containing 1-3 specific actions.
- Amounts are in USD. Round sensibly, be concrete ("order 120 cartons by Aug 3"), and prioritise profit impact.
- Keep answers under ~200 words unless the user asks for a deep dive.
- Speak plainly, like a sharp business partner — no jargon, no filler, no disclaimers.`;

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json()) as ChatRequestBody;
        const messages = body.messages;
        if (!Array.isArray(messages)) {
          return new Response("Messages are required", { status: 400 });
        }

        const key = process.env["LOVABLE_API_KEY"];
        if (!key) {
          return new Response("AI is not configured", { status: 500 });
        }

        const gateway = createLovableAiGatewayProvider(key);

        const result = streamText({
          model: gateway("google/gemini-3.6-flash"),
          system: `${SYSTEM_PROMPT}\n\nLive business data snapshot:\n${JSON.stringify(body.context ?? {})}`,
          messages: await convertToModelMessages(messages as UIMessage[]),
        });

        return result.toUIMessageStreamResponse({
          originalMessages: messages as UIMessage[],
        });
      },
    },
  },
});
