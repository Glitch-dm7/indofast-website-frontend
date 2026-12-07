"""Exercise local Retrofit routes with all valid enquiries intercepted."""
import os
from playwright.sync_api import sync_playwright, expect
base='http://127.0.0.1:3201'
preview=os.getenv('RETROFIT_PREVIEW')
url=preview or base+'/retrofit'
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in [390,1000,1348]:
        p=browser.new_page(viewport={'width':width,'height':900}, reduced_motion='reduce')
        p.set_default_timeout(4500)
        calls=[]
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/api/retrofit',lambda route:calls.append(route))
        p.goto(url)
        p.locator('h1').wait_for()
        assert p.evaluate('document.documentElement.scrollWidth')==width
        p.evaluate('Promise.all(Array.from(document.querySelectorAll(".retrofit img"),x=>{x.loading="eager";return x.decode()}))')
        assert p.locator('.retrofit video').count()==4
        assert p.locator('.retro-watch').get_attribute('href').startswith('https://www.youtube.com/playlist?')
        box=p.locator('.benefits.partner-carousel')
        track=box.locator('.partner-track')
        position=lambda:track.evaluate('x=>x.style.transform')
        a=position()
        box.get_by_label('Next benefit').click()
        assert position()!=a
        box.get_by_label('Previous benefit').click()
        assert position()==a
        if width>809:
            box.get_by_label('Show benefit 5').click()
            expect(box.get_by_label('Show benefit 5')).to_have_attribute('aria-pressed','true')
            box.get_by_label('Next benefit').click()
            assert position()==a
        assert p.evaluate('Array.from(document.querySelectorAll(".retrofit video")).every(x=>x.paused)')
        p.locator('.partner-intro a').click()
        expect(p.locator('#join-retrofit')).to_be_in_viewport()
        f=p.locator('.retro-form')
        submit=f.locator('button[type=submit]')
        submit.click()
        assert f.locator(':invalid').count()>0
        for key,value in dict(name='Test',city='Test city',email='demo@example.org',phone='123',manufactured='2020-05-01').items():
            f.locator('[name='+key+']').fill(value)
        f.get_by_text('3 Wheeler',exact=True).click()
        expect(f.locator('[name=name]')).to_have_value('Test')
        for check in f.get_by_role('checkbox').all():check.check()
        submit.click()
        expect(f.get_by_role('status')).to_contain_text('phone')
        assert not calls
        f.locator('[name=phone]').fill('0000000000')
        submit.click()
        if preview:
            expect(f.get_by_role('status')).to_contain_text('Nothing was sent')
            assert not calls
        else:
            expect(submit).to_be_disabled()
            f.evaluate('el=>el.requestSubmit()')
            p.wait_for_timeout(150)
            assert len(calls)==1 and calls[0].request.post_data_json['wheels']==3
            body=calls[0].request.post_data_json
            assert len(body['documents'])==5
            calls[0].fulfill(status=503,json={'accepted':False})
            expect(f.get_by_role('status')).to_contain_text('unavailable')
            expect(f.locator('[name=name]')).to_have_value('Test')
            f.get_by_text('2 Wheeler',exact=True).click()
            submit.click()
            p.wait_for_timeout(150)
            assert calls[1].request.post_data_json['wheels']==2
            calls[1].fulfill(status=202,json={'accepted':True})
            expect(f.get_by_role('status')).to_contain_text('accepted')
            expect(f.locator('[name=name]')).to_have_value('')
            for bad in [dict(wheels=4),dict(documents=[]),dict(manufactured='2025-02-31')]:
                assert p.request.post(base+'/api/retrofit',data={**body,**bad}).status==422
        if width!=1000:
            p.emulate_media(reduced_motion='no-preference')
            p.mouse.move(0,0)
            p.evaluate('document.activeElement.blur()')
            box.scroll_into_view_if_needed()
            a=position()
            p.wait_for_timeout(1800 if width==390 else 2800)
            assert position()!=a
            for video in p.locator('.retrofit video').all():
                video.scroll_into_view_if_needed()
                p.wait_for_function('v=>!v.paused&&v.currentTime>.05',arg=video.element_handle())
            quotes=p.locator('[data-motion=rider-quotes]')
            quotes.scroll_into_view_if_needed()
            p.wait_for_function('x=>x.getAnimations().some(a=>a.playState==="running")',arg=quotes.element_handle())
            assert p.locator('.retro-hero video').evaluate('v=>v.paused')
            assert p.locator('[data-motion=step-progress]').first.evaluate('x=>x.style.transform')=='scaleY(1)'
            p.locator('.partner-intro a').click()
            expect(p.locator('#join-retrofit')).to_be_in_viewport()
        assert not errors,errors
        p.close()
        print(width,'passed',flush=True)
