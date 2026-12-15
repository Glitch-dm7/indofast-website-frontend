"""Run against a production build with next start -p 3201."""
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect

base = os.getenv("BASE_URL", "http://127.0.0.1:3201")
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    for width, columns in [(320, 1), (390, 1), (1000, 2), (1348, 3)]:
        page.set_viewport_size({"width": width, "height": 900})
        page.goto(base + "/legal")
        cards = page.locator(".legal-card")
        expect(cards).to_have_count(11)
        grid = page.locator(".legal-grid").first
        assert grid.evaluate("e => getComputedStyle(e).gridTemplateColumns.split(' ').length") == columns
        assert page.evaluate("document.documentElement.scrollWidth") == width
        cards.first.hover()
        expect(cards.first).to_have_css("background-color", "rgba(148, 148, 148, 0.05)")
        cards.first.click()
        expect(page.locator("article h1")).to_have_text("Swap EASI App")
        assert page.evaluate("document.documentElement.scrollWidth") == width
        page.get_by_role("link", name="Back to legal documents").click()
        page.wait_for_url("**/legal")
    pending = set(page.locator(".legal-card").evaluate_all("links => links.map(a => a.pathname)"))
    visited = set()
    while pending:
        path = pending.pop()
        if path in visited:
            continue
        visited.add(path)
        assert page.goto(base + path).status == 200
        expect(page.locator('link[rel=canonical]')).to_have_attribute("href", "https://indofastenergy.com" + path)
        expect(page.locator(".legal-copy")).not_to_be_empty()
        for link in page.locator("article a").all():
            href = link.get_attribute("href")
            if href.startswith("/legal/"):
                pending.add(urlsplit(href).path)
            elif "#" in href:
                assert page.request.get(base + href).ok
            else:
                assert href == "/legal" or href.startswith("mailto:")
    assert len(visited) == 12 and "/legal/privacy-policy-fleet-app" in visited
    assert page.request.get(base + "/legal/unknown-document").status == 404
    page.goto(base + "/legal/faq")
    page.locator('a[rel="prev"]').click()
    expect(page.locator("article h1")).to_have_text("Quality Policy")
    page.locator('a[rel="next"]').click()
    expect(page.locator("article h1")).to_have_text("Frequently Asked Questions")
    for anchor in ("privacy-policy", "terms-and-conditions"):
        page.locator(f'a[href="/legal#{anchor}"]:visible').first.click()
        page.wait_for_url(f"**/legal#{anchor}")
        expect(page.locator("#" + anchor + " h2")).to_be_in_viewport()
    assert not errors, errors
    print("Passed 12 documents, 11 cards, footer anchors, pager, 404, and four viewport sizes.")
