const reject = (status: number) =>
  Response.json({ accepted: false }, { status });
const limit = 16384;
export async function deliver(
  request: Request,
  endpoint: string | undefined,
  parseEnquiry: (body: unknown) => unknown,
) {
  if (
    request.headers.get("content-type")?.split(";")[0].trim() !==
    "application/json"
  )
    return reject(415);
  const reader = request.body?.getReader();
  if (!reader) return reject(400);
  let enquiry;
  try {
    const decoder = new TextDecoder();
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
  if (!enquiry) return reject(422);

  if (!endpoint) return reject(503);
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:") return reject(503);
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(enquiry),
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return reject(502);
    return Response.json({ accepted: true }, { status: 202 });
  } catch {
    return reject(502);
  }
}
