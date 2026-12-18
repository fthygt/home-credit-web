"use strict";
const get = id => document.getElementById(id);
const form = document.querySelector("form");
const heading = document.querySelector("h1");
const statusBox = get("status");
const numeric = ["number", "integer", "decimal", "range"];
const checks = ["boolean", "checkbox"];
const choices = ["select", "radio"];
const node = (tag, text = "", className = "") => {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
};
const empty = value => value == null || value === "";
const match = (rule, values) => !rule || values[rule.field] === rule.equals;
const visible = (field, values) => field.enabled !== false && match(field.visible_when, values);
const required = (field, values) => field.required || !!field.required_when && match(field.required_when, values);
const step = field => field.step ?? (["integer", "range"].includes(field.type) ? 1 : "any");

function errorFor(field, values) {
  const value = values[field.id];
  if (!visible(field, values)) return "";
  if (empty(value) || (field.type === "checkbox" && !value))
    return required(field, values) ? "Bu alan zorunludur." : "";
  if (checks.includes(field.type)) return typeof value === "boolean" ? "" : "Seçimi kontrol edin.";
  if (choices.includes(field.type)) return Object.hasOwn(field.options, value) ? "" : "Geçerli bir seçenek seçin.";
  if (field.type === "text") return typeof value === "string" && value.trim() ? "" : "Bir metin girin.";
  if (!Number.isFinite(value)) return "Geçerli bir sayı girin.";
  if (field.type === "integer" && !Number.isInteger(value)) return "Tam sayı girin.";
  if (value < field.min) return "En az " + field.min + " girin.";
  if (value > field.max) return "En fazla " + field.max + " girin.";
  const units = (value - (field.min ?? 0)) / step(field);
  if (Math.abs(units - Math.round(units)) > 1e-7) return "Adım değeri " + step(field) + " olmalı.";
  return "";
}

function validateSchema(schema) {
  const ensure = condition => { if (!condition) throw Error("schema"); };
  const string = value => typeof value === "string" && value.trim();
  const known = new Map();
  const samples = Object.create(null);
  ensure(Array.isArray(schema.sections) && schema.sections.length && Array.isArray(schema.feature_mappings));
  for (const key of ["form_schema_version", "data_contract_version"])
    ensure(/^\d+\.\d+\.\d+$/.test(schema[key]) && schema.metadata_example[key] === schema[key]);
  ensure(schema.metadata_example.is_demo === true);
  for (const section of schema.sections) {
    ensure(string(section.title) && Array.isArray(section.fields) && section.fields.some(f => f.enabled !== false));
    for (const f of section.fields) {
      ensure(string(f.id) && /^[a-z][a-z0-9_]*$/.test(f.id) && !known.has(f.id) && string(f.label));
      ensure(["text", ...numeric, ...checks, ...choices].includes(f.type));
      for (const key of ["required","enabled"]) ensure(!(key in f) || typeof f[key] === "boolean");
      for (const key of ["placeholder","description"]) ensure(!(key in f) || string(f[key]));
      if (choices.includes(f.type)) {
        ensure(f.options && typeof f.options === "object" && !Array.isArray(f.options));
        ensure(Object.keys(f.options).length && Object.entries(f.options).every(([k,v]) => string(k) && string(v)));
      }
      for (const key of ["min","max","step"]) ensure(!(key in f) || Number.isFinite(f[key]));
      ensure(!(f.min > f.max) && !(f.step <= 0));
      for (const key of ["visible_when","required_when"]) {
        if (!(key in f)) continue;
        const rule = f[key];
        ensure(known.has(rule.field) && Object.keys(rule).length === 2 && Object.hasOwn(rule,"equals"));
        ensure(!errorFor({...known.get(rule.field),visible_when:null,enabled:true}, {[rule.field]:rule.equals}));
      }
      known.set(f.id, f);
      for (const key of ["default","sample"]) {
        if (key in f) ensure(!errorFor({...f,visible_when:null,enabled:true}, {[f.id]:f[key]}));
      }
      if (visible(f,samples)) samples[f.id] = f.sample ?? initial(f);
      ensure(!errorFor(f,samples));
    }
  }
}

