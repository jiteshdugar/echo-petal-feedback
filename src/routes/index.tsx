import { createFileRoute } from "@tanstack/react-router";
import { MessageCircleHeart } from "lucide-react";

import { FeedbackForm } from "@/components/feedback-form";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Share Your Feedback | Customer Feedback" },
      {
        name: "description",
        content: "Tell us what you think with our quick and easy customer feedback form.",
      },
      { property: "og:title", content: "Share Your Feedback | Customer Feedback" },
      {
        property: "og:description",
        content: "Tell us what you think with our quick and easy customer feedback form.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <main className="feedback-page flex min-h-screen items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full max-w-lg">
        <header className="mb-8 text-center">
          <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-feedback">
            <MessageCircleHeart className="size-7" aria-hidden="true" />
          </div>
          <p className="mb-3 text-xs font-bold tracking-[0.2em] text-primary uppercase">
            Your opinion matters
          </p>
          <h1 className="font-serif text-4xl font-medium tracking-tight text-balance sm:text-5xl">
            We’d love to hear from you.
          </h1>
          <p className="mx-auto mt-4 max-w-md leading-7 text-muted-foreground">
            Share your thoughts, ideas, or experience. Every message helps us make things better.
          </p>
        </header>

        <FeedbackForm />

        <p className="mt-6 text-center text-sm text-muted-foreground">
          Thank you for helping us improve.
        </p>
      </div>
    </main>
  );
}
