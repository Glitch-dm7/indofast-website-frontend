import { parseEnquiry, validate } from "../contactus/enquiry";
export const documents = [
  "Registration",
  "Fitness",
  "Insurance",
  "License",
  "Permit",
] as const;
export function manufactureDateError(value: unknown): string | undefined {
  if (typeof value !== "string" || !/^\d{4}-\d\d-\d\d$/.test(value) ||
    !Number.isFinite(Date.parse(value)) || value.startsWith("0000") ||
    new Date(value).toISOString().slice(0, 10) !== value) {
    return "Enter a complete, valid manufacture date.";
  }
  if (value > new Date().toISOString().slice(0, 10)) {
    return "The manufacture date cannot be in the future.";
  }
}
export function parseRetrofit(body: unknown) {
  const contact = parseEnquiry(body);
  if (!contact || Object.keys(validate(contact)).length) return null;
  const {
    name,
    city,
    model = "",
    manufactured,
    wheels,
    documents: checks,
  } = body as Record<string, unknown>;
  if (
    typeof name !== "string" ||
    !name.trim() ||
    name.trim().length > 100 ||
    typeof city !== "string" ||
    !city.trim() ||
    city.trim().length > 100 ||
    typeof model !== "string" ||
    model.trim().length > 100
  )
    return null;
  if (
    typeof manufactured !== "string" || manufactureDateError(manufactured)
  )
    return null;
  if (
    (wheels !== 2 && wheels !== 3) ||
    !Array.isArray(checks) ||
    checks.length !== documents.length ||
    !documents.every((x) => checks.includes(x))
  )
    return null;
  return {
    ...contact,
    name: name.trim(),
    city: city.trim(),
    model: model.trim(),
    manufactured,
    wheels,
    documents,
  };
}
