"""Validate static references and stage only public demo files."""
import json
import os
import shutil
from html.parser import HTMLParser
from pathlib import Path
from release import render

pages = {"index.html", "application.html", "success.html"}
files = pages | {
    "assets/css/site.css", "assets/css/bootstrap-grid.min.css",
    "assets/icons/logo.svg", "assets/images/hero.svg", "assets/images/qr.png",
    "assets/js/site.js", "assets/js/form.js", "config/form-schema.json",
}


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []

    def handle_starttag(self, tag, attrs):
        assert tag not in {"iframe", "object", "embed", "base"}
        if tag == "script":
            assert "src" in dict(attrs)
        for key, value in attrs:
            assert not key.startswith("on")
            if key in {"href", "src"} and not value.startswith("#"):
                assert value in files and Path(value).is_file(), value
                self.links.append(value)


for name in pages:
    parser = Page()
    parser.feed(Path(name).read_text(encoding="utf-8"))
    parser.close()
    assert "assets/css/site.css" in parser.links
    assert pages.intersection(parser.links)

schema = json.loads(Path("config/form-schema.json").read_text(encoding="utf-8"))
metadata = schema["metadata_example"]
assert metadata["is_demo"] is True
assert metadata["application_id"] is metadata["submitted_at"] is None
assert metadata["source"] == "web"
for key in ("form_schema_version", "data_contract_version"):
    assert schema[key] == metadata[key]
assert schema["sections"] and isinstance(schema["feature_mappings"], list)
print("PASS: HTML links and demo schema")

output = Path("_site")
output.mkdir()
for name in sorted(files):
    source = Path(name)
    assert source.resolve() == Path.cwd() / source
    target = output / name
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)
assert {p.relative_to(output).as_posix() for p in output.rglob("*") if p.is_file()} == files
render(output, environment="test" if os.getenv("CI") else "local")
print("PASS:", len(files), "public files")
