import "./helpers/next-imports.mjs";
import "./helpers/css-modules.mjs";
import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const { API_ROUTES } = await import("../lib/constants/apiRoutes.ts");
const { parseLeadership } = await import("../app/about/leaders.ts");
const { getLeadership } = await import("../lib/repositories/leadership.ts");
const { Leadership, LeadershipContent, LeadershipProfiles } = await import("../app/about/sections/Leadership.tsx");
const empty = { board_of_directors: [], key_portfolios: [], heads_of_departments: [] };
const person = {
  id: 24, name: "Example Leader", role: "Executive Director — Energy & Mobility",
  photo: "https://media.example.test/leadership/portrait.webp", position: "46.2% 17.8%",
  linkedin: "https://www.linkedin.com/in/example-leader/?source=website", bio: "A plain-text biography.\nSecond paragraph.",
};
const groups = {
  board_of_directors: [person, { ...person, id: 2, name: "Another Leader", bio: "", linkedin: "" }],
  key_portfolios: [{ ...person, id: 71 }],
  heads_of_departments: [{ ...person, id: 6, position: "center", bio: "", linkedin: "" }],
};
const withPerson = (changes) => ({ ...empty, board_of_directors: [{ ...person, ...changes }] });
const markup = (props) => renderToStaticMarkup(createElement(LeadershipProfiles, props));

