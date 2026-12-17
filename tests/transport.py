"""Real browser and loopback HTTP, simulated Google responses only."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from pathlib import Path
import json
import sys
import time
from playwright.sync_api import sync_playwright
from release import versions

keys = []
preflight = []
payloads = []
mode = "offline"


class Mock(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def do_OPTIONS(self):
        preflight.append(True)
        self.send_error(403)

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        keys.append(body["idempotency_key"])
        payloads.append(body)
        assert self.headers["Content-Type"].startswith("text/plain")
        assert body["is_demo"] and "application_id" not in body
        if mode == "offline":
            return
        if mode == "timeout":
            time.sleep(2)
            return
        self.send_response(303)
        self.send_header("Access-Control-Allow-Origin","*")
        self.send_header("Location","/read")
        self.end_headers()

    def do_GET(self):
        if self.path in ("/application.html","/assets/js/site.js","/assets/js/form.js"):
            content = fixture(self.path[1:]).encode()
            self.send_response(200)
            mime = "text/html" if self.path.endswith(".html") else "application/javascript"
            self.send_header("Content-Type",mime+";charset=utf-8")
            self.end_headers()
            self.wfile.write(content)
            return
        if self.path == "/read":
            self.send_response(200)
            if mode != "cors":
                self.send_header("Access-Control-Allow-Origin","*")
            self.send_header("Content-Type","application/json")
            self.end_headers()
            failures = ("failed","CLOSED","LIMIT","STORAGE","VERSION")
            info = versions()
            if mode == "mismatch":
                info["backend_version"] = "0.0.0"
            self.wfile.write(json.dumps(dict(**info,ok=mode not in failures,error=mode,status="stored",is_demo=True,
                application_id="invalid" if mode=="bad_id" else "01234567-89ab-4cde-8012-123456789abc",
                submitted_at="invalid" if mode=="bad_time" else "2026-01-01T00:00:00.000Z",
                idempotency_key="wrong" if mode=="wrong" else keys[-1])).encode())
            return
        super().do_GET()


def serve():
    server = ThreadingHTTPServer(("127.0.0.1",0),partial(Mock,directory="_site"))
    Thread(target=server.serve_forever,daemon=True).start()
    return "http://127.0.0.1:" + str(server.server_port)


origin, target = serve(), serve()
with sync_playwright() as engine:
    browser = engine.chromium.launch(channel="msedge" if sys.platform=="win32" else "chrome")
    page = browser.new_page(viewport={"width":390,"height":840})
    page.set_default_timeout(5000)
    # Replace only the trusted host and configuration in this isolated test page.
    def fixture(name):
        source = (Path("_site") / name).read_text("utf8")
        if name == "application.html":
            source = source.replace("https://script.google.com", target)
        elif name == "assets/js/site.js":
            source = source.replace('mode:"demo", endpoint:"", timeout:20000',
                                    f'mode:"live", endpoint:"{target}/exec", timeout:700')
        else:
            source = source.replace(r"/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(submission.endpoint)",
                                    f'(submission.endpoint === "{target}/exec")')
        return source
    page.goto(origin+"/application.html")
    page.click("#sample")
    for _ in range(3):
        page.click("#next")
    page.check("#consent")
    for mode in ("offline","timeout","cors","failed","wrong","CLOSED","LIMIT","STORAGE","VERSION","mismatch","bad_id","bad_time","success"):
        before = len(keys)
        page.click("#next")
        if mode != "success":
            page.get_by_text("Kayıt doğrulanamadı.",exact=False).wait_for()
            assert page.is_checked("#consent") and page.url.endswith("application.html")
            assert "25000" in page.inner_text("#fields")
        else:
            page.wait_for_url(origin+"/success.html")
            assert "Sentetik başvuru kaydedildi" in page.inner_text("h1")
        assert len(keys) > before
        print("PASS loopback",mode)
    assert not preflight and len(set(keys))==1 and len(keys)>=6
    contract = json.loads(Path("_site/config/form-schema.json").read_text("utf8"))
    expected = versions()
    expected.update(is_demo=True,idempotency_key=keys[0],answers={
        f["id"]:f["sample"] for section in contract["sections"] for f in section["fields"]
    })
    assert all(body==expected for body in payloads)
    print("PASS browser payload equals backend fixture")
    browser.close()
