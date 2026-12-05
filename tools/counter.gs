/* Claytone visitor counter.
   Paste this into a new Apps Script project (script.google.com), then
   Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
   Put the web app address in counterUrl in catalog.js.

   It keeps one number, the total, in this script's own properties.
   It never sees or stores anything about visitors. */

function doGet(e) {
  var add = e && e.parameter && e.parameter.add === '1';
  var lock = LockService.getScriptLock();
  lock.waitLock(5000);
  var props = PropertiesService.getScriptProperties();
  var visits = Number(props.getProperty('visits') || 0);
  if (add) {
    visits += 1;
    props.setProperty('visits', String(visits));
  }
  lock.releaseLock();
  return ContentService
    .createTextOutput(JSON.stringify({ visits: visits }))
    .setMimeType(ContentService.MimeType.JSON);
}

/* To start from a number other than zero, set it here, run setStart once, then change it back. */
function setStart() {
  PropertiesService.getScriptProperties().setProperty('visits', '0');
}
