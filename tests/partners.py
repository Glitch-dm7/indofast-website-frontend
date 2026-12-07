import os
from playwright.sync_api import sync_playwright
import json
rates=json.load(open('app/partners/franchise/rates.json'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'),args=['--no-sandbox'])
 errors=[]
 for w in [390,1000,1348]:
  p=b.new_page(viewport={'width':w,'height':900},reduced_motion='reduce');p.set_default_timeout(4500);p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('http://127.0.0.1:3201/partners/individuals')
  for k in ['fleet','franchise','individuals']:
   p.locator('.partner-hero nav').get_by_text(k.title(),exact=True).click()
   p.wait_for_url('**/partners/'+k)
   assert p.locator('[aria-current=page]').filter(has_text=k.title()).count()
   p.evaluate('Promise.all(Array.from(document.querySelectorAll(".partner-page img"),x=>{x.loading="eager";return x.decode()}))')
   assert p.evaluate('document.documentElement.scrollWidth')==w
   box=p.locator('.benefits.partner-carousel');tr=lambda:box.locator('.partner-track').evaluate('x=>x.style.transform');a=tr();box.locator('button').last.click();assert a!=tr();box.locator('button').first.click();assert a==tr()
   if k=='franchise' and w==390:
    for space,counts in rates.items():
     for count,cities in counts.items():
      for city,v in cities.items():
       result=p.evaluate("""async ([space,count,city])=>{let box=document.querySelector('.estimate');for(let btn of box.querySelectorAll('button'))if([space,count].includes(btn.textContent))btn.click();let s=box.querySelector('select');s.value=city;s.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,10));return [box.querySelector('output').textContent,...Array.from(box.querySelectorAll('h3'),x=>x.textContent)]}""",[space,count,city])
       assert result==[str(v['roi'])+'%',f"₹{v['investment']:,}",f"₹{v['earnings']:,}"]
   if w==1348 and k!='individuals':
    p.evaluate('document.activeElement.blur()');p.mouse.move(1,1);p.emulate_media(reduced_motion='no-preference');a=tr();p.wait_for_timeout(2900);assert a!=tr()
    v=p.locator('video').first;v.scroll_into_view_if_needed();p.wait_for_timeout(600);print('video',v.evaluate('x=>[x.currentTime,x.error?.code]'));p.emulate_media(reduced_motion='reduce')
   print(w,k,flush=True)
  p.close()
 assert not errors,errors
 print('passed')
