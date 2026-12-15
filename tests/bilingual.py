"""Exercise live ES/EN bindings in isolated Edge contexts. Pass --capture for paired screenshots."""
import sys
from browser import Handler, ThreadingHTTPServer, Thread, sync_playwright

def exercise(browser, base):
    errors = []
    for locale, expected in [("es-AR", "es"), ("fr-FR", "es"), ("en-GB", "en")]:
        page = browser.new_page(locale=locale, viewport={"width":1440,"height":1020})
        page.goto(base)
        page.wait_for_selector("#quick")
        assert page.locator("html").get_attribute("lang") == expected
        if locale != "en-GB":
            page.close()
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.on("console",lambda line:errors.append(line.text) if line.type=="error" else None)
    page.set_default_timeout(5000)
    def state():
        return page.evaluate("JSON.parse(localStorage.getItem('yes.progress'))")
    def switch(code):
        button = page.locator('[data-code="'+code+'"]')
        button.focus()
        page.keyboard.press("Enter")
        assert button.get_attribute("aria-pressed") == "true"
        assert page.evaluate("document.activeElement.dataset.code") == code
        assert page.locator("html").get_attribute("lang") == code
        assert state()["prefs"]["ui"] == code
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not page.evaluate("""[...document.querySelectorAll('[data-msg]')].some(e=>
          e.textContent===e.dataset.msg || !e.textContent.trim() || e.textContent.includes('undefined'))""")
    def go(name):
        page.locator('nav [href="#'+name+'"]').click()
        page.wait_for_selector('main[data-page="'+name+'"]')
    def capture(name,code):
        if "--capture" in sys.argv:
            page.evaluate("document.activeElement.blur();scrollTo(0,0)")
            page.wait_for_timeout(280)
            page.screenshot(path="assets/images/"+name+"-"+code+".png",animations="disabled")
    for name in ["home","practice","exams","review","progress","settings","library"]:
        go(name)
        if name=="library":
            page.locator("summary").first.click()
        for width in (1440,390,320):
            page.set_viewport_size({"width":width,"height":1020})
            if width==320:
                page.evaluate("scrollTo(0,document.body.scrollHeight)")
                assert page.locator(".language").bounding_box()["y"] >= 0
                page.evaluate("scrollTo(0,0)")
            for code in ("es","en"):
                switch(code)
                assert page.locator("nav a").first.inner_text()==("Inicio" if code=="es" else "Home")
                if name=="library":
                    assert page.locator("details[open] p").first.get_attribute("lang")==code
                if width==1440 and name in ("home","library"):
                    capture(name,code)
        page.set_viewport_size({"width":1440,"height":1020})
    page.emulate_media(reduced_motion="reduce")
    switch("es")
    assert page.evaluate("getComputedStyle(document.querySelector('.language'),'::before').transitionDuration")=="0s"
    assert page.evaluate("document.querySelector('main').getAnimations().length")==0
    page.reload()
    page.wait_for_selector('[data-code=es][aria-pressed=true]')
    page.emulate_media(reduced_motion="no-preference")
    print("Locales, all views, keyboard, mobile, reduced motion and reload OK")
    go("exams")
    page.fill("[name=minutes]", "10")
    page.locator("summary").last.click()
    page.check('[value="Multiple Choice"]')
    page.select_option("[name=count]","5")
    switch("en")
    assert page.is_checked('[value="Multiple Choice"]')
    assert page.input_value("[name=minutes]")=="10"
    assert page.input_value("[name=count]")=="5"
    assert page.locator("details[open]").count()==2
    page.click("form .primary")
    page.wait_for_selector(".question")
    page.check('[value="b"]')
    page.click("form .primary")
    page.check('[value="a"]')
    snapshot=state()["active"]
    assert snapshot["pos"]==1 and snapshot["limit"]==600000
    original=page.locator(".option").all_text_contents()
    question=page.locator(".question h2 [lang=en]").inner_text()
    first=page.locator("#clock").inner_text().split(" ")[0]
    for i,code in enumerate(("es","en","es","en","es","en")):
        switch(code)
        assert page.is_checked('[value="a"]')
        assert page.locator(".option").all_text_contents()==original
        assert page.locator(".question h2 [lang=en]").inner_text()==question
        assert state()["active"]==snapshot and not state()["history"]
        assert not page.locator('.feedback,[data-msg="@explain"],.right,.wrong').count()
        if i<2:
            capture("exam",code)
    page.wait_for_function("start=>!document.querySelector('#clock').textContent.startsWith(start)",arg=first)
    page.reload()
    page.wait_for_selector(".question")
    assert state()["active"]==snapshot
    page.click("#finish")
    page.click("dialog .primary")
    page.wait_for_selector(".feedback")
    history=state()["history"]
    assert len(history)==1
    switch("es")
    assert page.locator('.feedback [lang=es]').count()==5
    go("progress")
    switch("en")
    assert state()["history"]==history
    print("Six live exam switches, clock, unchanged options, no early answers and history OK")
    go("exams")
    page.fill("[name=minutes]", "5")
    page.locator("summary").last.click()
    page.check('[value="Fill in the Blank"]')
    page.click("form .primary")
    page.fill('[name=answer]',"  unfinished answer  ")
    page.evaluate("window.originalField=document.querySelector('[name=answer]')")
    saved=state()["active"]
    for code in ("es","en"):
        switch(code)
        assert page.evaluate("originalField===document.querySelector('[name=answer]')")
        assert page.input_value("[name=answer]")=="  unfinished answer  "
        assert state()["active"]==saved
        assert not page.locator(".feedback").count()
    page.click("#finish")
    page.click("dialog .primary")
    page.wait_for_selector(".feedback")
    assert len(state()["history"])==2
    print("Typed exam answer, whitespace and field identity OK")
    go("settings")
    page.select_option("[name=lang]","es")
    page.click("form .primary")
    go("library")
    page.locator("summary").first.click()
    assert page.locator("details[open] p").first.get_attribute("lang")=="es"
    go("practice")
    page.locator("summary").last.click()
    page.check('[value="Guided Writing"]')
    page.click("form .primary")
    page.fill("textarea","I get up at seven.\nI walk to school.")
    page.evaluate("window.originalDraft=document.querySelector('textarea')")
    draft=state()["active"]
    switch("es")
    assert page.evaluate("originalDraft===document.querySelector('textarea')")
    assert state()["active"]==draft
    assert page.input_value("textarea")==draft["items"][0]["answer"]
    switch("en")
    page.click("form .primary")
    page.wait_for_selector(".feedback [lang=es]")
    page.locator(".feedback input").first.check()
    switch("es")
    assert page.locator(".feedback input").first.is_checked()
    assert len(state()["history"])==2
    assert not errors,errors
    print("Writing node identity, checklist, independent explanations and console OK")
    page.close()

if __name__=="__main__":
    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        try:
            with sync_playwright() as p:
                browser=p.chromium.launch(channel="msedge",headless=True)
                exercise(browser,"http://127.0.0.1:%s/"%server.server_port)
                browser.close()
        finally:
            server.shutdown()

