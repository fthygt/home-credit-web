"""Opt-in real tests only. Never run in CI. Do not print URLs or request bodies."""
import argparse
import os
import re
import sys
import uuid
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("check", choices=["closed", "approved-write"])
args = parser.parse_args()
endpoint = os.environ["CREDITLAB_EXEC"]
assert re.fullmatch(r"https://script\.google\.com/macros/s/[\w-]+/exec", endpoint)
base = "https://fthygt.github.io/home-credit-web/"
events = []
submitted = []
errors = []


def trace(response):
    host = urlsplit(response.url).hostname
    if host in ("script.google.com", "script.googleusercontent.com", "accounts.google.com"):
        events.append((host,response.request.method,response.status))
        print(*events[-1], flush=True)


def configure(route):
    response = route.fetch()
    script = response.text()
    marker = 'mode:"demo", endpoint:""'
    assert script.count(marker) == 1
    route.fulfill(response=response, body=script.replace(marker, 'mode:"live", endpoint:"'+endpoint+'"'))


def send(page, bodies):
    return page.evaluate("""async ([endpoint,bodies]) => Promise.all(bodies.map(async body => {
      try {
        const r=await fetch(endpoint,{method:"POST",body:JSON.stringify(body),
          headers:{"Content-Type":"text/plain;charset=UTF-8"},mode:"cors",credentials:"omit",
          referrerPolicy:"no-referrer",redirect:"follow",signal:AbortSignal.timeout(25000)});
        if (!r.ok || r.type==="opaque") return {error:"HTTP"};
        const data=await r.json();
        return {ok:data.ok,error:data.error,duplicate:data.duplicate,id:data.application_id,
          valid:data.status==="stored" && data.is_demo===true && data.idempotency_key===body.idempotency_key};
      } catch (error) {return {error:error.name};}
    }))""",[endpoint,bodies])


with sync_playwright() as engine:
    browser = engine.chromium.launch(channel="msedge" if sys.platform=="win32" else "chrome")
    page = browser.new_page(viewport={"width":390,"height":840})
    page.set_default_timeout(30000)
    page.on("response",trace)
    page.on("pageerror",lambda error: errors.append(type(error).__name__))
    page.on("request",lambda request: submitted.append(request.post_data_json)
            if request.method=="POST" and request.url==endpoint else None)
    if args.check == "approved-write":
        page.route(base+"assets/js/site.js",configure)
    page.goto(base+"application.html")
    page.wait_for_selector("#sample")
    if args.check == "closed":
        response = send(page,[{}])[0]
        print("Closed check",response.get("error") in ["CLOSED"],flush=True)
        assert response.get("ok") is False and response.get("error")=="CLOSED"
    else:
        assert page.evaluate("storedMode")
        page.click("#sample")
        for _ in range(3):
            page.click("#next")
        page.check("#consent")
        page.click("#next")
        page.wait_for_url(base+"success.html")
        assert "Sentetik başvuru kaydedildi" in page.inner_text("h1")
        first = submitted[0]
        assert len(submitted)==1
        assert first["is_demo"] is True
        print("PASS browser receipt",flush=True)
        page.goto(base+"application.html")
        second = {**first,"idempotency_key":str(uuid.uuid4())}
        third = {**first,"idempotency_key":str(uuid.uuid4())}
        batch = [second,third,second]
        results = send(page,batch)
        for i,item in enumerate(results):
            if item.get("error")=="BUSY":
                results[i]=send(page,[batch[i]])[0]
        assert all(r.get("ok") and r.get("valid") and r.get("id") for r in results)
        assert results[0]["id"]==results[2]["id"]!=results[1]["id"]
        assert sum(r["duplicate"] for r in results)==1
        changed = {**second,"answers":{**second["answers"],"amt_credit":22000}}
        assert send(page,[changed])[0].get("error")=="CONFLICT"
        print("PASS two simultaneous keys, duplicate, conflict. Expected raw delta +3 including UI")
    assert not errors
    assert any(host=="script.google.com" and status in (302,303) for host,_,status in events)
    assert any(host=="script.googleusercontent.com" and status==200 for host,_,status in events)
    print("PASS readable redirect")
    browser.close()
