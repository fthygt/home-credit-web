function properties_() {
  return PropertiesService.getScriptProperties();
}

function locked_(work) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(4000)) fail_("BUSY");
  try { return work(); } finally { lock.releaseLock(); }
}

function disableSubmissions() {
  properties_().setProperty("submission_enabled","false");
}

function open_() {
  const p = properties_();
  return p.getProperty("submission_enabled") === "true" &&
    Number(p.getProperty("until_ms")) > Date.now();
}

function checkPrivate_(id) {
  const result = Drive.Permissions.list(id,{fields:"nextPageToken,permissions(type,role)"});
  const list = result.permissions || [];
  if (result.nextPageToken || list.length !== 1 || list[0].type !== "user" ||
      list[0].role !== "owner") fail_("PRIVACY");
}

function limit_() {
  const p = properties_();
  const now = new Date().toISOString();
  const counters = [["day",now.slice(0,10),150],["minute",now.slice(0,16),15]];
  const update = {};
  for (const [name,bucket,max] of counters) {
    const [period,count] = (p.getProperty(name) || "").split("|");
    const next = period === bucket ? Number(count)+1 : 1;
    if (!Number.isInteger(next) || next > max) fail_("LIMIT");
    update[name] = bucket + "|" + next;
  }
  p.setProperties(update);
}

function enableApprovedWindow() {
  locked_(() => {
    const p = properties_();
    if (p.getProperty("approved_once") !== "yes") fail_("APPROVAL");
    p.deleteProperty("approved_once");
    checkPrivate_(p.getProperty("sheet_id"));
    p.setProperties({until_ms:String(Date.now()+10*60*1000), submission_enabled:"true"});
  });
}
