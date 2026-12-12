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
  Utilities:{getUuid:crypto.randomUUID,newBlob:s=>({getBytes:()=>Buffer.from(s)})},
  ContentService:{createTextOutput:text=>({setMimeType:()=>JSON.parse(text)}),MimeType:{JSON:1}}
});
vm.runInContext(fs.readFileSync("google-setup/Code.gs","utf8"),ctx);
assert.deepEqual(JSON.parse(JSON.stringify(ctx.schema_())),schema);
ctx.setupPipeline();
ctx.verifyPipeline();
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
assert.throws(()=>ctx.enableApprovedWindow());
state.approved_once="yes";
assert.throws(()=>ctx.enableApprovedWindow(),e=>e.publicCode==="SET_LIMITS");
state.presentation_minutes="5";
state.presentation_max="2";
ctx.enableApprovedWindow();
assert.equal(post("{").error,"JSON");
assert.equal(post("x".repeat(8193)).error,"SIZE");
for (const [code,change] of [
  ["REQUIRED",b=>delete b.answers.amt_credit],
  ["REQUIRED",b=>delete b.answers.amt_goods_price],
  ["NUMBER",b=>b.answers.amt_credit="1"],
  ["NUMBER",b=>b.answers.amt_credit=0],
  ["NUMBER",b=>b.answers.amt_credit=1000001],
  ["NUMBER",b=>b.answers.amt_income_total=1.123],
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
  ["UNSAFE",b=>b.answers.name_income_type="  =1+1"],
  ["UNSAFE",b=>b.answers.name_income_type="<script>"]
]) {
  const b=sample();
  change(b);
  assert.equal(post(b).error,code);
}
assert.equal(tabs[0].rows.length,2);
const result = post(request);
assert.equal(result.ok,true);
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
assert.equal(post(retry).error,"STORAGE");
loseAck=false;
assert.equal(post(retry).duplicate,true);
assert.equal(post(sample()).error,"LIMIT");
assert.equal(tabs[0].rows.length,4);
assert.equal(tabs[2].rows.length,4);
state.minute=new Date().toISOString().slice(0,16)+"|15";
assert.equal(post(sample()).error,"LIMIT");
state.until_ms="1";
assert.equal(post(sample()).error,"CLOSED");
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
