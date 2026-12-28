import { z } from "zod";
export const profileSchema = z.object({
  age: z
    .string()
    .trim()
    .min(1, "Age is required.")
    .regex(/^\d+$/, "Enter age as a whole number.")
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(16, "Age must be at least 16")
        .max(110, "Age cannot be over 110."),
    ),
  monthlyIncome: z
    .string()
    .trim()
    .min(1, "Monthly income is required.")
    .regex(
      /^\d+(?:\.\d{1,2})?$/,
      "Enter a valid USD amount with up to two decimal places.",
    )
    .transform(Number)
    .pipe(z.number().finite().min(0, "Income cannot be negative.")),
});

export type ProfileFormInput = z.input<typeof profileSchema>;
export type ProfileFormValues = z.output<typeof profileSchema>;
