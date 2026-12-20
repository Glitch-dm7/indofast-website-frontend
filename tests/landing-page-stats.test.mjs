import "./helpers/next-imports.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const { getLandingPageStats, parseLandingPageStats } = await import("../lib/repositories/landingPage.ts");
const { Milestones } = await import("../app/sections/Hero.tsx");
const stats = {
  total_swaps: "82M+", vehicles_onboarded: "137K+", km_travelled: "2.4B+",
  swapping_stations: "2050+", co2_saved_metric_tons: "102K+",
};

test.beforeEach((t) => {
  const original = process.env.NEXT_PUBLIC_API_BASE_URL;
  process.env.NEXT_PUBLIC_API_BASE_URL = "http://127.0.0.1:8001";
  t.after(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
    else process.env.NEXT_PUBLIC_API_BASE_URL = original;
  });
});

test("all five display strings are required, non-empty, and at most 32 characters", () => {
  assert.deepEqual(parseLandingPageStats(stats), stats);
  for (const field of Object.keys(stats)) {
    for (const invalid of [undefined, null, 82, true, {}, [], "", " \n\t", "x".repeat(33)]) {
      assert.throws(() => parseLandingPageStats({ ...stats, [field]: invalid }), /Invalid landing-page statistics/);
    }
    assert.equal(parseLandingPageStats({ ...stats, [field]: "x".repeat(32) })[field], "x".repeat(32));
  }
  for (const invalid of [null, [], "82M+", 0]) assert.throws(() => parseLandingPageStats(invalid));
});

test("display values stay exact, including decimal points, suffixes and whitespace", () => {
  const exact = { ...stats, total_swaps: " 82.50M+ ", vehicles_onboarded: "Not a number" };
  assert.deepEqual(parseLandingPageStats(exact), exact);
  const html = renderToStaticMarkup(createElement(Milestones, { stats: exact }));
  for (const text of Object.values(exact)) assert.ok(html.includes(">" + text + "</h4>"));
  for (const label of ["Total Swaps", "Vehicles onboarded", "Km Travelled", "Swapping Stations", "Co2 saved (Metric Tons)"]) {
    assert.ok(html.includes(label));
  }
  assert.equal((html.match(/<h4 /g) || []).length, 5);
  assert.ok(!html.includes("framer-8zy2ra")); // No separately appended suffixes.
});

test("API strings are escaped text, never HTML", () => {
  const html = renderToStaticMarkup(createElement(Milestones, { stats: { ...stats, total_swaps: "<img src=x>" } }));
  assert.ok(html.includes("&lt;img src=x&gt;"));
  assert.ok(!html.includes("<img src=x>"));
});

test("loading and failed milestones show neutral accessible placeholders, not stale numbers", () => {
  for (const props of [{ loading: true }, { stats: null }]) {
    const html = renderToStaticMarkup(createElement(Milestones, props));
    assert.equal((html.match(/>—<\/h4>/g) || []).length, 5);
    assert.equal((html.match(/aria-label="Not available"/g) || []).length, 5);
    for (const text of Object.values(stats)) assert.ok(!html.includes(text));
    assert.ok(html.includes('role="region"'));
    assert.ok(html.includes(`aria-busy="${Boolean(props.loading)}"`));
  }
});

test("canonical request uses no-store, JSON negotiation, bounded timeout and no redirects", async (t) => {
  const timeout = t.mock.method(AbortSignal, "timeout");
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(String(url), "http://127.0.0.1:8001/apis/landing-page/stats/");
    assert.equal(options.cache, "no-store");
    assert.equal(options.redirect, "error");
    assert.deepEqual(options.headers, { Accept: "application/json" });
    assert.ok(options.signal instanceof AbortSignal);
    return Response.json(stats);
  });
  assert.deepEqual(await getLandingPageStats(), stats);
  assert.equal(timeout.mock.calls[0].arguments[0], 8_000);
  assert.equal(fetch.mock.callCount(), 1);
});

test("new requests see edits without process-level caching or stale fallbacks", async (t) => {
  let current = stats;
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(current));
  assert.equal((await getLandingPageStats()).total_swaps, "82M+");
  current = { ...stats, total_swaps: "83M+" };
  assert.equal((await getLandingPageStats()).total_swaps, "83M+");
  current = {};
  assert.equal(await getLandingPageStats(), null);
  assert.equal(fetch.mock.callCount(), 3);
});

test("missing or invalid origin returns a graceful failure without a request", async (t) => {
  t.mock.method(globalThis, "fetch", () => assert.fail("Invalid origin must not cause a request"));
  for (const value of [undefined, "", "invalid", "file:///tmp/mock", "https://example.test/apis/", "https://example.test/api/", "https://example.test?query=1", "https://example.test/#fragment", "https://user:pass@example.test"]) {
    if (value === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
    else process.env.NEXT_PUBLIC_API_BASE_URL = value;
    assert.equal(await getLandingPageStats(), null);
  }
});

test("404, upstream failures, malformed JSON and timeouts never escape the milestone boundary", async (t) => {
  const responses = [
    ...[201, 302, 404, 429, 500, 503].map((status) => () => new Response("private upstream content", { status })),
    () => new Response("invalid JSON"),
    () => Response.json({ ...stats, total_swaps: null }),
    () => { throw new DOMException("Timed out", "TimeoutError"); },
    () => { throw new TypeError("Network failure"); },
  ];
  for (const impl of responses) {
    const fetch = t.mock.method(globalThis, "fetch", impl);
    assert.equal(await getLandingPageStats(), null);
    assert.equal(fetch.mock.callCount(), 1);
    t.mock.restoreAll();
  }
});
