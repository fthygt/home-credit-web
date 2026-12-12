function doPost(e) {
  let result;
  try {
    if (!open_()) fail_("CLOSED");
    const request = parse_(e);
    result = locked_(() => {
      if (!open_()) fail_("CLOSED");
      limit_();
      return save_(request, true);
    });
  } catch (error) {
    result = {ok:false, error:error && error.publicCode || "STORAGE"};
  }
  const schema = schema_();
  Object.assign(result, release_(), {form_schema_version:schema.form_schema_version,
    data_contract_version:schema.data_contract_version});
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
