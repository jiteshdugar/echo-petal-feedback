import { afterEach, describe, expect, it, vi } from "vitest";

import { deliverFeedback, readAcknowledgement } from "@/lib/feedback-delivery.server";

afterEach(() => vi.restoreAllMocks());

describe("webhook acknowledgements", () => {
  it("returns the webhook acknowledgement after sending the customer's fields", async () => {
    const acknowledgement = "Alex, your suggestion has been shared with our team.";
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ message: acknowledgement }), { status: 200 }),
    );
    const data = { name: "Alex", email: "alex@example.com", feedback: "Please add evening hours." };
    expect(await deliverFeedback("https://example.com/feedback", data)).toEqual({ ok: true, acknowledgement });
    expect(fetchMock).toHaveBeenCalledWith(new URL("https://example.com/feedback"), expect.objectContaining({
      method: "POST", body: JSON.stringify(data),
    }));
  });

  it("preserves plain text and JSON string acknowledgements", () => {
    expect(readAcknowledgement("Your feedback is with the support team.\nReference: 123")).toBe("Your feedback is with the support team.\nReference: 123");
    expect(readAcknowledgement('"We have received your suggestion."')).toBe("We have received your suggestion.");
  });

  it("extracts acknowledgement and automation output fields", () => {
    expect(readAcknowledgement('{"acknowledgement":"We will review your idea."}')).toBe("We will review your idea.");
    expect(readAcknowledgement('[{"output":"Your request has been recorded."}]')).toBe("Your request has been recorded.");
  });

  it("preserves unrecognized response data rather than inventing a thank-you message", () => {
    expect(readAcknowledgement('{"receipt":123}')).toBe('{\n  "receipt": 123\n}');
    expect(readAcknowledgement("")).toBe("");
  });

  it("does not display an unsuccessful webhook response as an acknowledgement", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("Not found", { status: 404 }));
    expect(await deliverFeedback("https://example.com/feedback", {
      name: "Alex", email: "alex@example.com", feedback: "Please add evening hours.",
    })).toEqual({ ok: false });
  });
});