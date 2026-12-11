/**
 * @OnlyCurrentDoc
 */
/*
 * Hands Up, the "Make a copy" template (version 1, December 2026)
 * Made by Clayton Boyer for Claytone. Free, no ads, no tracking.
 *
 * This one script is the whole of Hands Up for your class:
 *  - it serves the Hands Up app (the dashboard, the class iPad, student pages and T-Minus),
 *  - it saves your class in the Class tab of this Sheet,
 *  - it carries encrypted check-ins in the Relay log and Relay latest tabs.
 *
 * It only opens this one Sheet (that's what @OnlyCurrentDoc above means).
 * It only talks to two places outside Google: claytone.ca, to check for a newer
 * Hands Up, and Open-Meteo, for the weather on T-Minus. Student devices never do;
 * only this script does.
 *
 * To set it up, use the Hands Up menu in the Sheet and choose Set up.
 * Please don't edit the tabs by hand.
 */

var HU_SRC = 'https://claytone.ca/apps/hands-up/'; // where newer versions of Hands Up come from
var CHECK_SECONDS = 600;   // how often to ask claytone.ca for a newer version (10 minutes)
var TABS = { cls: 'Class', log: 'Relay log', last: 'Relay latest' };
var CLASS_CHUNK = 45000;   // characters per cell in the Class tab (a cell holds up to 50,000)
var CACHE_PIECE = 30000;   // characters per piece in Google's fast cache (each piece must stay under 100 KB)

/* ================= The web app ================= */

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.op || p.t) return reply_(function () { return get_(p); }); // another Hands Up using this copy as its relay
  if (p.check) return checkPage_();
  return appPage_();
}

function doPost(e) {
  return reply_(function () { return post_((e && e.parameter) || {}, e && e.postData ? e.postData.contents : ''); });
}

// The teacher is whoever owns this copy. Everyone else (the class iPad, students, a TV) sees the student side only.
function isMe_() {
  try {
    var me = Session.getEffectiveUser().getEmail(), you = Session.getActiveUser().getEmail();
    return !!me && me === you;
  } catch (err) { return false; }
}

function mustBeMe_() { if (!isMe_()) throw new Error('Only the teacher who owns this copy can do that.'); }

