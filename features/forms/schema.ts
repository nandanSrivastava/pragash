import { z } from "zod";

/**
 * Form definitions shared by the browser (field rendering, HTML validation)
 * and the API route (server-side validation with zod).
 */

export type FieldDef = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "textarea" | "file";
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  hint?: string;
  /** Grid span out of 6 on wide screens. */
  span?: 2 | 3 | 4 | 6;
  inputMode?: "numeric" | "tel" | "email" | "text";
  pattern?: string;
  min?: number;
  accept?: string;
  lang?: string;
};

export type FormKind = "contact" | "volunteer" | "donation";

/** Vercel refuses request bodies over 4.5 MB, so uploads stay under 4 MB (larger photos are shrunk in the browser first). */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const UPLOAD_TYPES = ["image/jpeg", "image/png"];

export const formFields: Record<FormKind, FieldDef[]> = {
  contact: [
    { name: "name", label: "Your name", required: true, autoComplete: "name", span: 3 },
    { name: "email", label: "Email", type: "email", required: true, autoComplete: "email", span: 3 },
    { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", inputMode: "tel", span: 3 },
    { name: "subject", label: "Subject", span: 3 },
    { name: "message", label: "Message", type: "textarea", required: true, span: 6 },
  ],
  volunteer: [
    { name: "name", label: "Your name", required: true, autoComplete: "name", span: 3 },
    { name: "phone", label: "Phone", type: "tel", required: true, autoComplete: "tel", inputMode: "tel", span: 3 },
    { name: "email", label: "Email", type: "email", required: true, autoComplete: "email", span: 3 },
    { name: "location", label: "Town or village", autoComplete: "address-level2", span: 3 },
    {
      name: "message",
      label: "How would you like to help?",
      type: "textarea",
      hint: "Planting, talking to students, photography, organising a workshop at your school…",
      span: 6,
    },
  ],
  donation: [
    { name: "name", label: "Full name", required: true, autoComplete: "name", span: 4 },
    { name: "amount", label: "Amount donated (₹)", type: "number", required: true, min: 100, inputMode: "numeric", span: 2 },
    { name: "email", label: "Email", type: "email", required: true, autoComplete: "email", span: 3 },
    { name: "phone", label: "Phone", type: "tel", required: true, autoComplete: "tel", inputMode: "tel", span: 3 },
    {
      name: "pan",
      label: "PAN",
      required: true,
      pattern: "[A-Za-z]{5}[0-9]{4}[A-Za-z]",
      placeholder: "ABCDE1234F",
      hint: "Needed for your 80G certificate (Form 10BE).",
      span: 3,
    },
    { name: "pin", label: "PIN code", required: true, autoComplete: "postal-code", inputMode: "numeric", pattern: "[0-9]{6}", span: 3 },
    { name: "address1", label: "Address line 1", required: true, autoComplete: "address-line1", span: 6 },
    { name: "address2", label: "Address line 2", autoComplete: "address-line2", span: 6 },
    { name: "city", label: "City", required: true, autoComplete: "address-level2", span: 2 },
    { name: "state", label: "State", required: true, autoComplete: "address-level1", span: 2 },
    { name: "country", label: "Country", required: true, autoComplete: "country-name", span: 2 },
    {
      name: "screenshot",
      label: "Payment screenshot",
      type: "file",
      required: true,
      accept: "image/jpeg,image/png",
      hint: "A JPG or PNG screenshot of the payment. Large photos are shrunk automatically.",
      span: 6,
    },
  ],
};

/* Control characters never belong in a form field: single-line fields lose them entirely
   (so nothing like "Bob\r\nBcc: …" can reach an email header) and multi-line fields keep
   only line breaks and tabs. */
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f-\u009f\u2028\u2029]+/g;
// eslint-disable-next-line no-control-regex
const CONTROL_EXCEPT_NEWLINE = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]+/g;
const line = (max: number) => z.string().max(max * 2).transform((s) => s.replace(CONTROL, " ").replace(/ {2,}/g, " ").trim()).pipe(z.string().max(max));
const text = (max: number) => z.string().max(max * 2).transform((s) => s.replace(CONTROL_EXCEPT_NEWLINE, "").replace(/\r\n?/g, "\n").trim()).pipe(z.string().max(max));

const name = line(120).pipe(z.string().min(2, "Enter your name."));
const email = z.string().trim().max(200).pipe(z.email("Enter a valid email address."));
const phone = z
  .string()
  .trim()
  .regex(/^[+0-9 ()-]{7,20}$/, "Enter a phone number with digits only.");
const optional = <T extends z.ZodTypeAny>(s: T) => s.optional().or(z.literal(""));

export const schemas = {
  contact: z.object({
    name,
    email,
    phone: optional(phone),
    subject: line(200).optional(),
    message: text(5000).pipe(z.string().min(5, "Write a short message.")),
  }),
  volunteer: z.object({
    name,
    email,
    phone,
    location: line(120).optional(),
    message: text(3000).optional(),
  }),
  donation: z.object({
    name,
    email,
    phone,
    amount: z.coerce.number({ message: "Enter the amount you donated." }).min(100, "The minimum is ₹100.").max(10_000_000),
    pan: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, "PAN has 10 characters, like ABCDE1234F."),
    pin: z.string().trim().regex(/^[0-9]{6}$/, "PIN code has 6 digits."),
    address1: line(200).pipe(z.string().min(3, "Enter your address.")),
    address2: line(200).optional(),
    city: line(80).pipe(z.string().min(2, "Enter your city.")),
    state: line(80).pipe(z.string().min(2, "Enter your state.")),
    country: line(80).pipe(z.string().min(2, "Enter your country.")),
  }),
} satisfies Record<FormKind, z.ZodTypeAny>;

/**
 * Where each form lands in the Google Sheet: one tab per form, one row per submission.
 * "received" and "status" are filled by the server; the rest are form fields (or "screenshot",
 * the Drive link). scripts/google-setup.ts writes these labels as each tab's header row.
 */
export const sheetTabs: Record<FormKind, { tab: string; columns: { key: string; label: string }[] }> = {
  contact: {
    tab: "Messages",
    columns: [
      { key: "received", label: "Received (IST)" },
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "subject", label: "Subject" },
      { key: "message", label: "Message" },
      { key: "status", label: "Status" },
    ],
  },
  volunteer: {
    tab: "Volunteers",
    columns: [
      { key: "received", label: "Received (IST)" },
      { key: "name", label: "Name" },
      { key: "phone", label: "Phone" },
      { key: "email", label: "Email" },
      { key: "location", label: "Town or village" },
      { key: "message", label: "How they'd like to help" },
      { key: "status", label: "Status" },
    ],
  },
  donation: {
    tab: "Donations",
    columns: [
      { key: "received", label: "Received (IST)" },
      { key: "name", label: "Name" },
      { key: "amount", label: "Amount (₹)" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "pan", label: "PAN" },
      { key: "address1", label: "Address line 1" },
      { key: "address2", label: "Address line 2" },
      { key: "city", label: "City" },
      { key: "state", label: "State" },
      { key: "pin", label: "PIN code" },
      { key: "country", label: "Country" },
      { key: "screenshot", label: "Payment screenshot" },
      { key: "status", label: "Receipt sent?" },
    ],
  },
};
