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
  const digits = data.phone.replace(/\D/g, "");
  if (
    data.phone.length > 32 ||
    !/^\+?[\d ()-]+$/.test(data.phone) ||
    digits.length < 7 ||
    digits.length > 15
  )
    errors.phone = "Enter a phone number with 7 to 15 digits.";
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
