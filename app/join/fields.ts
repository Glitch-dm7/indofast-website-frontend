import { validate } from "../contactus/enquiry";
export const partners = ["Individuals", "Fleet", "Franchise"] as const;
export type Partner = (typeof partners)[number];
type Kind =
  | "text"
  | "email"
  | "tel"
  | "number"
  | "select"
  | "radio"
  | "checks"
  | "textarea";
export interface Field {
  name: string;
  label: string;
  kind: Kind;
  icon: string;
  required?: boolean;
  options?: readonly string[];
}
const field = (
  name: string,
  label: string,
  kind: Kind,
  icon: string,
  required = false,
  options?: readonly string[],
): Field => ({ name, label, kind, icon, required, options });
const makers = {
  two: [
    "Ampere",
    "Bgauss",
    "Bounce",
    "eSprinto",
    "Fujiyama",
    "Green Tiger",
    "Hero Electric",
    "MotoVolt",
    "NXT",
    "Odysse",
    "OSM",
    "Quantum",
    "Shema Electric",
    "Vegh",
    "Warivo",
  ],
  three: ["OSM", "PVPL", "Jeeva Retrofit", "Piaggio"],
};
export function fieldsFor(partner: Partner, wheels: string): Field[] {
  const fields = [field("name", "Full Name", "text", "name", true)];
  if (partner !== "Individuals")
    fields.push(
      field(
        "company",
        partner === "Fleet" ? "Company Name" : "Business Name",
        "text",
        "name",
        true,
      ),
    );
  fields.push(
    field("email", "person@mail.com", "email", "email", true),
    field("phone", "9876543210", "tel", "phone", true),
  );
  if (partner !== "Individuals")
    fields.push(field("country", "Country Name", "text", "city", true));
  fields.push(
    field(
      "city",
      partner === "Franchise" ? "City of Interest" : "City Name",
      "text",
      "city",
      partner === "Individuals",
    ),
  );
  if (partner === "Individuals")
    fields.push(
      field("wheels", "Select the type of vehicle", "radio", "vehicle", true, [
        "2 Wheeler",
        "3 Wheeler",
      ]),
      field(
        "oem",
        "Select OEM Partner",
        "select",
        "vehicle",
        true,
        wheels === "3 Wheeler" ? makers.three : makers.two,
      ),
    );
  if (partner === "Fleet")
    fields.push(
      field("vehicle", "Select Vehicle Type", "select", "vehicle", true, [
        "eBike",
        "eAuto",
        "eLoader",
      ]),
    );
  if (partner === "Franchise")
    fields.push(
      field(
        "businessOwner",
        "Do you currently operate a business in the EV or automotive space?",
        "radio",
        "vehicle",
        true,
        ["Yes", "No"],
      ),
      field("business", "Enter Business Type", "text", "name", true),
      field(
        "space",
        "Do you have access to commercial space or land for station setup?",
        "radio",
        "city",
        true,
        ["Yes", "No"],
      ),
      field(
        "investment",
        "Preferred investment range",
        "checks",
        "count",
        false,
        ["₹10–25 lakhs", "₹25–50 lakhs", "₹50+ lakhs"],
      ),
      field(
        "launch",
        "How soon are you looking to start?",
        "radio",
        "count",
        true,
        ["Immediately", "1–3 months", "3–6 months", "Later"],
      ),
    );
  else
    fields.push(field("count", "Select Number of Vehicles", "number", "count"));
  fields.push(
    field("message", "Type your message here...", "textarea", "message"),
  );
  return fields;
}
export function parseJoin(body: unknown) {
  if (!body || typeof body !== "object") return null;
  const raw = body as Record<string, unknown>,
    partner = partners.find((p) => p === raw.partner);
  if (!partner) return null;
  const data: Record<string, string | string[]> = { partner };
  for (const f of fieldsFor(partner, String(raw.wheels))) {
    if (f.kind === "checks") {
      const a = raw[f.name] ?? [];
      if (
        !Array.isArray(a) ||
        a.length > (f.options?.length ?? 0) ||
        !a.every((v) => typeof v === "string" && f.options?.includes(v)) ||
        new Set(a).size !== a.length
      )
        return null;
      data[f.name] = a;
      continue;
    }
    const input = raw[f.name] ?? "";
    const value = f.kind === "number" && typeof input === "number" && Number.isSafeInteger(input) && input >= 0
      ? String(input) : input;
    if (typeof value !== "string") return null;
    const text = value.trim();
    if (
      (!text && f.required) ||
      text.length > (f.kind === "textarea" ? 2000 : 254)
    )
      return null;
    if (text && f.options && !f.options.includes(text)) return null;
    if (
      text &&
      f.kind === "number" &&
      (!/^\d+$/.test(text) || !Number.isSafeInteger(Number(text)))
    )
      return null;
    data[f.name] = text;
  }
  const errors = validate({
    email: String(data.email),
    phone: String(data.phone),
    message: String(data.message),
  });
  return Object.keys(errors).length ? null : data;
}
