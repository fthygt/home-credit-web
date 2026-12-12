"""Read only local owner exports. Never print identifiers or raw cell values."""
from datetime import datetime
import json
from pathlib import Path
import sys
from uuid import UUID
from openpyxl import load_workbook

private = Path("quality-private")
schema = json.loads(Path("config/form-schema.json").read_text("utf8"))
fields = [f for s in schema["sections"] for f in s["fields"]]
header = ["application_id","submitted_at","form_schema_version","data_contract_version",
          "source","is_demo","submission_status","idempotency_key"]+[f["id"] for f in fields]


def audit(name):
    book = load_workbook(private/name,read_only=True,data_only=False,keep_links=False)
    assert set(book.sheetnames)=={"raw_applications","validated_applications","submission_logs",
                                  "schema_versions","data_dictionary"}
    rows = []
    for cells in book["raw_applications"].iter_rows():
        if all(c.value is None for c in cells):
            continue
        assert not any(c.data_type=="f" for c in cells)
        assert all(c.value is None for c in cells[len(header):])
        values = [c.value for c in cells[:len(header)]]
        rows.append(values+[None]*(len(header)-len(values)))
    book.close()
    assert rows.pop(0)==header and len(set(header))==len(header)
    for col in (0,7):
        assert len({UUID(row[col]) for row in rows})==len(rows)
        assert all(UUID(row[col]).version==4 for row in rows)
    for row in rows:
        assert row[1].endswith("Z") and datetime.fromisoformat(row[1].replace("Z","+00:00")).utcoffset().total_seconds()==0
        assert row[2:5]==[schema["form_schema_version"],schema["data_contract_version"],"web"]
        assert row[5] is True and row[6]=="stored"
        for f,v in zip(fields,row[8:]):
            if f.get("visible_when") and row[8]=="cash":
                assert v is None
            elif "options" in f:
                assert v in f["options"]
            elif f["type"]=="boolean":
                assert type(v) is bool
            else:
                assert type(v) in (float,int) and f["min"]<=v<=f["max"]
                assert f["type"]!="integer" or int(v)==v
    print("PASS export",name,"rows",len(rows),"columns",len(header),"unique ids, UTC, types and metadata")
    return rows


before = audit("before.xlsx")
assert len(before)==6
if "--after" in sys.argv:
    after = audit("after.xlsx")
    assert before==after[:len(before)]
    print("PASS preserved",len(before))
    expected = json.loads((private/"expected.json").read_text("utf8"))
    assert len(expected)==4 and len(after)==len(before)+4
    for r in expected:
        body=r["body"]
        row=next(row for row in after[6:] if row[0]==r["id"])
        assert row[1]==r["time"] and row[7]==body["idempotency_key"]
        assert row[8:]==[body["answers"].get(k) for k in header[8:]]
    print("PASS all four receipts, timestamps, keys and answers including cash blank")
