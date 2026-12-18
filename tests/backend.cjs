// Local Apps Script service doubles. No Google connection.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const crypto = require("node:crypto");
const schema = JSON.parse(fs.readFileSync("config/form-schema.json"));
let state = {}, tabs, busy = false, broken = false, privateFile = true, loseAck = false;
const props = {
  getProperty:k => state[k], setProperty:(k,v) => state[k]=v,
  setProperties:o => Object.assign(state,o), deleteProperty:k => delete state[k]
};
const unpack = row => row.values.map(c => Object.values(c.userEnteredValue || {})[0] ?? "");
const api = {
  create:o => {
    tabs = o.sheets.map(s => ({properties:s.properties,rows:s.data[0].rowData.map(unpack)}));
    return {spreadsheetId:"private",spreadsheetUrl:"mock"};
  },
  get:() => ({sheets:tabs}),
  Values:{get:(_,range) => ({values:tabs.find(t=>t.properties.title===range.split("!")[0]).rows})},
  batchUpdate:({requests}) => {
    if (broken) throw Error("internal details");
    for (const {appendCells:a} of requests) tabs[a.sheetId-1].rows.push(unpack(a.rows[0]));
    if (loseAck) throw Error("lost acknowledgement");
  }
};
const ctx = vm.createContext({
  console, PropertiesService:{getScriptProperties:()=>props},
  LockService:{getScriptLock:()=>({tryLock:()=>busy?false:(busy=true),releaseLock:()=>busy=false})},
  Sheets:{Spreadsheets:api},
  Drive:{Files:{list:()=>({})},Permissions:{list:()=>({permissions:privateFile?[{type:"user",role:"owner"}]:[]})}},
  Utilities:{DigestAlgorithm:{SHA_256:"sha256"}, Charset:{UTF_8:"utf8"},
    computeDigest:(alg,text)=>crypto.createHash(alg).update(text).digest(),getUuid:crypto.randomUUID,newBlob:s=>({getBytes:()=>Buffer.from(s)})},
  ContentService:{createTextOutput:text=>({setMimeType:()=>JSON.parse(text)}),MimeType:{JSON:1}}
});
vm.runInContext(fs.readFileSync("google-setup/Code.gs","utf8"),ctx);
assert.deepEqual(JSON.parse(JSON.stringify(ctx.schema_())),schema);
// Keep the test clock inside the release even after the real intake deadline.
let clock = Date.parse("2026-12-18T12:00:00Z");
ctx.Date = class extends Date {
  constructor(...args) { super(...(args.length ? args : [clock])); }
  static now() { return clock; }
};
ctx.setupPipeline();
ctx.verifyPipeline();
const mapping = fs.readFileSync("docs/integration-data-contract.md","utf8")
  .split(/\r?\n/).filter(line=>/^\| [A-S] \|/.test(line)).map(line=>line.split("|")[2].trim());
