import {
  isEnquiryAcceptance,
  safeEnquiryErrors,
  safeRetryAfter,
  type EnquiryAcceptance,
  type EnquiryKind,
} from "./enquiryResponse";

export type EnquiryResult = EnquiryAcceptance | {
  accepted: false;
  message: string;
  errors: Record<string, string>;
};
const uncertain = "We could not confirm whether your enquiry was saved. Your details have been kept. Please contact us before submitting again to avoid duplicates.";

/** One attempt only. A network failure may occur after Django has saved a record. */
export async function submitEnquiry(
  path: string,
  data: object,
  kind: EnquiryKind,
): Promise<EnquiryResult> {
  try {
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(12_000),
    });
    const body: unknown = await response.json().catch(() => null);
    if (response.status === 201 && isEnquiryAcceptance(body, kind)) return body;

    const failure = (message: string, errors = {}): EnquiryResult => ({ accepted: false, message, errors });
    if (response.status === 400 || response.status === 422) {
      const errors = safeEnquiryErrors(
        body && typeof body === "object" ? (body as Record<string, unknown>).errors : null,
        Object.keys(data),
      );
      return failure(Object.values(errors)[0] || "Please check the required fields and try again.", errors);
    }
    if (response.status === 429) {
      const retry = safeRetryAfter(response.headers.get("Retry-After"));
      const wait = retry && /^\d+$/.test(retry) ? ` Please wait ${retry} seconds before trying again.` : " Please wait before trying again.";
      return failure("Too many enquiries have been submitted." + wait);
    }
    if (response.status === 413) return failure("Your enquiry is too large. Shorten your message and try again.");
    if (response.status === 415 || response.status === 405) return failure("This enquiry could not be submitted. Refresh the page or contact us for help.");
    if (response.status === 503) return failure("Enquiries are temporarily unavailable. Your details have been kept. Please contact us for help.");
    return failure(uncertain);
  } catch {
    return { accepted: false, message: uncertain, errors: {} };
  }
}

export const enquirySuccessMessage = (reference: string) =>
  `Thank you. Your enquiry has been saved. Reference: ${reference}.`;

export function focusEnquiryError(form: HTMLFormElement, errors: Record<string, string | undefined>) {
  const first = Object.keys(errors).find((key) => errors[key]);
  if (first && /^[a-zA-Z]+$/.test(first)) {
    // Allow React to re-enable the submitted fieldset before moving focus.
    requestAnimationFrame(() => form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus());
  }
}