function initial(f) {
  return f.default ?? (checks.includes(f.type) ? false : f.type === "range" ? f.min ?? 0 : "");
}

async function submitDemo(schema, answers, mode = "demo") {
  if (mode !== "demo") throw Error("Live disabled");
  const payload = {
    application_id: "DEMO-" + crypto.randomUUID().replaceAll("-", "").slice(0,12).toUpperCase(),
    submitted_at: new Date().toISOString(),
    form_schema_version: schema.form_schema_version,
    data_contract_version: schema.data_contract_version,
    source: "web", is_demo: true, answers: {...answers}
  };
  await new Promise(resolve => setTimeout(resolve, 350));
  return {id: payload.application_id, time: Date.parse(payload.submitted_at)};
}

const retries = new Map();
// A modest cost per new key. The server checks it before any spreadsheet access.
async function publicKey() {
  const encoder = new TextEncoder();
  for (let i = 0; i < 8192; i++) {
    const key = crypto.randomUUID();
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(key)));
    if (hash[0] === 0) return key;
  }
  throw Error("BUSY");
}

async function submitApplication(schema, answers) {
  if (maintenance) throw Error("MAINTENANCE");
  if (!storedMode) return submitDemo(schema, answers, submission.mode);
  if (!release.web_version || !release.backend_version ||
      release.form_schema_version !== schema.form_schema_version ||
      release.data_contract_version !== schema.data_contract_version) throw Error("VERSION");
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(submission.endpoint)) throw Error("CONFIG");
  const normalized = Object.fromEntries(Object.keys(answers).sort().map(k => [k,answers[k]]));
  const body = {answers:normalized, is_demo:true, web_version:release.web_version,
    backend_version:release.backend_version, form_schema_version:schema.form_schema_version,
    data_contract_version:schema.data_contract_version};
  const fingerprint = JSON.stringify(body);
  if (!retries.has(fingerprint)) retries.set(fingerprint, await publicKey());
  body.idempotency_key = retries.get(fingerprint);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), submission.timeout);
  try {
    const response = await fetch(submission.endpoint, {
      method:"POST", body:JSON.stringify(body), headers:{"Content-Type":"text/plain;charset=UTF-8"},
      mode:"cors", redirect:"follow", credentials:"omit", referrerPolicy:"no-referrer", signal:controller.signal
    });
    if (!response.ok || response.type === "opaque") throw Error("HTTP");
    const result = await response.json();
    if (result?.ok === false && ["VERSION","LIMIT","CLOSED","BUSY","STORAGE"].includes(result.error))
      throw Error(result.error);
    for (const key of ["web_version","backend_version","form_schema_version","data_contract_version"])
      if (result?.[key] !== body[key]) throw Error("VERSION");
    if (result.ok !== true || result.status !== "stored" || result.is_demo !== true ||
        result.idempotency_key !== body.idempotency_key || typeof result.application_id !== "string" ||
        !uuidPattern.test(result.application_id) || typeof result.submitted_at !== "string" ||
        new Date(result.submitted_at).toISOString() !== result.submitted_at) throw Error("UNCONFIRMED");
    return {stored:true,id:result.application_id,time:Date.parse(result.submitted_at),received:Date.now()};
  } finally {
    clearTimeout(timer);
  }
}

