"""Run against npm start -- -p 3201 with Python Playwright and Chromium."""
import os
from playwright.sync_api import sync_playwright

url = os.getenv('CATALOG_URL', 'http://127.0.0.1:3201/vehicles')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in [390, 1000, 1348]:
        page = browser.new_page(viewport={'width':width,'height':900}, reduced_motion='reduce', has_touch=width==390)
        page.set_default_timeout(3500)
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto(url)
        tabs=page.get_by_role('tab')
        selected=page.locator('[role=tab][aria-selected=true]')
        cards=page.locator('.vehicle-grid a')
        tabs.first.wait_for()
        for i in range(5):
            tab=tabs.nth(i)
            tab.tap() if width==390 else tab.click()
            assert cards.count()>0
            assert set(page.locator('.vehicle-cover span').all_text_contents())=={tab.inner_text()}
            page.evaluate('Promise.all([...document.querySelectorAll(".vehicle-ui img")].map(i=>{i.loading="eager";return i.decode()}))')
            assert page.evaluate('document.documentElement.scrollWidth')==width
        page.go_back()
        page.wait_for_selector('#tab-e-rickshaw[aria-selected=true]')
        page.reload()
        page.wait_for_selector('#tab-e-rickshaw[aria-selected=true]')
        cards.first.click()
        page.locator('.vehicle-detail').wait_for()
        assert page.locator('dd').first.inner_text().strip()=='—'
        page.get_by_label('Back to vehicles').click()
        page.wait_for_selector('#tab-e-rickshaw[aria-selected=true]')
        selected.press('Home')
        selected.press('ArrowRight')
        assert selected.inner_text()=='E-Auto'
        selected.press('Home')
        if width==1348:
            page.emulate_media(reduced_motion='no-preference')
            cards.first.hover()
            page.wait_for_timeout(480)
            assert '1.1' in cards.first.locator('img').evaluate('x=>getComputedStyle(x).transform')
        cards.first.click()
        gallery=page.locator('.vehicle-photos')
        gallery.wait_for()
        gallery.press('ArrowRight')
        page.wait_for_function('document.querySelector(".vehicle-photos").scrollLeft>50')
        if width==390:
            gallery.scroll_into_view_if_needed()
            cdp=page.context.new_cdp_session(page)
            y=gallery.bounding_box()['y']+80
            pos=gallery.evaluate('x=>x.scrollLeft')
            for typ,x in [('touchStart',310),('touchMove',240),('touchMove',150),('touchMove',52),('touchEnd',None)]:
                cdp.send('Input.dispatchTouchEvent',{'type':typ,'touchPoints':[] if x is None else [{'x':x,'y':y}]})
                page.wait_for_timeout(50)
            assert gallery.evaluate('x=>x.scrollLeft')>pos
        page.locator('[aria-label^="Next vehicle,"]').click()
        page.get_by_role('heading',name='JMT 1000 SW').wait_for()
        page.locator('[aria-label^="Previous vehicle,"]').click()
        page.get_by_role('heading',name='Roamy SL').wait_for()
        assert page.evaluate('document.documentElement.scrollWidth')==width
        assert not errors,errors
        if url.startswith('http'):
            assert page.request.get(url+'/not-a-model').status==404
        print(width,'passed',flush=True)
        page.close()
