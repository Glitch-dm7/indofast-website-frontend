import { parseEnquiry, validate } from "../contactus/enquiry";
export const documents = [
  "Registration",
  "Fitness",
  "Insurance",
  "License",
  "Permit",
] as const;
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
    name.length > 100 ||
    typeof city !== "string" ||
    !city.trim() ||
    city.length > 100 ||
    typeof model !== "string" ||
    model.length > 100
  )
    return null;
  if (
    typeof manufactured !== "string" ||
    !/^\d{4}-\d\d-\d\d$/.test(manufactured) ||
    !Number.isFinite(Date.parse(manufactured)) ||
    new Date(manufactured).toISOString().slice(0, 10) !== manufactured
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
