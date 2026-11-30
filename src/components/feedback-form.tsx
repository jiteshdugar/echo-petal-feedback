import { useServerFn } from "@tanstack/react-start";
import { Check, LoaderCircle, MessageCircleHeart, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { submitFeedback } from "@/lib/feedback.functions";
import { feedbackSchema, type FeedbackValues } from "@/lib/feedback-schema";

const emptyForm: FeedbackValues = { name: "", email: "", feedback: "" };

type FieldErrors = Partial<Record<keyof FeedbackValues, string>>;
type FormStatus = "idle" | "submitting" | "success";

export function FeedbackForm() {
  const [values, setValues] = useState<FeedbackValues>(emptyForm);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState("");
  const sendFeedback = useServerFn(submitFeedback);

  const isSubmitting = status === "submitting";

  function updateField(field: keyof FeedbackValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const result = feedbackSchema.safeParse(values);
    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (field === "name" || field === "email" || field === "feedback") {
          nextErrors[field] ??= issue.message;
        }
      }
      setErrors(nextErrors);
      setFormError(null);
      return;
    }

    setErrors({});
    setFormError(null);
    setStatus("submitting");

    try {
      const response = await sendFeedback({ data: result.data });
      if (!response.ok) {
        setStatus("idle");
        setFormError("We couldn’t send your feedback. Please try again in a moment.");
        return;
      }

      setSubmittedName(result.data.name);
      setStatus("success");
    } catch {
      setStatus("idle");
      setFormError("We couldn’t send your feedback. Please check your connection and try again.");
    }
  }

  function resetForm() {
    setValues(emptyForm);
    setErrors({});
    setFormError(null);
    setStatus("idle");
  }

  if (status === "success") {
    const firstName = submittedName.trim().split(/\s+/)[0] || "there";

    return (
      <section
        className="animate-success-pop rounded-3xl border bg-card p-8 text-center shadow-feedback sm:p-10"
        aria-live="polite"
        aria-labelledby="success-title"
      >
        <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-success/15 text-success">
          <Check className="size-10" strokeWidth={2.25} aria-hidden="true" />
        </div>
        <h2 id="success-title" className="mt-7 font-serif text-4xl font-medium tracking-tight">
          Thank you, {firstName}!
        </h2>
        <p className="mx-auto mt-4 max-w-xs leading-7 text-muted-foreground">
          Your feedback has been sent successfully. We appreciate you taking the time to share it.
        </p>
        <button
          type="button"
          onClick={resetForm}
          className="mt-8 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20"
        >
          <MessageCircleHeart className="size-5" aria-hidden="true" />
          Share more feedback
        </button>
      </section>
    );
  }

  return (
    <section className="animate-fade-up rounded-3xl border bg-card p-6 shadow-feedback sm:p-8">
      <form onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
        <fieldset disabled={isSubmitting} className="space-y-5">
          <div>
            <label htmlFor="name" className="mb-2 block text-sm font-semibold">
              Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={100}
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              placeholder="Your name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
              className="h-12 w-full rounded-xl border bg-field px-4 text-base outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10 aria-invalid:border-destructive aria-invalid:ring-destructive/10"
            />
            {errors.name && (
              <p id="name-error" className="mt-2 text-sm text-destructive">
                {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-semibold">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              maxLength={255}
              value={values.email}
              onChange={(event) => updateField("email", event.target.value)}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className="h-12 w-full rounded-xl border bg-field px-4 text-base outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10 aria-invalid:border-destructive aria-invalid:ring-destructive/10"
            />
            {errors.email && (
              <p id="email-error" className="mt-2 text-sm text-destructive">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-4">
              <label htmlFor="feedback" className="block text-sm font-semibold">
                Feedback
              </label>
              <span className="text-xs tabular-nums text-muted-foreground">
                {values.feedback.length}/2000
              </span>
            </div>
            <textarea
              id="feedback"
              name="feedback"
              rows={5}
              maxLength={2000}
              value={values.feedback}
              onChange={(event) => updateField("feedback", event.target.value)}
              placeholder="Tell us what’s on your mind…"
              aria-invalid={Boolean(errors.feedback)}
              aria-describedby={errors.feedback ? "feedback-error" : undefined}
              className="min-h-36 w-full resize-y rounded-xl border bg-field px-4 py-3 text-base outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/10 aria-invalid:border-destructive aria-invalid:ring-destructive/10"
            />
            {errors.feedback && (
              <p id="feedback-error" className="mt-2 text-sm text-destructive">
                {errors.feedback}
              </p>
            )}
          </div>
        </fieldset>

        {formError && (
          <div role="alert" className="mt-5 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {formError}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary-strong focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/20 disabled:cursor-wait disabled:opacity-75"
        >
          {isSubmitting ? (
            <>
              <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
              <span>Sending your feedback…</span>
            </>
          ) : (
            <>
              <Send className="size-4" aria-hidden="true" />
              <span>Submit feedback</span>
            </>
          )}
        </button>
        <p className="mt-4 text-center text-xs text-muted-foreground" aria-live="polite">
          {isSubmitting ? "Please keep this page open while we send your feedback." : "All fields are required."}
        </p>
      </form>
    </section>
  );
}
