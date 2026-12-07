"""Use a local production server on port 3201. Successful delivery is mocked."""
import os
from playwright.sync_api import sync_playwright, expect

base = 'http://127.0.0.1:3201'
preview = os.getenv('JOIN_PREVIEW')
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in [320,390,1000,1348]:
        page = browser.new_page(viewport={'width':width, 'height':900})
        page.set_default_timeout(4500)
        errors,requests=[],[]
        page.on('pageerror',lambda err:errors.append(str(err)))
        page.route('**/api/join',lambda req:requests.append(req))
        page.goto(preview or base+'/join')
        choose=lambda name:page.get_by_role('button',name=name,exact=True).click()
        form=page.locator('.join-application form:visible')
        page.locator('h1').wait_for()
        assert page.evaluate('document.documentElement.scrollWidth')==width
        page.evaluate('Promise.all([...document.querySelectorAll(".join-field img")].map(i=>i.decode()))')
        for partner in ['Individuals','Fleet','Franchise']:
            choose(partner)
            form.locator('[type=submit]').click()
            assert not requests or partner!='Individuals'
            expect(form.locator('[name=name]')).to_be_focused()
            for name in ['name','company','city','business','country']:
                item=form.locator('[name='+name+']')
                if item.count():item.fill('Test')
            form.get_by_label('Email address').fill('demo@example.org')
            form.get_by_label('Phone number').fill('123')
            if partner=='Individuals':
                assert form.locator('[name=oem] option').count()==16
                form.locator('[name=oem]').select_option('Ampere')
                form.get_by_text('3 Wheeler',exact=True).click()
                expect(form.locator('[name=oem]')).to_have_value('')
                assert form.locator('[name=oem] option').all_text_contents()[1:]==['OSM','PVPL','Jeeva Retrofit','Piaggio']
                form.locator('[name=oem]').select_option('Piaggio')
                choose('Fleet')
                choose('Individuals')
                expect(form.locator('[name=oem]')).to_have_value('Piaggio')
            if partner=='Fleet':
                form.locator('[name=vehicle]').select_option('eLoader')
                form.locator('[name=count]').fill('4')
            if partner=='Franchise':
                form.locator('[name=businessOwner][value=No]').check()
                form.get_by_text('₹10–25 lakhs',exact=True).click()
                form.get_by_text('₹50+ lakhs',exact=True).click()
                form.get_by_text('Later',exact=True).click()
            before=len(requests)
            form.locator('[type=submit]').click()
            expect(form.get_by_role('status')).to_contain_text('phone')
            assert len(requests)==before
            form.get_by_label('Phone number').fill('0000000000')
            form.locator('[type=submit]').click()
            if preview:
                expect(form.get_by_role('status')).to_contain_text('Nothing was sent')
                assert not requests
            else:
                expect(form.locator('[type=submit]')).to_be_disabled()
                form.evaluate('f=>f.requestSubmit()')
                page.wait_for_timeout(100)
                assert len(requests)==before+1
                payload=requests[-1].request.post_data_json
                assert payload['partner']==partner
                if partner=='Franchise':assert len(payload['investment'])==2 and payload['launch']=='Later'
                if partner=='Individuals':assert payload['wheels']=='3 Wheeler' and payload['oem']=='Piaggio'
                requests[-1].fulfill(status=503,json={'accepted':False})
                expect(form.get_by_role('status')).to_contain_text('unavailable')
                expect(form.locator('[name=name]')).to_have_value('Test')
                form.locator('[type=submit]').click()
                page.wait_for_timeout(100)
                requests[-1].fulfill(status=202,json={'accepted':True})
                expect(form.get_by_role('status')).to_contain_text('accepted')
                expect(form.locator('[name=name]')).to_have_value('')
                if width==390:
                    assert page.request.post(base+'/api/join',data={**payload,'email':'invalid'}).status==422
                    if partner=='Individuals':assert page.request.post(base+'/api/join',data={**payload,'oem':'Ampere'}).status==422
            assert page.evaluate('document.documentElement.scrollWidth')==width
        assert not errors,errors
        page.close()
        print(width,'passed',flush=True)
