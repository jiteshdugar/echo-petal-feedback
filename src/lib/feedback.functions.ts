import { createServerFn } from "@tanstack/react-start";

import { feedbackSchema } from "./feedback-schema";
import { deliverFeedback } from "./feedback-delivery.server";

export const submitFeedback = createServerFn({ method: "POST" })
  .inputValidator((data) => feedbackSchema.parse(data))
  .handler(async ({ data }) => {
    const webhookUrl = process.env["FEEDBACK_WEBHOOK_URL"];

    if (!webhookUrl) {
      console.error("Feedback webhook is not configured.");
      return { ok: false as const };
    }

    return deliverFeedback(webhookUrl, data);
  });
