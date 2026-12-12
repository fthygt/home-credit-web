const TITLE = "Home Credit – Application Pipeline";
const META = ["application_id","submitted_at","form_schema_version","data_contract_version",
  "source","is_demo","submission_status","idempotency_key"];
const MAX_BYTES = 8192;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function fields_() {
  return schema_().sections.flatMap(s => s.fields).filter(f => f.enabled !== false);
}

function headers_() {
  const names = META.concat(fields_().map(f => f.id));
  if (new Set(names).size !== names.length || names.some(n => !/^[a-z][a-z0-9_]*$/.test(n))) fail_("SCHEMA");
  return names;
}
