"""Run from the repository root. Use --capture to refresh the README images."""
import sys
from browser import Handler, ThreadingHTTPServer, Thread, sync_playwright


def inspect(page, base):
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))

    def go(route):
        page.goto(base + "#" + route)
        page.wait_for_selector('main[data-page="' + route + '"]')
        page.evaluate("scrollTo(0,0)")

    def capture(name):
        if "--capture" in sys.argv:
            page.screenshot(path="assets/images/" + name + ".png", animations="disabled")

    def audit():
        page.evaluate("""() => {
            const bad = [...document.querySelectorAll('*')].filter(el => {
                const rgb = getComputedStyle(el).backgroundColor.match(/[.0-9]+/g)
                return rgb && rgb.slice(0,3).every(n=>Number(n)>220) && rgb[3]!=='0'
            })
            if (bad.length) throw Error('Bright surface: ' + bad[0].outerHTML.slice(0,140))
            const lum = color => color.match(/[0-9.]+/g).slice(0,3).reduce((sum,c,i)=>{
                const v=c/255
                return sum+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
            },0)
            for (const el of document.querySelectorAll('body *')) {
                if(!el.getClientRects().length || el.disabled ||
                   ![...el.childNodes].some(n=>n.nodeType===3 && n.textContent.trim())) continue
                let layer=el
                while(layer && getComputedStyle(layer).backgroundColor==='rgba(0, 0, 0, 0)')
                    layer=layer.parentElement
                if(!layer) continue
                const style=getComputedStyle(el), size=parseFloat(style.fontSize)
                const surface=el.matches('.language [aria-pressed=true]') ?
                    getComputedStyle(el.parentElement,'::before') : getComputedStyle(layer)
                const fg=lum(style.color), bg=lum(surface.backgroundColor)
                const ratio=(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)
                if(ratio<((size>=24 || (size>=18.67 && +style.fontWeight>=700)) ? 3 : 4.5))
                    throw Error('Text contrast '+ratio+' '+el.outerHTML.slice(0,100))
            }
            if (document.documentElement.scrollWidth>innerWidth)
                throw Error('Overflow at '+innerWidth+' on '+location.hash)
        }""")

    go("home")
    assert page.locator("html").get_attribute("class") == "dark"
    assert page.locator("body").evaluate("e=>getComputedStyle(e).fontSize") == "18px"
    for theme in ("dark", "day"):
        if theme == "day":
            page.click("#theme")
        for route in ("home", "practice", "exams", "progress", "review", "settings", "library"):
            go(route)
            if route == "library":
                page.locator("summary").first.click()
            if route in ("practice", "exams"):
                page.locator("summary").nth(1).click()
            if theme == "dark":
                if route in ("home", "library"):
                    capture("dashboard" if route == "home" else "grammar-library")
            page.evaluate("document.body.style.zoom='200%'")
            audit()
            page.evaluate("document.body.style.zoom=''")
            for width in (1366, 1024, 683, 390, 320):
                page.set_viewport_size({"width":width,"height":900})
                audit()
            page.set_viewport_size({"width":1366,"height":960})
    page.click("#theme")
    for mode in ("practice", "exams"):
        page.evaluate("localStorage.clear()")
        page.goto(base)
        page.reload()
        go(mode)
        if mode == "exams":
            page.fill("[name=minutes]", "10")
        page.locator("summary").last.click()
        page.check('[value="Multiple Choice"]')
        page.click("form .primary")
        page.wait_for_selector(".question")
        if mode == "practice":
            page.check('[value="a"]')
            page.click("form .primary")
            page.wait_for_selector(".feedback.right")
            page.click("form .primary")
            page.wait_for_selector(".question .option")
        page.locator("input[type=radio]").first.focus()
        page.keyboard.press("Space")
        assert page.locator("input:checked").count() == 1
        assert not page.locator(".feedback").count()
        assert page.locator(".question h2").evaluate("e=>getComputedStyle(e).fontSize") == "24px"
        assert page.locator(".option").first.evaluate("e=>getComputedStyle(e).fontSize") == "20px"
        page.evaluate("document.activeElement.blur();scrollTo(0,0)")
        capture("practice-mode" if mode == "practice" else "exam-mode")
        page.evaluate("document.body.style.zoom='200%'")
        audit()
        page.evaluate("document.body.style.zoom=''")
        for width in (683, 390, 320):
            page.set_viewport_size({"width":width,"height":850})
            audit()
        page.set_viewport_size({"width":1366,"height":960})
        if mode == "practice":
            page.click("form .primary")
            page.wait_for_selector(".feedback")
            audit()
        else:
            page.click("#finish")
            page.wait_for_selector("dialog")
            audit()
            page.keyboard.press("Escape")
    assert not errors, errors
    print("Surface, responsive, keyboard selection and type checks passed")


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(channel="msedge", headless=True)
                page = browser.new_page(viewport={"width":1366,"height":960})
                inspect(page, "http://127.0.0.1:%s/" % server.server_port)
                browser.close()
        finally:
            server.shutdown()