function start(schema) {
  validateSchema(schema);
  const sections = schema.sections;
  const fields = sections.flatMap(section => section.fields);
  const values = Object.create(null);
  const controls = new Map();
  let index = 0;
  let busy = false;

  function sync() {
    for (const f of fields) {
      const active = visible(f, values);
      if (!active) delete values[f.id];
      else if (!Object.hasOwn(values, f.id)) values[f.id] = initial(f);
      const item = controls.get(f);
      if (!item) continue;
      item.group.hidden = !active;
      item.label.textContent = f.label + (required(f, values) ? " *" : "");
      for (const input of item.inputs) {
        input.disabled = !active;
        input.required = required(f, values) && f.type !== "boolean";
        if (!active) {
          input.checked = false;
          if (input.type !== "radio") input.value = "";
        } else if (input.type === "radio") input.checked = values[f.id] === input.value;
        else if (input.type === "checkbox") input.checked = values[f.id];
        else if (document.activeElement !== input) input.value = values[f.id];
      }
      if (f.type === "range") item.label.append(" · " + values[f.id]);
    }
  }

  function showError(item, message) {
    item.error.textContent = message;
    for (const input of item.inputs) input.setAttribute("aria-invalid", String(!!message));
  }

  function addField(f) {
    if (f.enabled === false) return;
    const group = node("div","","group");
    const radio = f.type === "radio";
    const label = node(radio ? "span" : "label","","label");
    const error = node("div","","error");
    const hint = node("small", f.description);
    const id = "field-" + f.id;
    label.id = id + "-label";
    if (radio) {
      group.setAttribute("role","radiogroup");
      group.setAttribute("aria-labelledby", label.id);
    } else label.htmlFor = id;
    hint.id = id + "-hint";
    error.id = id + "-error";
    error.setAttribute("role","alert");
    const item = {group,label,error,inputs:[]};
    controls.set(f,item);
    if (!checks.includes(f.type)) group.append(label);
    for (const option of radio ? Object.keys(f.options) : [null]) {
      const input = node(f.type === "select" ? "select" : "input");
      input.id = radio ? id + "-" + item.inputs.length : id;
      input.name = id;
      input.setAttribute("aria-describedby", hint.id + " " + error.id);
      if (f.type === "select") {
        input.add(new Option(f.placeholder || "Seçin", ""));
        for (const [value, text] of Object.entries(f.options)) input.add(new Option(text,value));
      } else {
        input.type = checks.includes(f.type) ? "checkbox" : ["integer","decimal"].includes(f.type) ? "number" : f.type;
        if (radio) input.value = option;
        if (numeric.includes(f.type)) {
          input.step = step(f);
          for (const key of ["min","max"]) if (key in f) input[key] = f[key];
        }
        input.placeholder = f.placeholder || "";
      }
      item.inputs.push(input);
      if (radio || checks.includes(f.type)) {
        const choice = radio ? node("label") : label;
        choice.className = "choice";
        if (radio) choice.append(input, f.options[option]);
        else {
          const caption = node("span");
          choice.append(input, caption);
          item.label = caption;
        }
        group.append(choice);
      } else group.append(input);
      input.oninput = () => {
        values[f.id] = checks.includes(f.type) ? input.checked :
          numeric.includes(f.type) ? (input.value || input.validity.badInput ? input.valueAsNumber : "") : input.value;
        showError(item, "");
        sync();
      };
    }
    group.append(hint,error);
    get("fields").append(group);
  }

  function preview() {
    for (const section of sections) {
      const list = node("dl");
      for (const f of section.fields) {
        if (!visible(f,values)) continue;
        const value = values[f.id];
        const text = empty(value) ? "Belirtilmedi" : checks.includes(f.type) ? (value ? "Evet" : "Hayır") :
          choices.includes(f.type) ? f.options[value] : String(value);
        list.append(node("dt",f.label),node("dd",text));
      }
      get("fields").append(node("h2",section.title),list);
    }
    const consent = node("input");
    consent.type = "checkbox";
    consent.id = "consent";
    const label = node("label","","choice");
    label.append(consent, storedMode ? "Yalnızca kurgusal bilgi kullandım. Örnek yanıtların özel Google tablosuna kaydedilmesini kabul ediyorum." :
      "Yalnızca kurgusal bilgi kullandım. Bu işlemin eğitim demosu olduğunu anladım.");
    const error = node("div","","error");
    error.id = "consent-error";
    error.setAttribute("role","alert");
    consent.setAttribute("aria-describedby",error.id);
    consent.onchange = () => error.textContent = "";
    get("fields").append(label,error);
  }

  function render(focus = true) {
    controls.clear();
    const last = index === sections.length;
    get("fields").replaceChildren();
    get("count").textContent = "Adım " + (index+1) + " / " + (sections.length+1);
    get("track").replaceChildren(...Array.from({length:sections.length+1},(_,i) => node("i","",i<=index?"filled":"")));
    heading.textContent = last ? "Başvuru önizlemesi" : sections[index].title;
    get("back").hidden = index === 0;
    get("next").textContent = last ? (storedMode ? "Örnek kaydı gönder" : "Demoyu tamamla") : "Devam et →";
    get("sample").hidden = last;
    statusBox.textContent = "";
    if (last) preview();
    else sections[index].fields.forEach(addField);
    sync();
    if (focus) heading.focus();
  }

  function fill(sample) {
    if (busy) return;
    for (const f of fields) values[f.id] = sample ? f.sample ?? initial(f) : initial(f);
    if (!sample) index = 0;
    sync();
    render();
    if (sample) statusBox.textContent = "Tüm adımlar örnek verilerle dolduruldu.";
  }
  get("reset").onclick = () => fill(false);
  get("sample").onclick = () => fill(true);
  get("back").onclick = () => { if (!busy && index) { index--; render(); } };
  form.onsubmit = async event => {
    event.preventDefault();
    if (busy) return;
    const last = index === sections.length;
    for (const section of last ? sections : [sections[index]]) {
      const invalid = section.fields.filter(f => errorFor(f,values));
      if (invalid.length) {
        if (last) { index = sections.indexOf(section); render(); }
        for (const f of invalid) showError(controls.get(f), errorFor(f,values));
        controls.get(invalid[0]).inputs[0].focus();
        return;
      }
    }
    if (!last) { index++; render(); return; }
    if (!get("consent").checked) {
      get("consent-error").textContent = "Devam etmek için demo kullanımını onaylayın.";
      get("consent").focus();
      return;
    }
    busy = true;
    for (const button of document.querySelectorAll("button,#consent")) button.disabled = true;
    statusBox.textContent = get("next").textContent = "Hazırlanıyor…";
    try {
      const receipt = await submitApplication(schema,values);
      sessionStorage.setItem("creditlab-receipt",JSON.stringify(receipt));
      location.replace("success.html");
    } catch (error) {
      busy = false;
      for (const button of document.querySelectorAll("button,#consent")) button.disabled = false;
      get("next").textContent = storedMode ? "Tekrar dene" : "Demoyu tamamla";
      const messages = new Map([
        ["CLOSED","Başvuru kabulü kapalı veya sunum süresi doldu."],
        ["LIMIT","Başvuru sınırına ulaşıldı. Sunum sorumlusuna danışın."],
        ["VERSION","Sürümler uyuşmuyor. Sunum sorumlusuna danışın."],
        ["CONFIG","Sunum bağlantısı kullanılamıyor."],
        ["BUSY","Sistem meşgul. Aynı yanıtlarla tekrar deneyin."]
      ]);
      statusBox.textContent = storedMode ?
        "Kayıt doğrulanamadı. " + (messages.get(error.message) || "Sayfayı yenilemeden aynı yanıtlarla tekrar deneyin.") :
        "Demo tamamlanamadı. Tarayıcı oturum izinlerini kontrol edin.";
      statusBox.scrollIntoView({block:"center"});
    }
  };
  form.hidden = get("reset").hidden = false;
  render(false);
}

if (!maintenance) fetch("config/form-schema.json", {mode:"same-origin",redirect:"error"})
  .then(response => {
    if (!response.ok) throw Error("Unavailable");
    return response.json();
  })
  .then(start)
  .catch(() => {
    form.hidden = get("reset").hidden = true;
    statusBox.setAttribute("role","alert");
    statusBox.textContent = "Form yüklenemedi. Sayfayı yenileyin veya daha sonra tekrar deneyin.";
  });
