"""Run after npm run build with dist served on port 4173."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.getenv("CHROME", "/usr/bin/chromium"),args=["--enable-unsafe-swiftshader"])
    for touch in [True,False]:
        page = browser.new_page(viewport=dict(width=844 if touch else 1160,height=390 if touch else 690),has_touch=touch)
        errors=[]
        page.on("pageerror", lambda err:errors.append(str(err)))
        page.goto("http://localhost:4173")
        def press(selector):
            if touch: page.tap(selector)
            else: page.click(selector)
        press('[data-opt="2"]')
        press('#next')
        press('form button')
        page.wait_for_selector('#use:enabled')
        def use(action):
            if touch: press('#use')
            else: page.keyboard.press('e')
            press('.action:has-text("'+action+'")')
        use('Shower')
        client=page.context.new_cdp_session(page)
        def walk(place):
            if touch:
                r=page.locator('#stick').bounding_box()
                for event,dx in [('touchStart',0),('touchMove',44)]:
                    client.send('Input.dispatchTouchEvent',{'type':event,'touchPoints':[dict(x=r['x']+58+dx,y=r['y']+58)]})
            else: page.keyboard.down("d")
            page.wait_for_function("p=>document.querySelector('#use').textContent.includes(p)",arg=place)
            if touch: client.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            else: page.keyboard.up("d")
        walk('Warung')
        use('Nasi ayam')
        assert page.inner_text('#cash')=='Rp985.000'
        walk('Kopi')
        use('Barista')
        assert page.inner_text('#cash')=='Rp1.080.000'
        press('#pause')
        date=page.inner_text('#date')
        page.wait_for_timeout(1200)
        assert date==page.inner_text('#date')
        press('#phone')
        press('#exit')
        press('#resume')
        assert page.inner_text('#cash')=='Rp1.080.000'
        assert 'Kopi' in page.inner_text('#use')
        assert not errors,errors
        print('Passed', 'touch' if touch else 'keyboard',date)
        page.close()
