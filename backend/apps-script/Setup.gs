function definitions_() {
  const s = schema_();
  const headers = headers_();
  const types = ["uuid","utc","string","string","string","boolean","string","uuid"];
  const fields = fields_();
  const dictionary = headers.map((name,i) => {
    const field = fields[i-META.length];
    const mapping = s.feature_mappings.find(m => m.field_id === name);
    return [name,field ? field.type : types[i],field ? field.label : name,
      field ? !!field.required : true, field ? "form" : i === 7 ? "client" : "server",
      s.form_schema_version, mapping ? mapping.feature_name : "",
      field ? JSON.stringify({condition:field.required_when,options:field.options}) : "metadata"];
  });
  return [
    ["raw_applications",[headers]],
    ["validated_applications",[[...headers,"validated_at","validation_status"]]],
    ["submission_logs",[["event_id","application_id","event_at","event_type","status","error_code"]]],
    ["data_dictionary",[["column_name","data_type","description","required","source",
      "schema_version","ml_feature_mapping","notes"],...dictionary]],
    ["schema_versions",[["form_schema_version","data_contract_version","effective_at","status","change_description"],
      [s.form_schema_version,s.data_contract_version,new Date().toISOString(),"active","Initial synthetic contract"]]]
  ];
}

// Run once in a new standalone project after the owner checks for existing files.
function setupPipeline() {
  return locked_(() => {
    const p = properties_();
    if (p.getProperty("sheet_id") || p.getProperty("creating")) fail_("EXISTS");
    const found = Drive.Files.list({q:"trashed = false and name = '" + TITLE + "'",fields:"files(id)"});
    if (found.files && found.files.length) fail_("EXISTS");
    const sheets = definitions_().map(([title,rows],i) => ({
      properties:{title,sheetId:i+1,gridProperties:{frozenRowCount:1,columnCount:Math.max(26,rows[0].length)}},
      data:[{rowData:rows.map(rowData_)}]
    }));
    p.setProperties({submission_enabled:"false",creating:"true"});
    const file = Sheets.Spreadsheets.create({properties:{title:TITLE,timeZone:"Etc/UTC"},sheets});
    p.setProperty("sheet_id",file.spreadsheetId);
    p.deleteProperty("creating");
    checkPrivate_(file.spreadsheetId);
    readRows_(file.spreadsheetId);
    console.log(file.spreadsheetUrl);
  });
}

function verifyPipeline() {
  const id = properties_().getProperty("sheet_id");
  checkPrivate_(id);
  const tabs = Sheets.Spreadsheets.get(id,{fields:"sheets(properties)"}).sheets;
  const definitions = definitions_();
  if (tabs.length !== definitions.length) fail_("SCHEMA");
  for (const [i,[name,rows]] of definitions.entries()) {
    const tab = tabs.find(t => t.properties.sheetId === i+1);
    if (!tab || tab.properties.title !== name || tab.properties.gridProperties.frozenRowCount !== 1) fail_("SCHEMA");
    const head = Sheets.Spreadsheets.Values.get(id,name+"!1:1").values[0];
    if (JSON.stringify(head) !== JSON.stringify(rows[0])) fail_("SCHEMA");
  }
  console.log("private=true tabs=5 raw=" + readRows_(id).length + " enabled=" + open_());
}

function testPrivateWrite() {
  locked_(() => {
    if (open_()) fail_("CLOSE_FIRST");
    const id = properties_().getProperty("sheet_id");
    const before = readRows_(id).length;
    const s = schema_();
    const answers = {};
    fields_().forEach(f => {
      if (!f.visible_when || answers[f.visible_when.field] === f.visible_when.equals) answers[f.id] = f.sample ?? f.default;
    });
    const body = {...release_(),form_schema_version:s.form_schema_version,data_contract_version:s.data_contract_version,
      is_demo:true,idempotency_key:Utilities.getUuid(),answers};
    const request = parse_({postData:{type:"text/plain",contents:JSON.stringify(body)}});
    const a = save_(request);
    const b = save_(request);
    const after = readRows_(id).length;
    if (!b.duplicate || a.application_id !== b.application_id || after !== before+1) fail_("VERIFY");
    console.log("private test PASS before=" + before + " after=" + after + " duplicate=true");
  });
}
