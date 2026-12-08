import { parseEnquiry, validate, type Enquiry } from "../contactus/enquiry";

export type CareerEnquiry = Enquiry & { name: string };
export function parseCareer(body: unknown): CareerEnquiry | null {
  if (!body || typeof body !== "object") return null;
  const raw = body as Record<string, unknown>;
  const enquiry = parseEnquiry({ ...raw, phone: raw.phone ?? "" });
  if (!enquiry || typeof raw.name !== "string") return null;
  return { ...enquiry, name: raw.name.trim() };
}
export function careerErrors(enquiry: CareerEnquiry) {
  const errors = validate(enquiry);
  if (!enquiry.phone) delete errors.phone;
  return {
    ...(!enquiry.name || enquiry.name.length > 100
      ? { name: "Enter your name (up to 100 characters)." }
      : {}),
    ...errors,
  };
}
