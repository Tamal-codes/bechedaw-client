export type ChatRole = "user" | "assistant";

export type ChatPayloadMessage = { role: ChatRole; content: string };

export type ChatListing = {
  _id: string;
  title: string;
  price: number;
  condition: string;
  location: string;
  categoryName?: string;
  image?: string | null;
  summary?: string;
};

export type ChatResponse = { reply: string; listings: ChatListing[] };

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api").replace(/\/$/, "");

export async function sendChat(messages: ChatPayloadMessage[]): Promise<ChatResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);

  let response: Response;
  try {
    response = await fetch(`${API_URL}/ai/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: messages.slice(-10) }),
      signal: controller.signal,
    });
  } catch {
    throw new Error("The assistant is unavailable right now. Please try again.");
  } finally {
    clearTimeout(timer);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.success) {
    throw new Error(
      data?.message ?? "The assistant is unavailable right now. Please try again.",
    );
  }

  return { reply: String(data.reply ?? ""), listings: Array.isArray(data.listings) ? data.listings : [] };
}