"""Run against a local production build, never forwards a valid enquiry."""
import os
from playwright.sync_api import sync_playwright,expect

base='http://127.0.0.1:3201'
preview=os.getenv('CONTACT_PREVIEW')
snapshot=os.getenv('FINDER_SNAPSHOT')
finder='https://chipper-strudel-0af8ee.netlify.app/'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in [320,390,1000,1348]:
        page=browser.new_page(viewport={'width':width,'height':900},reduced_motion='reduce')
        page.set_default_timeout(4000)
        calls=[]
        def handle(route):
            url=route.request.url
            if url.endswith('/api/contact'):
                calls.append(route)
            elif url.startswith(base+'/') or url.startswith('file:'):
                route.continue_()
            elif url==finder and snapshot:
                route.fulfill(path=snapshot,content_type='text/html')
            else:
                route.abort()
        page.route('**/*',handle)
        page.goto(preview or base+'/contactus',wait_until='domcontentloaded')
        form=page.locator('.enquiry')
        submit=form.locator('button')
        email=form.get_by_label('Email address')
        phone=form.get_by_label('Phone number')
        status=form.get_by_role('status')
        expect(submit).to_be_enabled()
        assert page.evaluate('document.documentElement.scrollWidth')==width
        assert form.evaluate('el=>el.getBoundingClientRect().right<=innerWidth')
        assert page.locator('.support a').evaluate_all('els=>els.map(el=>el.getAttribute("href"))')==['tel:+918065642757','https://wa.me/9118003095090','mailto:info@indofastenergy.com']
        page.evaluate('Promise.all([...document.querySelectorAll(".contact-ui img")].map(i=>i.decode()))')
        submit.click()
        expect(email).to_be_focused()
        email.fill('demo@example.org')
        phone.fill('123')
        phone.press('Enter')
        expect(phone).to_have_attribute('aria-invalid','true')
        assert not calls
        phone.fill('+91 000 000 0000')
        submit.click()
        if preview:
            expect(status).to_contain_text('Nothing was sent')
            assert not calls
        else:
            expect(submit).to_be_disabled()
            form.evaluate('el=>el.requestSubmit()')
            page.wait_for_timeout(120)
            assert len(calls)==1
            assert calls[0].request.post_data_json['message']==''
            calls[0].fulfill(status=503,json={'accepted':False})
            expect(status).to_contain_text('unavailable')
            expect(email).to_have_value('demo@example.org')
            form.get_by_label('Comment (optional)').fill('Browser test')
            submit.click()
            page.wait_for_timeout(120)
            calls[1].fulfill(status=502,json={'accepted':False})
            expect(status).to_contain_text('could not confirm')
            submit.click()
            page.wait_for_timeout(120)
            calls[2].fulfill(status=202,json={'accepted':True})
            expect(status).to_contain_text('has been accepted')
            expect(email).to_have_value('')
            if width==320:
                assert page.request.post(base+'/api/contact',data={'email':'bad','phone':'12'}).status==422
                assert page.request.post(base+'/api/contact',data={'message':'x'*17000}).status==413
        frame=page.locator('.finder iframe')
        assert frame.get_attribute('src')==finder
        frame.scroll_into_view_if_needed()
        if snapshot:
            finder_ui=page.frame_locator('.finder iframe')
            search=finder_ui.locator('#q')
            search.fill('Bengaluru')
            cities=finder_ui.locator('#cityf')
            assert cities.locator('option').count()>1
            cities.select_option(index=1)
        print(width,'passed',flush=True)
        page.close()
