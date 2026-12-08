"""Exercise /career on a local Next.js production server. Mock enquiry delivery."""
import os
from playwright.sync_api import sync_playwright, expect

base = "http://127.0.0.1:3201"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    for width in [320, 390, 1000, 1348]:
        page = browser.new_page(viewport={"width": width, "height": 900}, reduced_motion="reduce")
        page.set_default_timeout(5000)
        errors, requests = [], []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.route("**/api/career", lambda route: requests.append(route))
        page.goto(base + "/")
        page.locator('a[href="/career"]:visible').first.click()
        page.wait_for_url("**/career")
        expect(page.locator(".career h1")).to_contain_text("Impact.")
        page.evaluate('Promise.all([...document.querySelectorAll(".career img")].map(x=>{x.loading="eager";return x.decode()}))')
        assert page.evaluate("document.documentElement.scrollWidth") == width
        assert page.locator(".workplace-grid li").count() == 5
        assert page.locator(".career-links a").first.get_attribute("target") == "_blank"
        assert page.locator(".career-links a").last.get_attribute("href") == "mailto:careers@indofastenergy.com"
        heading = page.locator(".workplace h2")
        expect(heading).to_have_css("opacity", "1")
        page.emulate_media(reduced_motion="no-preference")
        page.evaluate('document.querySelector(".workplace").scrollIntoView()')
        page.wait_for_function('getComputedStyle(document.querySelector(".workplace h2")).opacity > .98')
        page.emulate_media(reduced_motion="reduce")
        form = page.locator(".career form")
        submit = form.locator("button[type=submit]")
        submit.click()
        expect(form.locator("[name=name]")).to_be_focused()
        form.locator("[name=name]").fill("Test Candidate")
        form.locator("[name=email]").fill("demo@example.org")
        form.locator("[name=phone]").fill("123")
        submit.click()
        expect(form.locator("[name=phone]")).to_be_focused()
        assert not requests
        form.locator("[name=phone]").fill("")
        submit.click()
        expect(submit).to_be_disabled()
        form.evaluate("f=>f.requestSubmit()")
        page.wait_for_timeout(100)
        assert len(requests) == 1 and requests[0].request.post_data_json["name"] == "Test Candidate"
        requests[0].fulfill(status=503, json={"accepted": False})
        expect(form.get_by_role("status")).to_contain_text("careers@indofastenergy.com")
        expect(form.locator("[name=name]")).to_have_value("Test Candidate")
        submit.click()
        page.wait_for_timeout(100)
        requests[1].fulfill(status=202, json={"accepted": True})
        expect(form.get_by_role("status")).to_contain_text("accepted")
        expect(form.locator("[name=name]")).to_have_value("")
        assert page.request.post(base+"/api/career",data={"name":"","email":"bad"}).status == 422
        assert not errors, errors
        print(width, "passed", flush=True)
        page.close()
