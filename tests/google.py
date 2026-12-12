"""Opt-in real tests only. Never run in CI. Do not print URLs or request bodies."""
import argparse
import os
import sys
import uuid
import json
import time
from pathlib import Path
from release import endpoint_check, versions
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("check", choices=["closed", "approved-write"])
args = parser.parse_args()
endpoint = os.environ["CREDITLAB_EXEC"]
endpoint_check(endpoint)
assert not os.getenv("CI") and __debug__
base = "https://fthygt.github.io/home-credit-web/"
events = []
submitted = []
errors = []


def trace(response):
    host = urlsplit(response.url).hostname
    if host in ("script.google.com", "script.googleusercontent.com", "accounts.google.com"):
        events.append((host,response.request.method,response.status))
        print(*events[-1], flush=True)


def send(page, bodies):
    return page.evaluate("""async ([endpoint,bodies]) => Promise.all(bodies.map(async body => {
      try {
        const r=await fetch(endpoint,{method:"POST",body:JSON.stringify(body),
          headers:{"Content-Type":"text/plain;charset=UTF-8"},mode:"cors",credentials:"omit",
          referrerPolicy:"no-referrer",redirect:"follow",signal:AbortSignal.timeout(25000)});
        if (!r.ok || r.type==="opaque") return {error:"HTTP"};
        const data=await r.json();
        return {ok:data.ok,error:data.error,duplicate:data.duplicate,id:data.application_id,time:data.submitted_at,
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
    page.goto(base+"application.html")
    page.wait_for_selector("#sample")
    if args.check == "closed":
        response = send(page,[{}])[0]
        print("Closed check",response.get("error") in ["CLOSED"],flush=True)
        assert response.get("ok") is False and response.get("error")=="CLOSED"
    else:
        assert page.evaluate("storedMode && release.mode==='live'")
        assert page.evaluate("submission.endpoint") == endpoint
        assert all(page.evaluate("release")[k]==v for k,v in versions().items())
        evidence=Path("quality-private/expected.json")
        assert not evidence.exists()
        assert Path("quality-private/before.xlsx").is_file()
        # An interrupted test must not silently start a new batch.
        evidence.touch(exist_ok=False)
        page.click("#sample")
        for _ in range(3):
            page.click("#next")
        page.check("#consent")
        start=time.perf_counter()
        with page.expect_response(lambda r: urlsplit(r.url).hostname=="script.googleusercontent.com") as reply:
            page.click("#next")
        data=reply.value.json()
        print("Google POST through JSON readback ms",round(1000*(time.perf_counter()-start)),flush=True)
        assert data.get("ok") is True and data.get("duplicate") is False
        page.wait_for_url(base+"success.html")
        assert "Sentetik başvuru kaydedildi" in page.inner_text("h1")
        assert data["application_id"] in page.inner_text("#receipt")
        first = submitted[0]
        assert len(submitted)==1
        assert first["is_demo"] is True and first["idempotency_key"]==data["idempotency_key"]
        records=[dict(body=first,id=data["application_id"],time=data["submitted_at"])]
        evidence.write_text(json.dumps(records),encoding="utf8")
        print("PASS browser receipt",flush=True)
        page.goto(base+"application.html")
        batch = [{**first,"idempotency_key":str(uuid.uuid4())} for _ in range(3)]
        batch[1]["answers"] = dict(first["answers"],amt_credit=21000)
        batch[2]["answers"] = dict(first["answers"],name_contract_type="cash")
        del batch[2]["answers"]["amt_goods_price"]
        start=time.perf_counter()
        results = send(page,batch)
        print("Concurrent batch ms",round(1000*(time.perf_counter()-start)),flush=True)
        for body,result in zip(batch,results):
            if result.get("ok") and result.get("valid") and result.get("id"):
                records.append(dict(body=body,id=result["id"],time=result["time"]))
        evidence.write_text(json.dumps(records),encoding="utf8")
        assert len({r["id"] for r in records})==4 and all(r["duplicate"] is False for r in results)
        repeated=send(page,[first,first])
        assert all(r.get("ok") and r["valid"] and r["duplicate"] and r["id"]==records[0]["id"] for r in repeated)
        changed = {**first,"answers":{**first["answers"],"amt_credit":22000}}
        assert send(page,[changed])[0].get("error")=="CONFLICT"
        print("PASS three concurrent keys, two simultaneous duplicates, conflict. Expected raw delta +4")
    assert not errors
    assert any(host=="script.google.com" and status in (302,303) for host,_,status in events)
    assert any(host=="script.googleusercontent.com" and status==200 for host,_,status in events)
    print("PASS readable redirect")
    browser.close()
