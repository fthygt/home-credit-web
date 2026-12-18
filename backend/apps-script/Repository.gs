function readRows_(id) {
  const rows = Sheets.Spreadsheets.Values.get(id,"raw_applications",{valueRenderOption:"UNFORMATTED_VALUE"}).values || [];
  if (JSON.stringify(rows[0]) !== JSON.stringify(headers_())) fail_("SCHEMA");
  return rows.slice(1);
}

function rowData_(row) {
  return {values:row.map(value => {
    const type = typeof value;
    const key = type === "boolean" ? "boolValue" : type === "number" ? "numberValue" : "stringValue";
    return value === "" ? {} : {userEnteredValue:{[key]:value}};
  })};
}

function save_(request, publicWrite) {
  const id = properties_().getProperty("sheet_id");
  checkPrivate_(id);
  const schema = schema_();
  const rows = readRows_(id);
  const old = rows.filter(row => row[7] === request.key);
  const tail = [schema.form_schema_version,schema.data_contract_version,"web",true,"stored",
    request.key,...request.values];
  if (old.length > 1) fail_("CONFLICT");
  const record = old[0] || [Utilities.getUuid(),new Date().toISOString(),...tail];
  if (tail.some((v,i) => (record[i+2] ?? "") !== v)) fail_("CONFLICT");
  if (!old.length) {
    if (publicWrite) {
      const ceiling = Number(properties_().getProperty("row_ceiling"));
      if (!open_()) fail_("CLOSED");
      if (publicMode_()) publicQuota_(rows, record[1]);
      if (!Number.isSafeInteger(ceiling) || rows.length >= ceiling) fail_("LIMIT");
    }
    const log = [Utilities.getUuid(),record[0],record[1],"append","stored",""];
    const requests = [record,log].map((data,index) => ({
      appendCells:{sheetId:index === 0 ? 1 : 3, rows:[rowData_(data)], fields:"userEnteredValue"}
    }));
    Sheets.Spreadsheets.batchUpdate({requests},id);
    const saved = readRows_(id).filter(row => row[7] === request.key);
    if (saved.length !== 1 || record.some((v,i) => (saved[0][i] ?? "") !== v)) fail_("VERIFY");
  }
  return {ok:true,status:"stored",application_id:record[0],submitted_at:record[1],
    idempotency_key:request.key,is_demo:true,duplicate:!!old.length};
}
