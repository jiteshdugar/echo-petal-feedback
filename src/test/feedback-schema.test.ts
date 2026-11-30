import { describe, expect, it } from "vitest";

import { feedbackSchema } from "@/lib/feedback-schema";

const validFeedback = {
  name: "Alex Morgan",
  email: "alex@example.com",
  feedback: "The new checkout was quick and easy to use.",
};

describe("feedback validation", () => {
  it("requires a name", () => {
    const result = feedbackSchema.safeParse({ ...validFeedback, name: "   " });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Please enter your name.");
  });

  it("requires a valid email address", () => {
    const result = feedbackSchema.safeParse({ ...validFeedback, email: "not-an-email" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Please enter a valid email address.");
  });

  it("requires feedback", () => {
    const result = feedbackSchema.safeParse({ ...validFeedback, feedback: "" });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Please share your feedback.");
  });

  it("accepts all three valid fields and trims surrounding whitespace", () => {
    const result = feedbackSchema.parse({
      name: "  Alex Morgan  ",
      email: "  alex@example.com  ",
      feedback: "  The new checkout was quick and easy to use.  ",
    });

    expect(result).toEqual(validFeedback);
  });
});
