"""Compile the public configuration or check the deployed artifact."""
from hashlib import sha256
import json
import os
from pathlib import Path
import re
import sys
import time
from urllib.request import Request, urlopen

ROOT = "https://fthygt.github.io/home-credit-web/"
TARGET_HASH = "b0a200193d5bd403bfe3f83e5b8be25a3163643a48607c89687dd4c880fa7896"
MARKER = 'mode:"demo", endpoint:""'
PUBLIC = {"index.html", "application.html", "success.html", "assets/css/site.css",
          "assets/css/bootstrap-grid.min.css", "assets/icons/logo.svg", "assets/images/hero.svg",
          "assets/images/qr.png", "assets/js/site.js", "assets/js/form.js", "config/form-schema.json"}


def versions():
    info = json.loads(Path("config/release.json").read_text("utf8"))
    schema = json.loads(Path("config/form-schema.json").read_text("utf8"))
    assert set(info) == {"web_version","backend_version"}
    for key in ("form_schema_version","data_contract_version"):
        info[key] = schema[key]
    assert all(re.fullmatch(r"\d+\.\d+\.\d+",v) for v in info.values())
    return info


def endpoint_check(url):
    assert re.fullmatch(r"https://script\.google\.com/macros/s/[\w-]+/exec",url)
    assert sha256(url.encode()).hexdigest() == TARGET_HASH, "Unrecognized deployment"


def check_closed(url):
    endpoint_check(url)
    request = Request(url,data=b"{}",headers={"Content-Type":"text/plain;charset=UTF-8"})
    with urlopen(request,timeout=25) as response:
        assert response.url.startswith("https://script.googleusercontent.com/")
        result = json.load(response)
    assert result.get("ok") is False and result.get("error") == "CLOSED"
    assert all(result.get(k)==v for k,v in versions().items())
    print("PASS closed and compatible",versions())


def render(output, mode="demo", endpoint="", environment="local"):
    assert mode in {"demo","maintenance","live"}
    if mode == "live":
        endpoint_check(endpoint)
    else:
        endpoint = ""
    revision = os.environ.get("GITHUB_SHA","local")
    if environment == "pages":
        assert re.fullmatch("[0-9a-f]{40}",revision)
        assert os.environ.get("GITHUB_REF")=="refs/heads/main"
    info = dict(versions(),commit=revision,environment=environment,mode=mode)
    source = Path("assets/js/site.js").read_text("utf8")
    assert source.count(MARKER)==1 and source.count("/* RELEASE */{}")==1
    source = source.replace("/* RELEASE */{}",json.dumps(info,sort_keys=True))
    source = source.replace(MARKER,f'mode:"{mode}", endpoint:"{endpoint}"')
    (output/"assets/js/site.js").write_text(source,encoding="utf8")
    assert all(not p.is_symlink() for p in output.rglob("*"))
    assert {p.relative_to(output).as_posix() for p in output.rglob("*") if p.is_file()} == PUBLIC
    print("Release",info)


def smoke(output):
    for attempt in range(8):
        try:
            for name in ["","application.html","success.html","config/form-schema.json",
                         "assets/js/site.js","assets/js/form.js"]:
                with urlopen(ROOT+name,timeout=10) as response:
                    assert response.status == 200 and response.url == ROOT+name
                    assert response.read().replace(b"\r\n",b"\n") == (output/(name or "index.html")).read_bytes().replace(b"\r\n",b"\n"),name
            print("PASS Pages HTTPS, public mode, versions, revision and pages")
            return
        except (AssertionError,OSError):
            if attempt == 7:
                raise
            time.sleep(10)


if __name__ == "__main__":
    action = sys.argv[1]
    url = os.getenv("CREDITLAB_EXEC","")
    mode = os.getenv("SITE_MODE") or "demo"
    if action == "closed":
        check_closed(url)
    elif action in ("stage","smoke"):
        if mode in ("live","maintenance") and action=="stage":
            check_closed(url)
        render(Path("_site"),mode,url,"pages")
        if action=="smoke":
            smoke(Path("_site"))
    else:
        raise ValueError("Invalid action")
