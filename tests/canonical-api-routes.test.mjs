import "./helpers/next-imports.mjs";
import assert from "node:assert/strict";
import test from "node:test";

const { API_ROUTES } = await import("../lib/constants/apiRoutes.ts");
const { getCatalog, getVehicle } = await import("../app/vehicles/repository.ts");
const { deliver } = await import("../app/api/deliver.ts");
const { submitEnquiry } = await import("../app/shared/submitEnquiry.ts");
const { POST: contact } = await import("../app/api/contact/route.ts");
const { POST: join } = await import("../app/api/join/route.ts");
const { POST: retrofit } = await import("../app/api/retrofit/route.ts");
const { POST: career } = await import("../app/api/career/route.ts");

const origin = "https://example.test";
const details = { email: "visitor@example.com", phone: "9876543210", message: "Mock submission" };
const request = (route, data, overrides = {}) => new Request(`https://frontend.test/api/${route}`, {
  method: "POST", headers: { "Content-Type": "application/json", Cookie: "private-cookie", Authorization: "private-token" },
  body: JSON.stringify(data), ...overrides,
});
const reference = (kind) => `${kind}-${"A1".repeat(16)}`;
const variants = [
  ["CONTACT", "contact", contact, details],
  ["JOIN", "join", join, { ...details, partner: "Individuals", name: "Visitor", city: "Bengaluru", wheels: "2 Wheeler", oem: "Ampere", count: "0" }],
  ["JOIN", "join", join, { ...details, partner: "Fleet", name: "Visitor", company: "Fleet Co", country: "India", city: "", vehicle: "eBike", count: "" }],
  ["JOIN", "join", join, { ...details, partner: "Franchise", name: "Visitor", company: "Business Co", country: "India", city: "", businessOwner: "No", business: "Retail", space: "Yes", investment: ["₹10–25 lakhs"], launch: "Immediately" }],
  ["RETROFIT", "retrofit", retrofit, { ...details, name: "Visitor", city: "Bengaluru", model: "Honda Activa", manufactured: "2020-01-02", wheels: 2, documents: ["Registration", "Fitness", "Insurance", "License", "Permit"] }],
  ["CAREER", "career", career, { name: "Candidate", email: details.email, phone: "", message: "" }],
];
test.beforeEach((t) => {
  const original = process.env.NEXT_PUBLIC_API_BASE_URL;
  process.env.NEXT_PUBLIC_API_BASE_URL = origin;
  t.after(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
    else process.env.NEXT_PUBLIC_API_BASE_URL = original;
  });
});

test("vehicle requests use canonical centralized URLs with encoded slugs", async (t) => {
  assert.equal(API_ROUTES.VEHICLES.GET_VEHICLES, "/apis/vehicles/");
  const slug = "model/name ?#%";
  const encoded = "/apis/vehicles/model%2Fname%20%3F%23%25/";
  assert.equal(API_ROUTES.VEHICLES.GET_VEHICLE(slug), encoded);
  const calls = [];
  const timeout = t.mock.method(AbortSignal, "timeout");
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push(String(url));
    assert.equal(options.cache, "no-store");
    assert.equal(options.redirect, "error");
    assert.deepEqual(options.headers, { Accept: "application/json" });
    assert.ok(options.signal instanceof AbortSignal);
    return String(url).endsWith(encoded) ? new Response(null, { status: 404 }) : Response.json({ items: [] });
  });
  const data = await getCatalog();
  assert.deepEqual(data.items, []);
  assert.equal(data.categories.length, 5);
  assert.equal(await getVehicle(slug), null);
  assert.deepEqual(calls, [origin + "/apis/vehicles/", origin + encoded]);
  assert.equal(timeout.mock.calls[0].arguments[0], 10_000);
});

test("only genuine vehicle detail 404s are missing records; upstream and config errors stay errors", async (t) => {
  for (const status of [400, 401, 429, 500, 503]) {
    t.mock.method(globalThis, "fetch", () => new Response(null, { status }));
    await assert.rejects(getVehicle("unknown"), new RegExp(`HTTP ${status}`));
    t.mock.restoreAll();
  }
  t.mock.method(globalThis, "fetch", () => Response.json({}));
  await assert.rejects(getVehicle("unknown"), /invalid response/);
  await assert.rejects(getCatalog(), /invalid response/);
  t.mock.restoreAll();
  t.mock.method(globalThis, "fetch", () => assert.fail("Missing base must not cause a request"));
  delete process.env.NEXT_PUBLIC_API_BASE_URL;
  await assert.rejects(getCatalog(), /NEXT_PUBLIC_API_BASE_URL/);
});