function appPage_() {
  var me = isMe_(), app = pickApp_();
  var host = { exec: appUrl_(me), me: me };
  var boot = '<script>window.HU_HOST=' + safeJson_(host) + ';window.HU_FROM=' + safeJson_(app.from) + ';' +
    // T-Minus runs all day on a TV, so it checks with this script (not with claytone.ca) and reloads when a newer Hands Up is ready.
    '(function(){var v=' + safeJson_(app.v) + ';setInterval(function(){if(!/^#display/.test(location.hash)||!window.google||!google.script)return;' +
    'google.script.run.withSuccessHandler(function(n){if(n&&n!==v)location.reload();}).appVersion();},' + CHECK_SECONDS * 1000 + ');})();</script>';
  var html = app.html.replace(/<head[^>]*>/i, function (m) { return m + boot; });
  return HtmlService.createHtmlOutput(html)
    .setTitle('Hands Up')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function safeJson_(v) { return JSON.stringify(v).replace(/</g, '\\u003c'); }

// The address of this web app. Hands Up needs it to make the class iPad, student and T-Minus links.
function appUrl_(me) {
  var props = PropertiesService.getScriptProperties(), saved = props.getProperty('appUrl') || '';
  if (saved) return saved;
  var url = '';
  try { url = ScriptApp.getService().getUrl() || ''; } catch (err) { url = ''; }
  url = cleanExec_(url);
  if (url && me) props.setProperty('appUrl', url);
  return url;
}

function cleanExec_(v) {
  var m = /^https:\/\/script\.google\.com\/(?:a\/macros\/[A-Za-z0-9.-]+|macros)\/s\/([A-Za-z0-9_-]{20,})\/exec/.exec(String(v || '').trim());
  return m ? m[0] : '';
}

/* ================= Called by the app (google.script.run) ================= */

// Your saved class. data is the class as text, ver changes with every save.
function loadClass() {
  mustBeMe_();
  var props = PropertiesService.getScriptProperties(), ver = props.getProperty('classVer') || '';
  if (!ver) return { ok: true, data: '', ver: '' };
  var data = cacheGet_('C:' + ver);
  if (data === null) {
    data = readCells_(tab_(TABS.cls), 1);
    cachePut_('C:' + ver, data);
  }
  return { ok: true, data: data, ver: ver };
}

// Saves the class unless another computer saved a newer one since this one last loaded it.
function saveClass(json, ver) {
  mustBeMe_();
  json = String(json || '');
  if (!json || json.length > 20000000) return { ok: false, error: 'That class is empty or too large to save.' };
  var c; try { c = JSON.parse(json); } catch (err) { return { ok: false, error: "That isn't a Hands Up class." }; }
  if (!c || typeof c !== 'object' || !c.students) return { ok: false, error: "That isn't a Hands Up class." };
  return locked_(function () {
    var props = PropertiesService.getScriptProperties(), cur = props.getProperty('classVer') || '';
    if (cur && String(ver || '') !== cur) return { ok: false, conflict: true, ver: cur };
    var sh = tab_(TABS.cls), today = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    if (cur && props.getProperty('classDay') !== today) copyColumn_(sh, 1, 2); // keep yesterday's copy in column B
    writeCells_(sh, 1, json);
    var nv = Utilities.getUuid().slice(0, 12);
    props.setProperties({ classVer: nv, classDay: today });
    cachePut_('C:' + nv, json);
    return { ok: true, ver: nv };
  });
}

// Erase class: empties every tab of this Sheet.
function eraseClass() {
  mustBeMe_();
  return locked_(function () {
    [TABS.cls, TABS.log, TABS.last].forEach(function (n) {
      var sh = tab_(n), rows = sh.getMaxRows();
      if (rows > 1) sh.getRange(2, 1, rows - 1, sh.getMaxColumns()).clearContent();
    });
    var props = PropertiesService.getScriptProperties();
    ['classVer', 'classDay', 'tm'].forEach(function (k) { props.deleteProperty(k); });
    return { ok: true };
  });
}

// Check-ins between the class iPad, students and the dashboard. Everyone can use this; messages are encrypted before they arrive.
function relay(params, body) {
  var p = {};
  if (params && typeof params === 'object') for (var k in params) if (params[k] !== null && params[k] !== undefined) p[k] = String(params[k]);
  try {
    return body === null || body === undefined ? get_(p) : post_(p, String(body));
  } catch (err) {
    var msg = String((err && err.message) || err);
    return { ok: false, error: msg, busy: /too many|timed out|timeout|lock|invoked|try again|rate/i.test(msg) };
  }
}

// T-Minus and the dashboard leave each other notes here. With no note, it just reads them.
function tminus(note) {
  mustBeMe_();
  var props = PropertiesService.getScriptProperties();
  var tm = parse_(props.getProperty('tm')) || {};
  if (note && typeof note === 'object') {
    for (var k in note) if (note[k] !== null && note[k] !== undefined) tm[k] = note[k];
    var s = JSON.stringify(tm);
    if (s.length < 8000) props.setProperty('tm', s);
  }
  return { ok: true, tm: tm, ver: props.getProperty('classVer') || '' };
}

// Weather for T-Minus, fetched here so classroom devices only talk to Google.
function openMeteo(url) {
  url = String(url || '');
  if (!/^https:\/\/(api|geocoding-api)\.open-meteo\.com\/v1\/[A-Za-z0-9_\/]+\?[^\s"'<>]{0,1500}$/.test(url)) return { ok: false, error: 'Only Open-Meteo weather addresses are allowed.' };
  var key = 'W:' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, url));
  var c = CacheService.getScriptCache(), hit = c.get(key);
  if (hit) return { ok: true, text: hit };
  var r = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
  if (r.getResponseCode() !== 200) return { ok: false, error: 'Weather service answered ' + r.getResponseCode() };
  var text = r.getContentText();
  if (text.length < CACHE_PIECE) c.put(key, text, 600);
  return { ok: true, text: text };
}

// Saves this web app's address (the link ending in /exec).
function setAppUrl(v) {
  mustBeMe_();
  var url = cleanExec_(v);
  if (!url) return { ok: false, error: 'Paste the Web app URL. It starts with https://script.google.com and ends in /exec.' };
  PropertiesService.getScriptProperties().setProperty('appUrl', url);
  return { ok: true, url: url };
}

// Which version of Hands Up this copy would serve right now (T-Minus asks every 10 minutes).
function appVersion() { return pickApp_().v; }

/* ================= Which Hands Up to serve ================= */

// The saved copy inside this script, unless claytone.ca has a newer one and updates aren't paused.
function pickApp_() {
  var saved = savedApp_();
  if (PropertiesService.getScriptProperties().getProperty('paused') === '1') return { html: saved.html, v: saved.v, from: 'saved' };
  var latest = siteVersion_();
  if (!latest) return { html: saved.html, v: saved.v, from: 'saved' };   // claytone.ca couldn't be reached
  if (latest <= saved.v) return { html: saved.html, v: saved.v, from: 'live' }; // the saved copy is up to date
  var live = siteApp_(latest);
  if (!live) return { html: saved.html, v: saved.v, from: 'saved' };
  return { html: clean_(live, fontsOf_(saved.html)), v: latest, from: 'live' };
}

function savedApp_() {
  var html = HtmlService.createHtmlOutputFromFile('app').getContent();
  return { html: html, v: versionOf_(html) };
}

function versionOf_(html) { var m = /const HU_VERSION = '([^']{1,40})'/.exec(html); return m ? m[1] : ''; }

