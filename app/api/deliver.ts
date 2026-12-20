import { isEnquiryAcceptance, safeEnquiryErrors, safeRetryAfter, type EnquiryKind } from "../shared/enquiryResponse";
import { API_ROUTES } from "../../lib/constants/apiRoutes";

const reject = (status: number, errors = {}, headers?: HeadersInit) =>
  Response.json({ accepted: false, errors }, { status, headers });
const limit = 16384;
export async function deliver(
  request: Request,
  endpoint: string,
  parseEnquiry: (body: unknown) => object | null,
  kind: EnquiryKind,
) {
  if (request.method !== "POST") return reject(405, {}, { Allow: "POST" });
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return reject(415);
  const reader = request.body?.getReader();
  if (!reader) return reject(400);
  let enquiry: object | null;
  try {
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let text = "",
      bytes = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        void reader.cancel().catch(() => {});
        return reject(413);
      }
      text += decoder.decode(value, { stream: true });
    }
    enquiry = parseEnquiry(JSON.parse(text + decoder.decode()));
  } catch {
    return reject(400);
  } finally {
    reader.releaseLock();
  }
  if (!enquiry) return reject(400);

  const baseURL = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  if (!baseURL) return reject(503);
  let url: URL;
  try {
    const base = new URL(baseURL);
    const localHTTP = base.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
    if ((base.protocol !== "https:" && !localHTTP) || base.username || base.password ||
      base.search || base.hash || base.pathname !== "/") return reject(503);
    // Paths come from constants, never a Next.js forwarding route or user input.
    if (endpoint !== API_ROUTES.ENQUIRIES[`SUBMIT_${kind}`]) return reject(503);
    url = new URL(endpoint, base);
  } catch {
    return reject(503);
  }
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (response.status === 429) {
      const retry = safeRetryAfter(response.headers.get("Retry-After"));
      return reject(429, {}, retry ? { "Retry-After": retry } : undefined);
    }
    if ([413, 415, 405].includes(response.status)) return reject(response.status);
    if (response.status === 400) {
      const data: unknown = await response.json().catch(() => null);
      return reject(400, safeEnquiryErrors(data, Object.keys(enquiry)));
    }
    if (response.status !== 201) return reject(502);
    const data: unknown = await response.json();
    if (!isEnquiryAcceptance(data, kind)) return reject(502);
    return Response.json({ accepted: true, reference: data.reference }, { status: 201 });
  } catch {
    return reject(502);
  }
}
