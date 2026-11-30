import { z } from "zod";

export const feedbackSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Please enter your name.")
    .max(100, "Please keep your name under 100 characters."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your email address.")
    .max(255, "Please keep your email address under 255 characters.")
    .email("Please enter a valid email address."),
  feedback: z
    .string()
    .trim()
    .min(1, "Please share your feedback.")
    .max(2000, "Please keep your feedback under 2,000 characters."),
});

export type FeedbackValues = z.infer<typeof feedbackSchema>;