assert.deepEqual([...tabs[0].rows[0]],mapping.slice(0,17));
assert.deepEqual([...tabs[1].rows[0]],mapping);
const permissions = ctx.Drive.Permissions;
const originalList = permissions.list;
permissions.list = ()=>({permissions:[...originalList().permissions,{type:"user",role:"reader"}]});
assert.throws(()=>ctx.verifyPipeline());
permissions.list = originalList;
assert.throws(()=>ctx.setupPipeline());
ctx.testPrivateWrite();
assert.equal(tabs[1].rows.length,1);
const sample = () => ({
  ...ctx.release_(),
  idempotency_key:crypto.randomUUID(),is_demo:true,form_schema_version:schema.form_schema_version,
  data_contract_version:schema.data_contract_version,
  answers:Object.fromEntries(schema.sections.flatMap(s=>s.fields.map(f=>[f.id,f.sample])))
});
const post = b => ctx.doPost({postData:{type:"text/plain",contents:typeof b==="string"?b:JSON.stringify(b)}});
const request = sample();
assert.equal(post(request).error,"CLOSED");
assert.equal(typeof ctx.doGet,"undefined");
assert.equal(Object.hasOwn(post(request),"answers"),false);
assert.throws(()=>ctx.enableApprovedWindow());
state.approved_once="yes";
assert.throws(()=>ctx.enableApprovedWindow(),e=>e.publicCode==="SET_LIMITS");
state.presentation_minutes="5";
state.presentation_max="2";
for (const key of ["presentation_minutes","presentation_max"]) {
  const original = state[key];
  for (const value of ["0","1.5","999","bad"]) {
    state[key]=value;
    assert.throws(()=>ctx.enableApprovedWindow(),e=>e.publicCode==="SET_LIMITS");
  }
  state[key]=original;
}
ctx.enableApprovedWindow();
assert.equal(state.approved_once,"no");
const current=state.window_version;
state.window_version="0.0.1";
assert.equal(post(sample()).error,"CLOSED");
state.window_version=current;
assert.equal(post("{").error,"JSON");
assert.equal(post("x".repeat(8193)).error,"SIZE");
for (const [code,change] of [
  ["REQUIRED",b=>delete b.answers.amt_credit],
  ["REQUIRED",b=>delete b.answers.amt_goods_price],
  ["NUMBER",b=>b.answers.amt_credit="1"],
  ["NUMBER",b=>b.answers.amt_credit={toString:null}],
  ["NUMBER",b=>b.answers.amt_credit=0],
  ["NUMBER",b=>b.answers.amt_credit=1000001],
  ["NUMBER",b=>b.answers.amt_income_total=1.123],
  ["NUMBER",b=>b.answers.amt_credit=14000.5],
  ["NUMBER",b=>b.answers.amt_income_total=10000000.01],
  ["NUMBER",b=>b.answers.amt_income_total=0],
  ["REQUIRED",b=>delete b.answers.amt_income_total],
  ["BOOLEAN",b=>b.answers.flag_own_car=1],
  ["OPTION",b=>b.answers.name_income_type="other"],
  ["FIELD",b=>b.answers.other=true],
  ["HIDDEN",b=>b.answers.name_contract_type="cash"],
  ["VERSION",b=>b.form_schema_version="9"],
  ["VERSION",b=>b.data_contract_version="9"],
  ["VERSION",b=>b.backend_version="9"],
  ["VERSION",b=>delete b.web_version],
  ["REQUEST",b=>b.is_demo=false],
  ["REQUEST",b=>b.application_id="fake"],
  ["REQUEST",b=>b.submitted_at="2020-01-01"],
  ["REQUEST",b=>b.source="other"],
  ["REQUEST",b=>b.idempotency_key="not-a-uuid"],
  ["REQUEST",b=>delete b.idempotency_key],
  ["REQUEST",b=>b.submission_enabled=true],
  ["REQUEST",b=>b.action="read"],
  ["VERSION",b=>b.form_schema_version="0.1.0"],
  ["UNSAFE",b=>b.answers.name_income_type="<b>example</b>"],
  ["UNSAFE",b=>b.answers.name_income_type="  =1+1"],
  ["UNSAFE",b=>b.answers.name_income_type="<script>"]
]) {
  const b=sample();
  change(b);
  assert.equal(post(b).error,code);
}
assert.equal(tabs[0].rows.length,2);
request.answers.amt_income_total=180000.37;
const result = post(request);
assert.equal(result.ok,true);
assert.equal(tabs[0].rows[2][tabs[0].rows[0].indexOf("amt_income_total")],180000.37);
assert.match(result.submitted_at,/\.\d{3}Z$/);
assert.equal(tabs[0].rows[2][1],result.submitted_at);
assert.equal(post(request).application_id,result.application_id);
request.answers.amt_credit++;
assert.equal(post(request).error,"CONFLICT");
assert.equal(tabs[0].rows.length,3);
busy=true;
assert.equal(post(sample()).error,"BUSY");
busy=false;
privateFile=false;
assert.equal(post(sample()).error,"PRIVACY");
privateFile=true;
broken=true;
assert.equal(post(sample()).error,"STORAGE");
broken=false;
loseAck=true;
const retry=sample();
retry.answers.amt_income_total=249000.01;
retry.answers.amt_credit=320000;
retry.answers.name_contract_type="cash";
delete retry.answers.amt_goods_price;
assert.equal(post(retry).error,"STORAGE");
loseAck=false;
const repeated=post(retry);
assert.equal(repeated.duplicate,true);
assert.notEqual(repeated.application_id,result.application_id);
for (const field of ["amt_income_total","amt_credit"]) {
  assert.equal(tabs[0].rows[3][tabs[0].rows[0].indexOf(field)],retry.answers[field]);
}
assert.equal(post(sample()).error,"LIMIT");
assert.equal(tabs[0].rows.length,4);
assert.equal(tabs[2].rows.length,4);
state.minute=new Date().toISOString().slice(0,16)+"|15";
assert.equal(post(sample()).error,"LIMIT");
state.until_ms="1";
assert.equal(post(sample()).error,"CLOSED");
assert.throws(()=>ctx.enableApprovedWindow(),e=>e.publicCode==="APPROVAL");
ctx.disableSubmissions();
ctx.enterMaintenance();
state.approved_once="yes";
assert.throws(()=>ctx.enableApprovedWindow(),e=>e.publicCode==="CLOSE_FIRST");
assert.equal(post(sample()).error,"CLOSED");
ctx.returnToDemo();
assert.equal(post(sample()).error,"CLOSED");
assert.equal(post(sample()).backend_version,ctx.release_().backend_version);
assert.equal(state.submission_enabled,"false");
assert.equal(busy,false);
console.log("PASS local doubles: schema, validation, privacy, lock, limits, retry; expected=3 actual=3");
const history = JSON.stringify(tabs[0].rows);
Object.assign(state,{minute:"",approved_once:"yes"});
ctx.enableApprovedWindow();
const cash = sample();
cash.answers.name_contract_type="cash";
delete cash.answers.amt_goods_price;
const a = post(cash);
const b = post({...cash,idempotency_key:crypto.randomUUID()});
assert.equal(a.ok && b.ok,true);
assert.notEqual(a.application_id,b.application_id);
assert.equal(tabs[0].rows.at(-1)[10],"");
assert.equal(JSON.stringify(tabs[0].rows.slice(0,-2)),history);
const header=tabs[0].rows[0];
tabs[0].rows[0]=[...header,"future_field"];
assert.equal(post(sample()).error,"SCHEMA");
tabs[0].rows[0]=header;
assert.equal(tabs[0].rows.length,6);
assert.equal(JSON.stringify(tabs[0].rows.slice(0,-2)),history);
ctx.disableSubmissions();
console.log("PASS isolated migration guard, historical rows unchanged, new keys and blank cell; expected=5 actual=5");

