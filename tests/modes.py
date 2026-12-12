"""Isolated mode transition and restoration checks. No external HTTP traffic."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from shutil import copytree
import sys
from tempfile import TemporaryDirectory
from threading import Thread
from playwright.sync_api import sync_playwright
from release import render, versions


class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):
        pass

    def end_headers(self):
        self.send_header("Cache-Control","no-store")
        super().end_headers()


with TemporaryDirectory() as directory, sync_playwright() as engine:
    root = copytree("_site",Path(directory)/"release")
    server = ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(root)))
    Thread(target=server.serve_forever,daemon=True).start()
    url = "http://127.0.0.1:%d/" % server.server_port
    browser = engine.chromium.launch(channel="msedge" if sys.platform=="win32" else "chrome")
    page = browser.new_page(viewport={"width":360,"height":800})
    page.set_default_timeout(5000)
    requests = []
    page.on("request",lambda req: requests.append(req))
    render(root,environment="test")
    script = root/"assets/js/site.js"
    previous = script.read_bytes()
    for mode,endpoint in [("live",""),("live","https://script.google.com/macros/s/unknown/exec"),("other","")]:
        try:
            render(root,mode,endpoint,"test")
        except AssertionError:
            continue
        raise AssertionError("Invalid deployment accepted")
    render(root,"maintenance",environment="test")
    page.goto(url)
    assert not page.locator("a[href='application.html']:visible").count()
    page.goto(url+"application.html")
    assert "Bakım" in page.inner_text("#status") and not page.is_visible("form")
    assert not any(req.url.endswith("form-schema.json") for req in requests)
    assert page.evaluate("submitApplication({},{}).then(()=>false,()=>true)")
    script.write_bytes(previous)
    page.reload()
    page.wait_for_selector("#sample")
    assert page.evaluate("submission.mode")=="demo"
    assert all(page.evaluate("release")[k]==v for k,v in versions().items())
    assert all(r.method=="GET" and r.url.startswith(url) for r in requests)
    browser.close()
    server.shutdown()
    print("PASS maintenance, invalid release rejected, demo rollback and versions")