test.beforeEach((t) => {
  const original = process.env.NEXT_PUBLIC_API_BASE_URL;
  process.env.NEXT_PUBLIC_API_BASE_URL = "http://127.0.0.1:8001";
  t.mock.method(globalThis, "fetch", () => assert.fail("Tests must never call a live backend"));
  t.after(() => {
    if (original === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
    else process.env.NEXT_PUBLIC_API_BASE_URL = original;
  });
});

test("all groups remain in the model; backend order, display text, crops and optional empty strings stay exact", () => {
  assert.deepEqual(parseLeadership(empty), empty);
  assert.deepEqual(parseLeadership(groups), groups);
  const exact = withPerson({ name: "  Dr. Asha O’Neil 李  ", role: "A".repeat(200), bio: "", linkedin: "" });
  assert.deepEqual(parseLeadership(exact), exact);
  assert.deepEqual(parseLeadership(groups).board_of_directors.map(({ id }) => id), [24, 2]);
});

test("malformed roots, missing groups and non-array groups reject the entire response", () => {
  for (const invalid of [null, undefined, [], 0, "leadership", {}, { results: groups }]) {
    assert.throws(() => parseLeadership(invalid), /Invalid About Us leadership response/);
  }
  for (const key of Object.keys(empty)) {
    for (const invalid of [undefined, null, {}, "", 3]) {
      assert.throws(() => parseLeadership({ ...empty, [key]: invalid }));
    }
    assert.throws(() => parseLeadership({ ...empty, [key]: [null] }));
  }
});

test("positive safe integer IDs and required string fields are validated without silently dropping people", () => {
  for (const id of [undefined, null, "1", 0, -1, 1.5, Number.MAX_SAFE_INTEGER + 1, NaN, Infinity]) {
    assert.throws(() => parseLeadership(withPerson({ id })));
  }
  for (const key of ["name", "role", "photo", "position", "linkedin", "bio"]) {
    for (const invalid of [undefined, null, 1, true, [], {}]) {
      assert.throws(() => parseLeadership(withPerson({ [key]: invalid })));
    }
  }
  for (const key of ["name", "role"]) {
    for (const invalid of ["", " \n\t"]) assert.throws(() => parseLeadership(withPerson({ [key]: invalid })));
  }
  assert.throws(() => parseLeadership({ ...empty, board_of_directors: [person, person] }));
  assert.throws(() => parseLeadership({ ...empty, board_of_directors: [person], key_portfolios: [person] }));
});

test("portraits require absolute HTTP(S) URLs without credentials, repairs or control characters", () => {
  for (const photo of ["http://localhost:8001/media/portrait.webp", "https://cdn.example.test/a%20b.jpg?version=2", "https://例子.test/人像.webp"]) {
    assert.equal(parseLeadership(withPerson({ photo })).board_of_directors[0].photo, photo);
  }
  for (const photo of ["", "/media/portrait.webp", "//media.example.test/a.jpg", "https:example.test/a.jpg", "https:///example.test/a.jpg", "javascript:alert(1)", "data:image/png;base64,AAAA", "file:///photo.jpg", "ftp://example.test/a.jpg", "https://user:pass@example.test/a.jpg", "https://@example.test/a.jpg", "https://example.test/a b.jpg", "https://example.test/\nportrait.jpg", "https://example.test\\@evil.test/a.jpg", " https://example.test/a.jpg", "http://"]) {
    assert.throws(() => parseLeadership(withPerson({ photo })), photo);
  }
});

test("LinkedIn matches Admin's optional HTTPS linkedin.com/www.linkedin.com policy", () => {
  for (const linkedin of ["", "https://linkedin.com/in/a", "https://www.linkedin.com:443/in/a?source=website"]) {
    assert.equal(parseLeadership(withPerson({ linkedin })).board_of_directors[0].linkedin, linkedin);
  }
  for (const linkedin of [" ", "http://www.linkedin.com/in/a", "https://in.linkedin.com/in/a", "https://linkedin.com.evil.test/in/a", "https://evillinkedin.com/in/a", "https://linkedin.com@evil.test/in/a", "https://user@www.linkedin.com/in/a", "https://@www.linkedin.com/in/a", "https://www.linkedin.com:8443/in/a", "//www.linkedin.com/in/a", "javascript:alert(1)", "https://www.linkedin.com/\nin/a"]) {
    assert.throws(() => parseLeadership(withPerson({ linkedin })), linkedin);
  }
});

test("object-position matches Admin: center or two bounded percentages, never arbitrary CSS", () => {
  for (const position of ["center", "0% 100%", "100.0000% 0.0001%", "46.2% 17.8%", "001% 099.5%"]) {
    assert.equal(parseLeadership(withPerson({ position })).board_of_directors[0].position, position);
  }
  for (const position of ["", " center ", "left top", "50%", "-1% 50%", "101% 50%", "50% 100.0001%", ".5% 50%", "50.12345% 0%", "0px 0px", "50%  50%", "50% 50%\n", "center; color:red", "url(https://evil.test)", "calc(50% - 1px) center", "var(--position)", "inherit", "٥٠% ٥٠%", "५०% ५०%"]) {
    assert.throws(() => parseLeadership(withPerson({ position })), position);
  }
});

test("all original headings, grids and card text render in backend order with stable ID keys", () => {
  const html = markup({ groups });
  for (const heading of ["Board of Directors", "Key Portfolios", "Head of Departments"]) assert.ok(html.includes(heading));
  for (const grid of ["board-grid", "portfolios-grid", "departments-grid"]) assert.ok(html.includes(`class="${grid}"`));
  assert.ok(html.indexOf(">Example Leader</h3>") < html.indexOf(">Another Leader</h3>"));
  assert.ok(html.includes('object-position:46.2% 17.8%'));
  assert.equal((html.match(/data-motion="leader-biography"/g) || []).length, 4);
  assert.equal((html.match(/aria-label="Biography of /g) || []).length, 2);
  assert.equal((html.match(/target="_blank"/g) || []).length, 2);
  assert.ok(html.includes('rel="noopener noreferrer"'));
  const tree = LeadershipProfiles({ groups });
  const boardCards = tree.props.children[1][0].props.children[1].props.children;
  assert.deepEqual(boardCards.map(({ key }) => key), ["24", "2"]);
});

test("display content is escaped plain text, not interpreted HTML", () => {
  const html = markup({ groups: parseLeadership(withPerson({ name: "<img src=x onerror=alert(1)>", role: "<b>Role</b>", bio: "<script>alert(1)</script>" })) });
  for (const escaped of ["&lt;img src=x onerror=alert(1)&gt;", "&lt;b&gt;Role&lt;/b&gt;", "&lt;script&gt;alert(1)&lt;/script&gt;"]) assert.ok(html.includes(escaped));
  assert.ok(!html.includes("<script>"));
  assert.ok(!html.includes("<b>Role</b>"));
});

test("genuinely empty groups hide their headings; all-empty and failures show distinct neutral states", () => {
  const single = markup({ groups: { ...empty, key_portfolios: [person] } });
  assert.ok(single.includes("Key Portfolios"));
  assert.ok(!single.includes("Board of Directors"));
  assert.ok(!single.includes("Head of Departments"));
  const blank = markup({ groups: empty });
  const failed = markup({ groups: null });
  assert.ok(blank.includes("Leadership information will be available soon."));
  assert.ok(failed.includes("Leadership information is temporarily unavailable."));
  for (const html of [blank, failed]) {
    assert.ok(html.includes('role="status"'));
    assert.ok(html.includes('aria-busy="false"'));
    assert.ok(!html.includes("<article"));
    assert.ok(!html.includes(person.name));
  }
});

test("loading reserves the responsive card grids with accessible status and no fake people", () => {
  const html = markup({ loading: true });
  assert.ok(html.includes('role="region"'));
  assert.ok(html.includes('aria-busy="true"'));
  assert.ok(html.includes('role="status"'));
  assert.ok(html.includes("Loading leadership profiles…"));
  assert.equal((html.match(/class="about-leadership-placeholder" aria-hidden="true"/g) || []).length, 16);
  assert.ok(!html.includes("<img"));
  assert.ok(!html.includes(person.name));
  // The static headings remain outside the streaming boundary for motion setup.
  const section = Leadership();
  const children = section.props.children.props.children;
  assert.equal(children[1].type, Symbol.for("react.suspense"));
  assert.equal(children[1].props.children.type, LeadershipContent);
});

test("canonical leadership request uses the shared origin, no-store, timeout, JSON and rejected redirects", async (t) => {
  assert.equal(API_ROUTES.ABOUT_US.GET_LEADERSHIP, "/apis/about-us/leadership/");
  const timeout = t.mock.method(AbortSignal, "timeout");
  const fetch = t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(String(url), "http://127.0.0.1:8001/apis/about-us/leadership/");
    assert.equal(options.cache, "no-store");
    assert.equal(options.redirect, "error");
    assert.deepEqual(options.headers, { Accept: "application/json" });
    assert.ok(options.signal instanceof AbortSignal);
    assert.equal(options.credentials, undefined);
    return Response.json(groups);
  });
  assert.deepEqual(await getLeadership(), groups);
  assert.equal(timeout.mock.calls[0].arguments[0], 8_000);
  assert.equal(fetch.mock.callCount(), 1);
});

test("subsequent requests see edits and empty groups immediately with no stale fixture fallback", async (t) => {
  let current = groups;
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(current));
  assert.deepEqual(await getLeadership(), groups);
  current = withPerson({ name: "Updated by Admin", position: "center", bio: "", linkedin: "" });
  assert.deepEqual(await getLeadership(), current);
  current = empty;
  assert.deepEqual(await getLeadership(), empty);
  current = {};
  assert.equal(await getLeadership(), null);
  assert.equal(fetch.mock.callCount(), 4);
});

test("a valid origin may include surrounding configuration whitespace or a trailing slash", async (t) => {
  process.env.NEXT_PUBLIC_API_BASE_URL = " https://api.example.test/ ";
  const fetch = t.mock.method(globalThis, "fetch", async (url) => {
    assert.equal(String(url), "https://api.example.test/apis/about-us/leadership/");
    return Response.json(empty);
  });
  assert.deepEqual(await getLeadership(), empty);
  assert.equal(fetch.mock.callCount(), 1);
});

test("missing or invalid origin fails gracefully without a backend request", async () => {
  for (const value of [undefined, "", "invalid", "file:///tmp/mock", "ftp://example.test", "https:example.test", "https:///example.test", "https://example.test/apis/", "https://example.test/api/", "https://example.test/apis/../", "https://example.test?query=1", "https://example.test/#fragment", "https://user:pass@example.test", "https://@example.test", "https://example.test\\foo\\.."]) {
    if (value === undefined) delete process.env.NEXT_PUBLIC_API_BASE_URL;
    else process.env.NEXT_PUBLIC_API_BASE_URL = value;
    assert.equal(await getLeadership(), null);
  }
});

test("404, redirects, upstream failures, malformed JSON, invalid records and aborts stay within leadership", async (t) => {
  const responses = [
    ...[201, 204, 301, 302, 400, 401, 404, 429, 500, 503].map((status) => () => new Response(null, { status })),
    () => new Response("invalid JSON"),
    () => Response.json(withPerson({ photo: "/relative/photo.jpg" })),
    () => Response.json({ ...empty, heads_of_departments: null }),
    () => { throw new DOMException("Timed out", "TimeoutError"); },
    () => { throw new DOMException("Aborted", "AbortError"); },
    () => { throw new TypeError("Network failure or redirect rejected"); },
  ];
  for (const impl of responses) {
    const fetch = t.mock.method(globalThis, "fetch", impl);
    const html = renderToStaticMarkup(await LeadershipContent());
    assert.ok(html.includes("Leadership information is temporarily unavailable."));
    assert.ok(!html.includes(person.name));
    assert.ok(!html.includes("<article"));
    assert.equal(fetch.mock.callCount(), 1);
    t.mock.restoreAll();
  }
});