function fontsOf_(html) { var m = /<style id="hu-fonts">[\s\S]*?<\/style>/.exec(html); return m ? m[0] : ''; }

// The newest version number on claytone.ca, checked at most every 10 minutes. '' if it couldn't be reached.
function siteVersion_() {
  var c = CacheService.getScriptCache(), hit = c.get('siteVer');
  if (hit !== null) return hit === '-' ? '' : hit;
  var v = '';
  try {
    var r = UrlFetchApp.fetch(HU_SRC + 'version.json?t=' + Date.now(), { muteHttpExceptions: true, followRedirects: true });
    if (r.getResponseCode() === 200) {
      var j = parse_(r.getContentText());
      if (j && typeof j.v === 'string' && /^[0-9A-Za-z._-]{1,40}$/.test(j.v)) v = j.v;
    }
  } catch (err) { v = ''; }
  c.put('siteVer', v || '-', CHECK_SECONDS);
  return v;
}

// A newer Hands Up from claytone.ca, kept in Google's fast cache for 6 hours. null if it couldn't be fetched.
function siteApp_(v) {
  var key = 'A:' + v, c = CacheService.getScriptCache();
  if (c.get(key + ':bad')) return null;
  var html = cacheGet_(key);
  if (html !== null) return html;
  try {
    var r = UrlFetchApp.fetch(HU_SRC + 'app.html?v=' + encodeURIComponent(v), { muteHttpExceptions: true, followRedirects: true });
    html = r.getResponseCode() === 200 ? r.getContentText() : '';
  } catch (err) { html = ''; }
  if (!html || versionOf_(html) !== v || html.indexOf('id="app"') < 0) { c.put(key + ':bad', '1', CHECK_SECONDS); return null; }
  cachePut_(key, html);
  return html;
}

