function properties_() {
  return PropertiesService.getScriptProperties();
}

function locked_(work) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(4000)) fail_("BUSY");
  try { return work(); } finally { lock.releaseLock(); }
}

function disableSubmissions() {
  const stop = () => properties_().setProperties({submission_enabled:"false",until_ms:"0",approved_once:"no"});
  stop();
  locked_(stop);
}

function enterMaintenance() {
  properties_().setProperty("maintenance","true");
  disableSubmissions();
}

function returnToDemo() {
  disableSubmissions();
  properties_().setProperty("maintenance","false");
}

function open_() {
  const p = properties_();
  return p.getProperty("maintenance") !== "true" &&
    p.getProperty("window_version") === release_().backend_version &&
    p.getProperty("submission_enabled") === "true" &&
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
    if (open_() || p.getProperty("maintenance") === "true") fail_("CLOSE_FIRST");
    if (p.getProperty("approved_once") !== "yes") fail_("APPROVAL");
    const minutes = Number(p.getProperty("presentation_minutes"));
    const max = Number(p.getProperty("presentation_max"));
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > 60 ||
        !Number.isInteger(max) || max < 1 || max > 150) fail_("SET_LIMITS");
    const id = p.getProperty("sheet_id");
    if (!id) fail_("MISSING_SHEET");
    checkPrivate_(id);
    const start = readRows_(id).length;
    p.setProperties({until_ms:String(Date.now()+minutes*60000), submission_enabled:"true",
      row_ceiling:String(start+max), window_version:release_().backend_version, approved_once:"no"});
  });
}
