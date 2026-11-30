import type { FeedbackValues } from "./feedback-schema";

export function readAcknowledgement(body: string): string {
  try {
    const payload: unknown = JSON.parse(body);
    if (typeof payload === "string") return payload;
    const entries = Array.isArray(payload) ? payload : [payload];
    const messages = entries.map((entry: unknown) => {
      if (typeof entry === "string") return entry;
      if (entry && typeof entry === "object") {
        for (const key of ["acknowledgement", "acknowledgment", "message", "output", "response", "text"]) {
          const value: unknown = Reflect.get(entry, key);
          if (typeof value === "string") return value;
        }
      }
      return JSON.stringify(entry, null, 2);
    });
    return messages.join("\n\n");
  } catch {
    return body;
  }
}

export async function deliverFeedback(webhookUrl: string, data: FeedbackValues) {
  try {
    const destination = new URL(webhookUrl);
    if (destination.protocol !== "https:" && destination.protocol !== "http:") {
      console.error("Feedback webhook URL must use HTTP or HTTPS.");
      return { ok: false as const };
    }

    const response = await fetch(destination, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      redirect: "manual",
      signal: AbortSignal.timeout(12000),
    });

    if (!response.ok) {
      console.error(`Feedback webhook responded with status ${response.status}.`);
      return { ok: false as const };
    }

    return { ok: true as const, acknowledgement: readAcknowledgement(await response.text()) };
  } catch {
    console.error("Feedback webhook delivery failed.");
    return { ok: false as const };
  }
}