// Makes a copy of Hands Up self-contained: no Google Fonts, no cdnjs. The fonts come from the saved copy.
function clean_(html, fonts) {
  html = html.replace(/<link\b[^>]*\bhref="https:\/\/fonts\.(?:googleapis|gstatic)\.com[^"]*"[^>]*>[ \t]*\r?\n?/gi, '');
  html = html.replace(/https:\/\/cdnjs\.cloudflare\.com\/[^'"\s]*/g, 'data:text/javascript,');
  if (fonts && html.indexOf('id="hu-fonts"') < 0) html = html.replace(/<\/head>/i, function (m) { return fonts + '\n' + m; });
  return html;
}

/* ================= The Sheet menu and setup ================= */

function onOpen() {
  var paused = false;
  try { paused = PropertiesService.getScriptProperties().getProperty('paused') === '1'; } catch (err) { /* not allowed yet */ }
  SpreadsheetApp.getUi().createMenu('Hands Up')
    .addItem('Set up', 'setUp')
    .addSeparator()
    .addItem(paused ? 'Turn updates back on' : 'Pause updates', 'toggleUpdates')
    .addToUi();
}

// Hands Up > Set up. The first time, Google asks for permission before this runs.
function setUp() {
  tabs_();
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('inst')) props.setProperty('inst', Utilities.getUuid().slice(0, 8));
  var t = HtmlService.createTemplateFromFile('Setup');
  t.url = appUrl_(true);
  SpreadsheetApp.getUi().showSidebar(t.evaluate().setTitle('Set up Hands Up'));
}

function toggleUpdates() {
  var props = PropertiesService.getScriptProperties(), paused = props.getProperty('paused') === '1';
  if (paused) props.deleteProperty('paused'); else props.setProperty('paused', '1');
  onOpen();
  SpreadsheetApp.getUi().alert(paused
    ? 'Updates are on. Hands Up will use the newest version from claytone.ca.'
    : 'Updates are paused. Hands Up will keep using the copy saved in this Sheet.');
}

// Called by the Set up sidebar.
function sidebarUrl() { return appUrl_(true); }
function sidebarSaveUrl(v) { return setAppUrl(v); }

// The test page: open your web app link with ?check=1 on the end.
function checkPage_() {
  var me = isMe_(), lines = [];
  function line(ok, text) { lines.push('<li>' + (ok ? '&#10004; ' : '&#10008; ') + text + '</li>'); }
  if (!me) {
    line(true, 'This web app is running. Sign in as the teacher who owns it to see more.');
  } else {
    try {
      var ss = SpreadsheetApp.getActiveSpreadsheet();
      line(!!ss, 'Found its own Sheet' + (ss ? ': ' + esc_(ss.getName()) : ''));
      tabs_();
      var sh = tab_(TABS.cls), stamp = 'x' + new Date().toISOString();
      var cell = sh.getRange(1, 3);
      cell.setValue(stamp);
      SpreadsheetApp.flush();
      line(cell.getValue() === stamp, 'Wrote to the Class tab and read it back');
      cell.clearContent();
    } catch (err) { line(false, 'Could not use its Sheet: ' + esc_(err.message || err)); }
    var saved = savedApp_(), site = siteVersion_();
    line(!!saved.v, 'Saved copy of Hands Up: version ' + esc_(saved.v || 'missing'));
    line(true, site ? 'claytone.ca has version ' + esc_(site) : "Couldn't reach claytone.ca right now (the saved copy will be used)");
    line(!!appUrl_(true), "This app's address: " + esc_(appUrl_(true) || 'not known yet'));
  }
  return HtmlService.createHtmlOutput('<div style="font:16px system-ui,sans-serif;padding:16px"><h2>Hands Up check</h2><ul style="list-style:none;padding:0;line-height:1.8">' + lines.join('') + '</ul></div>')
    .setTitle('Hands Up check').addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function esc_(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

/* ================= The tabs of this Sheet ================= */

function tabs_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  [[TABS.cls, ["Saved class (don't edit)", "Yesterday's copy"]],
   [TABS.log, ['id', 'topic', 'time', 'expires', 'message (encrypted)']],
   [TABS.last, ['topic', 'id', 'time', 'expires', 'message (encrypted)']]].forEach(function (t) {
    if (ss.getSheetByName(t[0])) return;
    var sh = ss.insertSheet(t[0]);
    sh.getRange(1, 1, 1, t[1].length).setValues([t[1]]).setFontWeight('bold');
    if (t[0] === TABS.cls) sh.getRange('A:B').setNumberFormat('@');
    sh.setFrozenRows(1);
  });
  var first = ss.getSheets()[0];
  if (ss.getSheets().length > 3 && /^(Sheet|Feuille|Hoja)\s?1$/.test(first.getName()) && first.getLastRow() === 0) ss.deleteSheet(first);
}

function tab_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(name);
  if (!sh) { tabs_(); sh = ss.getSheetByName(name); }
  return sh;
}

// Long text is kept in pieces down one column, each starting with "x" so Sheets never reads one as a number, date or formula.
function writeCells_(sh, col, text) {
  var rows = [];
  for (var i = 0; i < text.length; i += CLASS_CHUNK) rows.push(['x' + text.slice(i, i + CLASS_CHUNK)]);
  var old = sh.getLastRow() - 1;
  if (old > 0) sh.getRange(2, col, old, 1).clearContent();
  if (rows.length) sh.getRange(2, col, rows.length, 1).setValues(rows);
}

function readCells_(sh, col) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return '';
  return unpack_(sh.getRange(2, col, n, 1).getValues().map(function (r) { return r[0]; }));
}