clock = Date.parse("2026-12-20T12:00:00Z");
const mined = (valid=true) => {
  const req = sample();
  do { req.idempotency_key=crypto.randomUUID(); }
  while ((crypto.createHash("sha256").update(req.idempotency_key).digest()[0]===0)!==valid);
  return req;
};
const approve = () => { state.approved_once="yes"; ctx.enablePublicDemo(); };
assert.throws(()=>ctx.enablePublicDemo());
privateFile=false;
assert.throws(approve);
privateFile=true;
approve();
const initial=tabs[0].rows.length;
assert.equal(post(mined(false)).error,"BUSY");
const firstPublic=mined();
assert.equal(post(firstPublic).ok,true);
assert.equal(post(mined()).ok,true);
assert.equal(post(mined()).error,"LIMIT");
assert.equal(post(firstPublic).duplicate,true);
ctx.disableSubmissions();
assert.equal(post(mined()).error,"CLOSED");
approve();
assert.equal(post(mined()).error,"LIMIT");
assert.equal(tabs[0].rows.length,initial+2);
for (let i=0;i<4;i++) {
  clock+=86400000;
  assert.equal(post(mined()).ok,true);
  assert.equal(post(mined()).ok,true);
}
clock+=86400000;
assert.equal(post(mined()).error,"LIMIT");
clock=Date.parse("2027-01-01T00:00:00Z");
assert.equal(post(mined()).ok,true);
// A deployment update must cut off even a previously enabled longer window.
state.until_ms=String(Date.parse("2027-01-15T00:00:00Z"));
clock=Date.parse("2027-01-07T23:59:59.999Z");
assert.equal(ctx.open_(),true);
const beforeCutoff = JSON.stringify(tabs[0].rows);
clock+=1;
assert.equal(ctx.open_(),false);
assert.equal(post(mined()).error,"CLOSED");
assert.equal(JSON.stringify(tabs[0].rows),beforeCutoff);
state.public_demo="no";
state.approved_once="yes";
assert.equal(ctx.open_(),false);
assert.throws(()=>ctx.enableApprovedWindow(),e=>e.publicCode==="CLOSED");
assert.equal(post(mined()).error,"CLOSED");
assert.throws(approve);
console.log("PASS public privacy, key work, quotas, replay, emergency stop and expiry");
