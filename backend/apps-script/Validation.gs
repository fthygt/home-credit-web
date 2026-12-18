function fail_(code) {
  throw {publicCode: code};
}

function object_(v) {
  return v !== null && typeof v === "object" && !Array.isArray(v);
}

function parse_(e) {
  const post = e && e.postData;
  if (!post || typeof post.contents !== "string" || !/^(text\/plain|application\/json)(;|$)/i.test(post.type)) fail_("FORMAT");
  if (e.contentLength > MAX_BYTES || post.contents.length > MAX_BYTES ||
      Utilities.newBlob(post.contents).getBytes().length > MAX_BYTES) fail_("SIZE");
  let body;
  try { body = JSON.parse(post.contents); } catch (_) { fail_("JSON"); }
  const allowed = ["web_version","backend_version","form_schema_version","data_contract_version","is_demo","idempotency_key","answers"];
  if (!object_(body) || Object.keys(body).some(k => !allowed.includes(k)) ||
      !object_(body.answers) || body.is_demo !== true ||
      typeof body.idempotency_key !== "string" || body.idempotency_key.length !== 36 || !UUID.test(body.idempotency_key)) fail_("REQUEST");
  const schema = schema_();
  if (body.web_version !== release_().web_version || body.backend_version !== release_().backend_version ||
      body.form_schema_version !== schema.form_schema_version ||
      body.data_contract_version !== schema.data_contract_version) fail_("VERSION");
  const fields = fields_();
  const answers = body.answers;
  if (Object.keys(answers).some(k => !fields.some(f => f.id === k))) fail_("FIELD");
  const matches = rule => Object.prototype.hasOwnProperty.call(answers,rule.field) && answers[rule.field] === rule.equals;
  const values = fields.map(f => {
    const present = Object.prototype.hasOwnProperty.call(answers,f.id);
    if (f.visible_when && !matches(f.visible_when)) {
      if (present) fail_("HIDDEN");
      return "";
    }
    const required = f.required || (f.required_when && matches(f.required_when));
    const value = answers[f.id];
    if (!present || value === "") {
      if (required) fail_("REQUIRED");
      return "";
    }
    if (typeof value === "string" && (value.length > 100 || !value.trim() ||
        /^[\s\uFEFF]*[=+@-]|[<>\x00-\x1F]/.test(value))) fail_("UNSAFE");
    if (["select","radio"].includes(f.type)) {
      if (typeof value !== "string" || !Object.prototype.hasOwnProperty.call(f.options,value)) fail_("OPTION");
    } else if (["checkbox","boolean"].includes(f.type)) {
      if (typeof value !== "boolean" || (required && f.type === "checkbox" && !value)) fail_("BOOLEAN");
    } else if (["number","decimal","range","integer"].includes(f.type)) {
      if (!Number.isFinite(value)) fail_("NUMBER");
      const units = (value - (f.min || 0)) / (f.step || 1);
      if (value < f.min || value > f.max ||
          (f.type === "integer" && !Number.isSafeInteger(value)) ||
          ((f.step || f.type === "range") && Math.abs(units - Math.round(units)) > 1e-7)) fail_("NUMBER");
    } else {
      // Free text requires a separate privacy review before collection.
      fail_("FIELD");
    }
    return value;
  });
  return {key: body.idempotency_key, values};
}