function copyColumn_(sh, from, to) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return;
  sh.getRange(2, to, n, 1).clearContent();
  sh.getRange(2, to, n, 1).setValues(sh.getRange(2, from, n, 1).getValues());
}

/* ================= Google's fast cache, for text bigger than one cache slot ================= */

function cachePut_(key, text) {
  var c = CacheService.getScriptCache(), parts = {}, n = 0;
  for (var i = 0; i < text.length; i += CACHE_PIECE) parts[key + ':' + (n++)] = text.slice(i, i + CACHE_PIECE);
  if (n > 400) return; // too big to be worth caching
  parts[key + ':n'] = String(n);
  try { c.putAll(parts, 21600); } catch (err) { /* cache is only a speed-up */ }
}

function cacheGet_(key) {
  var c = CacheService.getScriptCache(), n = +c.get(key + ':n');
  if (!(n >= 0) || c.get(key + ':n') === null) return null;
  var keys = [];
  for (var i = 0; i < n; i++) keys.push(key + ':' + i);
  var got = n ? c.getAll(keys) : {}, out = '';
  for (var k = 0; k < n; k++) { if (got[keys[k]] === undefined || got[keys[k]] === null) return null; out += got[keys[k]]; }
  return out;
}

/* ================= The check-in relay =================
 * Carries Hands Up check-ins between the class iPad, students' devices and the teacher
 * dashboard. Hands Up locks every message with the class code (and each student's PIN)
 * before it is sent, so this script and its Sheet only ever hold scrambled text.
 * Messages are deleted after 12 hours.
 */

var HOURS = 12;         // how long messages are kept
var CHUNK = 45000;      // characters per Sheet cell (a cell holds up to 50,000)
var CHUNKS = 7;         // cells per message, so up to 315,000 characters
var LIST_MAX = 500;     // most messages returned at once
var CACHE_MAX = 95000;  // largest value kept in the fast cache
var TOPIC_RE = /^[A-Za-z0-9_-]{1,64}$/;

