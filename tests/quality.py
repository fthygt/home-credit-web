"""Isolated browser checks. Optional --public runs read-only demo performance sampling."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import sys
from threading import Thread
from time import perf_counter
from playwright.sync_api import sync_playwright
from release import ROOT, versions


class Static(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


public = "--public" in sys.argv
if public:
    base = ROOT
else:
    server = ThreadingHTTPServer(("127.0.0.1",0),partial(Static,directory="_site"))
    Thread(target=server.serve_forever,daemon=True).start()
    base = f"http://127.0.0.1:{server.server_port}/"
axe = Path(".git/qa/axe_playwright_python/axe.min.js")
sizes = [(320,640),(360,800),(390,844),(414,896),(768,1024),(1024,768),
         (1280,800),(1920,1080),(844,390)]
if public:
    sizes = [(390,844),(1280,800)]


def view(name):
    assert page.title() and page.locator("main").count()==1
    assert page.evaluate("""() => document.documentElement.scrollWidth <= innerWidth &&
        [...document.querySelectorAll("input,select,button,a,summary")].every(el =>
        !el.offsetWidth || (el.getBoundingClientRect().left >= 0 &&
        el.getBoundingClientRect().right <= innerWidth+1 &&
        (!el.matches('input,select') || el.labels?.length>0)))"""), (width,name)
    if axe.is_file() and engine=="chromium" and width in (390,1280) and not public:
        if not page.evaluate("!!window.axe"):
            page.evaluate(axe.read_text("utf8")+"\n;void 0")
        result = page.evaluate("""async () => (await axe.run(document)).violations.map(
          v=>[v.id,v.nodes.map(n=>n.target.join(' ')).slice(0,3)])""")
        if result:
            violations.append((width,name,result))


def schema_checks():
    data = json.loads(Path("config/form-schema.json").read_text("utf8"))
    fields = data["sections"][0]["fields"]
    fields[0]["options"]["test"]="Test"
    fields[1].update(label="Test tutarı",min=5,max=30000)
    fields.insert(1,dict(id="quality",type="integer",label="QA",sample=10,
                        visible_when=dict(field="name_contract_type",equals="test"),
                        required_when=dict(field="name_contract_type",equals="test")))
    for k in ("data_contract_version","form_schema_version"):
        data[k]=data["metadata_example"][k]="0.0.1"
    page.route("**/config/form-schema.json",lambda route: route.fulfill(json=data))
    page.goto(base+"application.html")
    page.wait_for_selector("#field-amt_credit")
    assert not page.is_visible("#field-quality")
    page.check("[value=test]")
    assert page.is_visible("#field-quality")
    assert "Test tutarı" in page.inner_text("#fields")
    page.fill("#field-amt_credit","4")
    page.click("#next")
    assert page.locator("[aria-invalid=true]").count()==2
    page.fill("#field-quality","10")
    page.fill("#field-amt_credit","30001")
    page.click("#next")
    assert page.get_attribute("#field-amt_credit","aria-invalid")=="true"
    page.fill("#field-amt_credit","30000")
    page.click("#next")
    page.wait_for_selector("select")
    print("PASS isolated option, label, conditional requirement, bounds and versions")


with sync_playwright() as p:
    for engine in [arg for arg in sys.argv[1:] if not arg.startswith("--")] or ["chromium"]:
        opts = dict(channel="msedge" if sys.platform=="win32" else "chrome") if engine=="chromium" else {}
        browser = getattr(p,engine).launch(**opts)
        print(engine,browser.version,flush=True)
        violations=[]
        for width,height in sizes:
            page=browser.new_page(viewport=dict(width=width,height=height),has_touch=width<900)
            page.set_default_timeout(7000)
            errors,requests=[],[]
            page.on("pageerror",lambda e: errors.append(type(e).__name__))
            page.on("console",lambda m: errors.append(m.type) if m.type=="error" else None)
            page.on("request",lambda r: requests.append((r.method,r.url)))
            page.goto(base)
            assert page.evaluate("submission.mode==='demo'") and "demo" in page.inner_text(".tag").lower()
            assert page.locator(".qr img").evaluate("img=>img.naturalWidth>=1000")
            home=page.evaluate("performance.getEntriesByType('navigation')[0].duration")
            view("home")
            page.keyboard.press("Tab")
            assert page.evaluate("document.activeElement.matches(':focus-visible') && getComputedStyle(document.activeElement).outlineStyle!=='none'")
            page.locator(".hero a").first.click()
            page.wait_for_selector("#field-amt_credit")
            assert all(page.evaluate("release")[k]==v for k,v in versions().items())
            schema_ms=page.evaluate("performance.getEntriesByType('resource').find(r=>r.name.endsWith('form-schema.json')).duration")
            page.click("#next")
            assert page.evaluate("document.activeElement.getAttribute('aria-invalid')==='true'")
            view("errors")
            page.click("#sample")
            page.click("#next")
            page.select_option("select","pension")
            view("profile")
            page.click("#next")
            view("extra")
            page.click("#next")
            assert "Emekli" in page.inner_text("#fields")
            view("preview")
            assert page.locator("#fields h2").count()==3
            page.check("#consent")
            start=perf_counter()
            page.click("#next")
            page.wait_for_url(base+"success.html")
            page.wait_for_selector("#receipt strong")
            elapsed=round(1000*(perf_counter()-start))
            assert "DEMO-" in page.inner_text("#receipt")
            view("success")
            print("PASS",width,height,"home/schema/demo ms",round(home),round(schema_ms),elapsed,"requests",len(requests),flush=True)
            if not public and width==390:
                page.reload()
                assert not page.inner_text("#receipt")
                page.click(".result a.btn")
                page.wait_for_selector("#sample")
                assert not page.input_value("#field-amt_credit")
                page.go_back()
                assert page.url.endswith("success.html") and not page.inner_text("#receipt")
                schema_checks()
            assert not errors,errors
            assert all(m=="GET" and u.startswith(base) for m,u in requests)
            page.close()
        browser.close()
        if axe.is_file() and engine=="chromium" and not public:
            print("axe violations",violations,flush=True)
        assert not violations
