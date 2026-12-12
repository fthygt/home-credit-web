"""Offline contract and reconciliation tests. No provider credentials required."""
from datetime import datetime
from decimal import Decimal
import json
from pathlib import Path
import re
import unittest
from uuid import uuid4

schema = json.loads(Path("config/form-schema.json").read_text(encoding="utf8"))
fields = [f for section in schema["sections"] for f in section["fields"]]
raw = ("application_id submitted_at form_schema_version data_contract_version source "
       "is_demo submission_status idempotency_key").split() + [f["id"] for f in fields]
target = raw + ["validated_at", "validation_status"]
uuid_pattern = r"(?i)[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}"


def validate(row):
    if list(row) != raw:
        return False
    if not all(re.fullmatch(uuid_pattern, str(row[k])) for k in (raw[0], raw[7])):
        return False
    stamp = str(row["submitted_at"])
    try:
        datetime.fromisoformat(stamp.replace("Z", "+00:00"))
    except ValueError:
        return False
    if not stamp.endswith("Z") or row["is_demo"] is not True:
        return False
    if [row[k] for k in raw[2:5]+raw[6:7]] != ["0.2.0", "0.1.0", "web", "stored"]:
        return False
    for field in fields:
        value = row[field["id"]]
        rule = field.get("visible_when")
        if rule and row[rule["field"]] != rule["equals"]:
            if value is not None:
                return False
        elif value is None:
            if field.get("required") or field.get("required_when"):
                return False
        elif "options" in field:
            if value not in field["options"]:
                return False
        elif field["type"] == "boolean":
            if type(value) is not bool:
                return False
        elif (type(value) not in (int, float) or not field["min"] <= value <= field["max"]
              or Decimal(str(value)) % Decimal(str(field.get("step", 1)))):
            return False
    return True


def reconcile(source, rows, historical):
    if not validate(source) or source["application_id"] in historical:
        return False
    expected = dict(source, validated_at=None, validation_status="backend_only")
    return (len(rows) == 1 and list(rows[0]) == target and rows[0] == expected
            and validate({k: rows[0][k] for k in raw}))


def decode_transport(value):
    match = re.fullmatch(
        r"v1[|](\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z)[|]([0-9]+(?:\.\d{1,2})?)", value)
    if not match:
        raise ValueError("transport format")
    stamp, income = match.groups()
    amount = Decimal(income)
    if not 1 <= amount <= 10000000:
        raise ValueError("income range")
    return datetime.fromisoformat(stamp.replace("Z", "+00:00")), amount, None


class Integration(unittest.TestCase):
    def test_transport(self):
        sql = Path("docs/typed-landing.sql").read_text(encoding="utf8")
        self.assertIn("t.transport_v_1 AS wire", sql)
        self.assertEqual(decode_transport("v1|2026-01-01T00:00:00.408Z|180000.37"),
                         (datetime.fromisoformat("2026-01-01T00:00:00.408+00:00"),
                          Decimal("180000.37"), None))
        self.assertIn("CAST(NULL AS TIMESTAMP)", sql)
        self.assertIn("AS NUMERIC", sql)
        stamp = "2026-01-01T23:59:59.011Z"
        for amount, cents in (("1.01", 101), ("180000.37", 18000037),
                              ("9999999.99", 999999999), ("10000000", 1000000000)):
            instant, income, validated = decode_transport(f"v1|{stamp}|{amount}")
            self.assertEqual(instant.microsecond, 11000)
            self.assertEqual(instant.utcoffset().total_seconds(), 0)
            self.assertEqual(income * 100, cents)
            self.assertIsNone(validated)
        for bad in ("0", "1.001", "1,23", "10000000.01", "", "1e2"):
            with self.assertRaises(ValueError):
                decode_transport(f"v1|{stamp}|{bad}")
        with self.assertRaises(ValueError):
            decode_transport("v1|2026-01-01T23:59:59|180000.37")

    def setUp(self):
        self.row = dict(zip(raw, [str(uuid4()), "2026-01-01T00:00:00Z",
                                  schema["form_schema_version"], schema["data_contract_version"],
                                  "web", True, "stored", str(uuid4())]+[f["sample"] for f in fields]))
        self.copy = dict(self.row, validated_at=None, validation_status="backend_only")

    def test_columns(self):
        doc = Path("docs/integration-data-contract.md").read_text(encoding="utf8")
        self.assertEqual(re.findall(r"^\| ([A-S]) \| (\w+) \|", doc, re.M),
                         list(zip("ABCDEFGHIJKLMNOPQRS", target)))
        self.assertEqual(len(target), 19)
        sql = Path("docs/landing.sql").read_text(encoding="utf8")
        projection = sql.split("SELECT DISTINCT")[1].split("FROM")[0]
        self.assertEqual([line.rstrip(",").split()[-1] for line in projection.splitlines()
                          if line.strip()], target)

    def test_invalid(self):
        for key, value in dict(application_id="bad", submitted_at="yesterday", is_demo=1,
                               source="other", submission_status="pending", idempotency_key="",
                               form_schema_version="old", data_contract_version=None, extra=1,
                               amt_income_total=1.001, amt_goods_price=None, amt_credit="5",
                               cnt_children=False, flag_own_car="TRUE", name_income_type="x").items():
            with self.subTest(key=key):
                self.assertFalse(validate({**self.row, key: value}))
        self.assertTrue(validate(dict(self.row, name_contract_type="cash", amt_goods_price=None,
                                      flag_own_car=None)))

    def test_reconciliation(self):
        self.assertTrue(reconcile(self.row, [self.copy], set()))
        self.assertFalse(reconcile(self.row, [self.copy], {self.row["application_id"]}))
        for rows in ([], [self.copy]*2, [dict(self.copy, amt_credit=1)],
                     [dict(self.copy, flag_own_car=1)], [dict(self.copy, application_id=str(uuid4()))],
                     [dict(reversed(list(self.copy.items())))], [dict(self.copy, extra=None)]):
            self.assertFalse(reconcile(self.row, rows, set()))


if __name__ == "__main__":
    unittest.main(verbosity=2)
