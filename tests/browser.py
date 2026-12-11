"""Run against the staged site or pass --live to check Pages."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from io import BytesIO
import json
from pathlib import Path
import sys
from threading import Thread
from urllib.request import urlopen

from PIL import Image
from playwright.sync_api import sync_playwright
import zxingcpp


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


public = "https://fthygt.github.io/home-credit-web/"
live = "--live" in sys.argv
if live:
    base = public
else:
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory="_site"))
    Thread(target=server.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%s/" % server.server_port

with urlopen(base + "assets/images/qr.png", timeout=20) as response:
    assert zxingcpp.read_barcode(Image.open(BytesIO(response.read()))).text == public
print("PASS QR", public)
shots = Path("screenshots") / ("live" if live else "local")
shots.mkdir(parents=True, exist_ok=True)
errors, requests = [], []


def check_view(name):
    assert page.evaluate("""() => document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll('input,button,a,select,summary')].every(e =>
        !e.offsetWidth || (e.getBoundingClientRect().right <= innerWidth + 1 &&
        e.getBoundingClientRect().left >= 0 && parseFloat(getComputedStyle(e).fontSize)>=12))"""), name
    if width in (390, 1280):
        page.screenshot(path=shots / f"{name}-{width}.png", full_page=True)


with sync_playwright() as engine:
    browser = engine.chromium.launch(channel="msedge" if sys.platform == "win32" else "chrome")
    page = browser.new_page()
    page.set_default_timeout(8000)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda req: requests.append((req.method, req.url)))
    for width in (360, 390, 768, 1280, 1920):
        page.set_viewport_size({"width": width, "height": 850})
        page.goto(base)
        check_view("home")
        if width < 992:
            page.click("#menu")
            page.keyboard.press("Escape")
            assert not page.is_visible("nav")
        page.locator(".hero .btn").first.focus()
        page.keyboard.press("Enter")
        page.wait_for_selector("#field-amt_credit")
        check_view("application")
        page.click("#next")
        assert page.locator("[aria-invalid=true]").count() >= 2
        price = page.locator("#field-amt_goods_price")
        assert not price.is_visible()
        page.check("[value=goods]")
        assert price.is_visible()
        page.click("#next")
        assert price.get_attribute("aria-invalid") == "true"
        page.check("[value=cash]")
        assert not price.is_visible()
        for invalid in ("0", "1000001", "3.5"):
            page.fill("#field-amt_credit", invalid)
            page.click("#next")
            assert page.get_attribute("#field-amt_credit", "aria-invalid") == "true"
        page.click("#sample")
        page.click("#reset")
        assert not page.input_value("#field-amt_credit")
        page.click("#sample")
        page.click("#next")
        check_view("profile")
        page.click("#back")
        assert price.input_value() == "30000"
        page.fill("#field-amt_credit", "21000")
        page.click("#next")
        page.click("#next")
        check_view("extra")
        page.click("#next")
        assert "21000" in page.inner_text("#fields")
        check_view("preview")
        page.click("#next")
        assert page.inner_text("#consent-error")
        page.check("#consent")
        page.evaluate("""() => {const b=document.querySelector('#next'); b.click(); b.click()}""")
        assert page.is_disabled("#next")
        page.wait_for_url(base + "success.html")
        assert "DEMO-" in page.inner_text("#receipt")
        assert page.evaluate("sessionStorage.length + localStorage.length") == 0
        check_view("success")
        page.goto(base + "success.html")
        assert not page.inner_text("#receipt")
        print("PASS flow", width)

    schema = json.loads(Path("config/form-schema.json").read_text("utf8"))
    test_fields = schema["sections"][0]["fields"]
    route = "**/config/form-schema.json"
    page.route(route, lambda request: request.fulfill(json=schema))
    for kind in ("text", "number", "range", "checkbox"):
        test_fields.insert(0, dict(id="temporary", label="<b>Test</b>", type=kind))
        page.goto(base + "application.html")
        page.wait_for_selector("#field-temporary")
        assert not page.locator("#fields b").count()
        assert page.locator("#fields input").first.get_attribute("id") == "field-temporary"
        test_fields.append(test_fields.pop(0))
        page.reload()
        page.wait_for_selector("#field-temporary")
        assert page.locator("#fields input").last.get_attribute("id") == "field-temporary"
        test_fields.pop()
    page.reload()
    page.wait_for_selector("#field-amt_credit")
    assert not page.locator("#field-temporary").count()
    test_fields[0]["type"] = "unknown"
    page.reload()
    page.wait_for_selector("#status[role=alert]")
    assert not page.is_visible("form")
    assert not errors, errors
    assert all(method == "GET" and url.startswith(base) and "?" not in url for method, url in requests)
    assert sum(url == base + "success.html" for _, url in requests) == 10
    print("PASS dynamic schema, errors, duplicate guard, static GET only")
    browser.close()
