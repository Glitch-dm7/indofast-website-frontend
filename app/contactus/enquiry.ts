import { phoneErrorMessage } from "../shared/phone";

export interface Enquiry {
  email: string;
  phone: string;
  message: string;
}
export type Errors = Partial<Record<keyof Enquiry, string>>;
export function validate(data: Enquiry): Errors {
  const errors: Errors = {};
  if (
    data.email.length > 254 ||
    !/^\S+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
    data.email.split("@").length !== 2
  )
    errors.email = "Enter a valid email address.";
  if (!/^[0-9]{7,10}$/.test(data.phone)) errors.phone = phoneErrorMessage;
  if (data.message.length > 2000)
    errors.message = "Keep your comment under 2,001 characters.";
  return errors;
}
export function parseEnquiry(body: unknown): Enquiry | null {
  if (!body || typeof body !== "object") return null;
  const { email, phone, message = "" } = body as Record<string, unknown>;
  if (
    typeof email !== "string" ||
    typeof phone !== "string" ||
    typeof message !== "string"
  )
    return null;
  return { email: email.trim(), phone: phone.trim(), message: message.trim() };
}
