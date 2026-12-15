"""Local end-to-end check with Python Playwright and installed Edge."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
import json


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def exercise(page, base):
    errors = []
    page.set_default_timeout(5000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    def approve():
        page.click('dialog [value="confirm"]')
        page.wait_for_selector("dialog", state="detached")
    page.goto(base)
    page.wait_for_selector("#quick")
    def go(route):
        page.locator('nav a[href="#' + route + '"]').click()
        page.wait_for_selector('nav [aria-current][href="#' + route + '"]')
    def state():
        return page.evaluate("JSON.parse(localStorage.getItem('yes.progress'))")
    def choose(format_name):
        page.locator("details").last.locator("summary").click()
        page.locator('input[value="'+format_name+'"]').check()
        replacing = (state() or {}).get("active")
        page.locator("form .primary").click()
        if replacing:
            approve()
        page.wait_for_selector("[data-jump]")
    for width in (1440, 390, 320):
        page.set_viewport_size({"width": width, "height": 850})
        for route in ("practice", "exams", "review", "progress", "library", "settings", "home"):
            go(route)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (width, route)
    print("Responsive navigation OK")
    go("practice")
    choose("True or False")
    page.locator('[value="b"]').check()
    page.reload()
    page.wait_for_selector('input:checked')
    page.click("form .primary")
    page.wait_for_selector(".wrong")
    page.click("form .primary")
    page.wait_for_selector("h1:text('Practice results')")
    page.reload()
    page.wait_for_selector(".wrong")
    assert len(state()["history"]) == 1
    go("review")
    page.click("#retry")
    page.check('[value="a"]')
    page.click("form .primary")
    page.click("form .primary")
    page.wait_for_selector("h1:text('Review results')")
    go("exams")
    page.fill('[name="minutes"]', "1")
    choose("Multiple Choice")
    page.check('[value="a"]')
    assert not page.locator(".feedback").count()
    page.click("form .primary")
    page.click("#prev")
    assert page.is_checked('[value="a"]')
    page.click("#finish")
    page.keyboard.press("Escape")
    page.wait_for_selector("dialog", state="detached")
    assert state()["active"]["mode"] == "Exam"
    page.click("#finish")
    approve()
    page.wait_for_selector("h1:text('Exam results')")
    assert "Exam score" in page.inner_text("main")
    go("exams")
    page.fill('[name="minutes"]', "1")
    choose("Fill in the Blank")
    page.fill('[name=answer]', "saved")
    page.evaluate("""() => {
        const s = JSON.parse(localStorage.getItem('yes.progress'))
        s.active.start -= 61000
        localStorage.setItem('yes.progress',JSON.stringify(s))
    }""")
    page.reload()
    page.wait_for_selector("h1:text('Exam results')")
    assert state()["active"] is None
    assert state()["history"][0]["items"][0]["answer"] == "saved"
    go("practice")
    choose("Sentence Ordering")
    for i in range(3):
        page.click('[data-part="'+str(i)+'"]')
    if page.locator("[data-part]").count() == 4:
        page.click('[data-part="3"]')
    page.click("form .primary")
    page.wait_for_selector(".feedback")
    assert not page.locator(".wrong").count()
    go("practice")
    choose("Guided Writing")
    page.fill("textarea", "<b>A saved draft</b>")
    page.reload()
    page.wait_for_selector("textarea")
    assert page.input_value("textarea") == "<b>A saved draft</b>"
    page.click("form .primary")
    page.click("form .primary")
    page.wait_for_selector("h1:text('Practice results')")
    assert state()["history"][0]["items"][0]["result"] is None
    print("Practice, review, exam, ordering and writing OK")
    go("settings")
    page.select_option('[name="lang"]', "es")
    page.select_option('[name="theme"]', "Dark")
    page.click("form .primary")
    with page.expect_download() as download:
        page.click("#export")
    saved = download.value.path().read_bytes()
    assert json.loads(saved) == state()
    page.click("#reset")
    approve()
    assert not state()["history"]
    page.set_input_files('[type=file]', {"name":"backup.json","mimeType":"application/json","buffer":saved})
    approve()
    page.wait_for_selector("output:text('Backup restored')")
    assert state() == json.loads(saved)
    go("library")
    page.locator("summary").first.click()
    page.wait_for_selector("p[lang=es]")
    page.locator("details .btn").first.click()
    page.wait_for_selector('[name=grammarFocus]:checked')
    go("home")
    page.click("#quick")
    page.wait_for_selector("[data-jump]")
    assert len(state()["active"]["items"]) == 10
    go("home")
    page.click('[href="#session"]')
    page.wait_for_selector("[data-jump]")
    assert not errors, errors
    print("Settings, backup, library, quick challenge, resume and console OK")


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(channel="msedge", headless=True)
                exercise(browser.new_page(locale="en-US"), "http://127.0.0.1:%s/" % server.server_port)
                browser.close()
        finally:
            server.shutdown()