function reply_(work) {
  var out;
  try { out = work(); } catch (err) {
    var msg = String((err && err.message) || err);
    out = { ok: false, error: msg, busy: /too many|timed out|timeout|lock|invoked|try again|rate/i.test(msg) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function now_() { return Math.floor(Date.now() / 1000); }

function cache_() { return CacheService.getScriptCache(); }

function inst_() {
  var c = cache_(), v = c.get('inst');
  if (v) return v;
  var props = PropertiesService.getScriptProperties();
  v = props.getProperty('inst') || '';
  if (!v) { v = Utilities.getUuid().slice(0, 8); props.setProperty('inst', v); }
  c.put('inst', v, 21600);
  return v;
}

// The two relay tabs of this Sheet.
function store_() {
  return { log: tab_(TABS.log), last: tab_(TABS.last), props: PropertiesService.getScriptProperties() };
}

// Messages are stored in pieces, each starting with "x" so Sheets never reads one as a number, date or formula.
function pack_(text) {
  var out = [];
  for (var i = 0; i < CHUNKS; i++) {
    var part = text.slice(i * CHUNK, (i + 1) * CHUNK);
    out.push(part ? 'x' + part : '');
  }
  return out;
}

function unpack_(cells) {
  var s = '';
  for (var i = 0; i < cells.length; i++) {
    var v = cells[i];
    if (v === '' || v === null || v === undefined) continue;
    v = String(v);
    s += v.charAt(0) === 'x' ? v.slice(1) : v;
  }
  return s;
}

// Sheet reads and writes happen one at a time, so the fast cache never falls behind the Sheet.
function locked_(work) {
  var lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try { return work(); } finally { lock.releaseLock(); }
}

function parse_(v) { if (!v) return null; try { return JSON.parse(v); } catch (err) { return null; } }

function msg_(seq, topic, time, text) {
  return { id: 'g' + seq, seq: seq, time: time, event: 'message', topic: topic, message: text };
}

function remember_(topic, rec) {
  var c = cache_(), ttl = Math.max(1, Math.min(21600, rec.exp - now_()));
  var json = JSON.stringify(rec);
  if (json.length > CACHE_MAX) json = JSON.stringify({ seq: rec.seq, time: rec.time, exp: rec.exp, big: 1 });
  c.put('L:' + topic, json, ttl);
}

function get_(p) {
  var op = p.op || 'latest';
  if (op === 'ping') { store_(); return { ok: true, app: 'hands-up-relay', v: 1, inst: inst_(), time: now_() }; }
  var t = String(p.t || '');
  if (!TOPIC_RE.test(t)) return { ok: false, error: 'bad topic' };
  if (op === 'latest') return latest_(t, +p.after || 0);
  if (op === 'list') return list_(t, p.after != null && p.after !== '' ? +p.after : null, +p.since || 0);
  return { ok: false, error: 'unknown op' };
}

// The newest message on a topic, or nothing if it isn't newer than "after".
function latest_(t, after) {
  var c = cache_(), rec = parse_(c.get('L:' + t));
  if (!rec || (rec.big && rec.seq > after)) {
    var s = store_();
    rec = locked_(function () {
      var r = parse_(c.get('L:' + t));
      if (r && !r.big) return r;
      r = findLatest_(s, t, now_());
      if (r) remember_(t, r);
      else { r = { none: 1, seq: 0, exp: now_() + 300 }; c.put('L:' + t, JSON.stringify(r), 300); }
      return r;
    });
  }
  var m = rec.none || rec.exp < now_() || rec.seq <= after || rec.big ? [] : [msg_(rec.seq, t, rec.time, rec.message)];
  return { ok: true, inst: inst_(), m: m };
}

function findLatest_(s, t, now) {
  var n = s.last.getLastRow() - 1;
  if (n > 0) {
    var rows = s.last.getRange(2, 1, n, 4 + CHUNKS).getValues();
    for (var i = 0; i < rows.length; i++) {
      if (rows[i][0] === t && +rows[i][3] >= now) return { seq: +rows[i][1], time: +rows[i][2], exp: +rows[i][3], message: unpack_(rows[i].slice(4)) };
    }
  }
  var m = s.log.getLastRow() - 1;
  if (m > 0) {
    var head = s.log.getRange(2, 1, m, 4).getValues();
    for (var j = head.length - 1; j >= 0; j--) {
      if (head[j][1] === t && +head[j][3] >= now) {
        var cells = s.log.getRange(j + 2, 5, 1, CHUNKS).getValues()[0];
        return { seq: +head[j][0], time: +head[j][2], exp: +head[j][3], message: unpack_(cells) };
      }
    }
  }
  return null;
}

// Messages on a topic after a message number, or from a time (in seconds) onward.
function list_(t, after, since) {
  var c = cache_();
  if (after !== null) {
    var top = c.get('I:' + t);
    if (top !== null && +top <= after) return { ok: true, inst: inst_(), last: after, m: [] };
  }
  var s = store_();
  return locked_(function () {
    var now = now_(), n = s.log.getLastRow() - 1, out = [], last = 0;
    if (n > 0) {
      var head = s.log.getRange(2, 1, n, 4).getValues(), pick = [];
      for (var i = 0; i < head.length; i++) {
        if (head[i][1] !== t || +head[i][3] < now) continue;
        var id = +head[i][0];
        if (id > last) last = id;
        if (after !== null ? id > after : +head[i][2] >= since) pick.push(i);
      }
      if (pick.length > LIST_MAX) pick = pick.slice(pick.length - LIST_MAX);
      if (pick.length) {
        var lo = pick[0], hi = pick[pick.length - 1];
        var body = s.log.getRange(lo + 2, 5, hi - lo + 1, CHUNKS).getValues();
        for (var k = 0; k < pick.length; k++) {
          var r = head[pick[k]];
          out.push(msg_(+r[0], t, +r[2], unpack_(body[pick[k] - lo])));
        }
      }
    }
    c.put('I:' + t, String(last), 21600);
    return { ok: true, inst: inst_(), last: Math.max(last, after || 0), m: out };
  });
}

// Save a message. keep=1 keeps only the newest message on the topic.
function post_(p, body) {
  var t = String(p.t || '');
  if (!TOPIC_RE.test(t)) return { ok: false, error: 'bad topic' };
  body = String(body || '');
  if (!body) return { ok: false, error: 'empty message' };
  if (body.length > CHUNK * CHUNKS) return { ok: false, error: 'message too large' };
  var keep = String(p.keep) === '1';
  var s = store_();
  var saved = locked_(function () {
    var seq = (+s.props.getProperty('seq') || 0) + 1;
    s.props.setProperty('seq', String(seq));
    var now = now_(), exp = now + HOURS * 3600, cells = pack_(body);
    if (keep) {
      var n = s.last.getLastRow(), row = n + 1;
      if (n > 1) {
        var col = s.last.getRange(2, 1, n - 1, 1).getValues();
        for (var i = 0; i < col.length; i++) if (col[i][0] === t) { row = i + 2; break; }
      }
      s.last.getRange(row, 1, 1, 4 + CHUNKS).setValues([[t, seq, now, exp].concat(cells)]);
    } else {
      s.log.appendRow([seq, t, now, exp].concat(cells));
      cache_().put('I:' + t, String(seq), 21600);
    }
    remember_(t, { seq: seq, time: now, exp: exp, message: body });
    tidy_(s, now);
    return { seq: seq, time: now };
  });
  return { ok: true, id: 'g' + saved.seq, seq: saved.seq, time: saved.time, inst: inst_() };
}

// Every 10 minutes or so, delete messages older than 12 hours.
function tidy_(s, now) {
  var due = +s.props.getProperty('tidy') || 0;
  if (now < due) return;
  s.props.setProperty('tidy', String(now + 600));
  var n = s.log.getLastRow() - 1;
  if (n > 0) {
    var exps = s.log.getRange(2, 4, n, 1).getValues(), k = 0;
    while (k < n && +exps[k][0] < now) k++;
    if (k > 0) s.log.deleteRows(2, k);
  }
  var m = s.last.getLastRow() - 1;
  if (m > 0) {
    var rows = s.last.getRange(2, 1, m, 4).getValues();
    for (var i = rows.length - 1; i >= 0; i--) if (+rows[i][3] < now) s.last.deleteRow(i + 2);
  }
}
