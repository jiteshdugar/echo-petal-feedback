import { createServerFn } from "@tanstack/react-start";

import { feedbackSchema } from "./feedback-schema";

export const submitFeedback = createServerFn({ method: "POST" })
  .inputValidator((data) => feedbackSchema.parse(data))
  .handler(async ({ data }) => {
    const webhookUrl = process.env["FEEDBACK_WEBHOOK_URL"];

    if (!webhookUrl) {
      console.error("Feedback webhook is not configured.");
      return { ok: false as const };
    }

    try {
      const destination = new URL(webhookUrl);
      if (destination.protocol !== "https:" && destination.protocol !== "http:") {
        console.error("Feedback webhook URL must use HTTP or HTTPS.");
        return { ok: false as const };
      }

      const response = await fetch(destination, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.name,
          email: data.email,
          feedback: data.feedback,
        }),
        redirect: "manual",
        signal: AbortSignal.timeout(12000),
      });

      if (!response.ok) {
        console.error(`Feedback webhook responded with status ${response.status}.`);
      }

      return { ok: response.ok };
    } catch {
      console.error("Feedback webhook delivery failed.");
      return { ok: false as const };
    }
  });
