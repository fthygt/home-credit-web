function doPost(e) {
  let result;
  try {
    if (!open_()) fail_("CLOSED");
    const request = parse_(e);
    result = locked_(() => {
      if (!open_()) fail_("CLOSED");
      limit_();
      return save_(request);
    });
  } catch (error) {
    result = {ok:false, error:error && error.publicCode || "STORAGE"};
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}