for (const [kind, route, handler, data] of variants) {
  test(`${route} ${data.partner ?? ""}: Next.js /api/ forwards JSON only to Django /apis/`, async (t) => {
    const timeout = t.mock.method(AbortSignal, "timeout");
    const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
      assert.equal(String(url), `${origin}/apis/enquiries/${route}/`);
      assert.equal(API_ROUTES.ENQUIRIES[`SUBMIT_${kind}`], `/apis/enquiries/${route}/`);
      assert.equal(options.method, "POST");
      assert.equal(options.cache, "no-store");
      assert.equal(options.redirect, "error");
      assert.deepEqual(options.headers, { "Content-Type": "application/json" });
      assert.deepEqual(JSON.parse(options.body), data);
      return Response.json({ accepted: true, reference: reference(kind) }, { status: 201 });
    });
    const response = await handler(request(route, data));
    assert.equal(response.status, 201);
    assert.deepEqual(await response.json(), { accepted: true, reference: reference(kind) });
    assert.equal(fetch.mock.callCount(), 1);
    assert.equal(timeout.mock.calls[0].arguments[0], 8_000);
  });
}

test("forwarders require 201 plus a valid matching reference and never retry uncertain responses", async (t) => {
  for (const impl of [
    () => Response.json({ accepted: true, reference: reference("CONTACT") }),
    () => Response.json({ accepted: true }, { status: 201 }),
    () => Response.json({ accepted: true, reference: reference("JOIN") }, { status: 201 }),
    () => Response.json({ accepted: false, reference: reference("CONTACT") }, { status: 201 }),
    () => new Response("invalid JSON", { status: 201 }),
    () => { throw new DOMException("Timed out", "TimeoutError"); },
  ]) {
    const fetch = t.mock.method(globalThis, "fetch", impl);
    assert.equal((await contact(request("contact", details))).status, 502);
    assert.equal(fetch.mock.callCount(), 1);
    t.mock.restoreAll();
  }
});

test("validation, 16 KB, JSON-only, method and configuration guards precede upstream calls", async (t) => {
  t.mock.method(globalThis, "fetch", () => assert.fail("Invalid requests must not be forwarded"));
  assert.equal((await contact(request("contact", { ...details, email: "invalid" }))).status, 400);
  assert.equal((await contact(request("contact", {}, { body: "{" }))).status, 400);
  assert.equal((await contact(request("contact", { message: "x".repeat(16384) }))).status, 413);
  assert.equal((await contact(request("contact", details, { headers: { "Content-Type": "text/plain" } }))).status, 415);
  assert.equal((await deliver(new Request("https://frontend.test/api/contact"), API_ROUTES.ENQUIRIES.SUBMIT_CONTACT, () => details, "CONTACT")).status, 405);
  assert.equal((await deliver(request("contact", details), "/api/contact", () => details, "CONTACT")).status, 503);
  for (const base of ["", "https://example.test/apis/", "https://example.test/api/"]) {
    process.env.NEXT_PUBLIC_API_BASE_URL = base;
    assert.equal((await contact(request("contact", details))).status, 503);
  }
});

test("safe validation and throttling feedback are preserved, not raw upstream errors", async (t) => {
  t.mock.method(globalThis, "fetch", () => Response.json({ email: ["private submitted value"], internal: "private traceback" }, { status: 400 }));
  const validation = await contact(request("contact", details));
  assert.equal(validation.status, 400);
  const body = await validation.json();
  assert.deepEqual(Object.keys(body.errors), ["email"]);
  assert.ok(!JSON.stringify(body).includes("private"));
  t.mock.restoreAll();
  t.mock.method(globalThis, "fetch", () => new Response("private content", { status: 429, headers: { "Retry-After": "60" } }));
  const throttled = await contact(request("contact", details));
  assert.equal(throttled.status, 429);
  assert.equal(throttled.headers.get("Retry-After"), "60");
  assert.ok(!(await throttled.text()).includes("private"));
});

test("browser still posts to /api/, keeps failures uncertain and makes only one attempt", async (t) => {
  for (const [kind, route, , data] of variants) {
    const fetch = t.mock.method(globalThis, "fetch", async (url) => {
      assert.equal(url, `/api/${route}`);
      return Response.json({ accepted: true, reference: reference(kind) }, { status: 201 });
    });
    assert.equal((await submitEnquiry(`/api/${route}`, data, kind)).accepted, true);
    assert.equal(fetch.mock.callCount(), 1);
    t.mock.restoreAll();
  }
  const fetch = t.mock.method(globalThis, "fetch", () => { throw new Error("Network failure"); });
  const result = await submitEnquiry("/api/contact", details, "CONTACT");
  assert.equal(result.accepted, false);
  assert.match(result.message, /details have been kept.*avoid duplicates/);
  assert.equal(fetch.mock.callCount(), 1);
});
