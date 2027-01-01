import { z } from "zod";

export const email = z.string().trim().min(1, "Enter your email").email("Enter a valid email address");

export const schemas = {
  login: z.object({ email, password: z.string().min(1, "Enter your password") }),
  register: z
    .object({ name: z.string().trim().min(2, "Enter your name").max(80), email, password: z.string().min(8, "Use at least 8 characters"), confirm: z.string() })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords don't match" }),
  forgot: z.object({ email }),
};

export type Values = { name?: string; email: string; password?: string; confirm?: string };

export const STRENGTH = [
  { label: "Enter a password", color: "bg-warning" },
  { label: "Too weak", color: "bg-expense" },
  { label: "Fair", color: "bg-warning" },
  { label: "Good", color: "bg-lime-500" },
  { label: "Strong", color: "bg-income" },
];
