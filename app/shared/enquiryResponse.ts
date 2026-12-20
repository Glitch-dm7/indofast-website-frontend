import { phoneErrorMessage } from "./phone";

export type EnquiryKind = "CONTACT" | "JOIN" | "RETROFIT" | "CAREER";
export interface EnquiryAcceptance {
  accepted: true;
  reference: string;
}

export function isEnquiryAcceptance(
  value: unknown,
  kind: EnquiryKind,
): value is EnquiryAcceptance {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return data.accepted === true && typeof data.reference === "string" &&
    new RegExp(`^${kind}-[A-F0-9]{32}$`, "i").test(data.reference);
}

// Never display arbitrary upstream error bodies, submitted values or HTML.
export const enquiryFieldMessages: Record<string, string> = {
  name: "Enter a valid name.",
  email: "Enter a valid email address.",
  phone: phoneErrorMessage,
  message: "Keep your message to 2,000 characters or fewer.",
  partner: "Select a valid partner type.",
  company: "Enter a valid company or business name.",
  country: "Enter a valid country.",
  city: "Enter a valid city.",
  wheels: "Select a valid vehicle type.",
  oem: "Select an OEM for your vehicle type.",
  count: "Enter a whole vehicle count of zero or more, or leave it empty.",
  vehicle: "Select a valid vehicle type.",
  businessOwner: "Select whether you operate a business.",
  business: "Enter your business type, even if you do not currently own a business.",
  space: "Select whether commercial space is available.",
  investment: "Select valid investment ranges without duplicates.",
  launch: "Select a valid launch timeframe.",
  model: "Keep the vehicle make/model to 100 characters or fewer.",
  manufactured: "Enter a complete, valid manufacture date that is not in the future.",
  documents: "Confirm all five documents.",
};

export function safeEnquiryErrors(value: unknown, allowed: readonly string[]): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.keys(value).filter((key) => allowed.includes(key) && Object.hasOwn(enquiryFieldMessages, key))
      .map((key) => [key, enquiryFieldMessages[key]]),
  );
}

export function safeRetryAfter(value: string | null): string | undefined {
  if (!value) return undefined;
  if (/^\d{1,10}$/.test(value)) return value;
  if (/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/.test(value) && Number.isFinite(Date.parse(value))) return value;
  return undefined;
}
