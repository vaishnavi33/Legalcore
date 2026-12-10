// Legal Core Solutions: save every website form in this Google Sheet.
// Each kind of form gets its own tab (Requests, Registrations, Follow-ups), one row per form, one column per field.
// Uploaded files are saved in a Google Drive folder and linked from the row. Email is optional and off by default.
// Works for both the full platform and the one-file website. No server settings, no passwords.
//
// Setup (about 5 minutes, signed in as legalcoresolutions8@gmail.com):
// 1. Create a Google Sheet named "Legal Core Solutions Forms".
// 2. Extensions -> Apps Script. Delete what is there and paste this whole file. Save.
// 3. Deploy -> New deployment -> type "Web app". Execute as: Me. Who has access: Anyone. Deploy, then allow access.
// 4. Copy the Web app URL (it ends in /exec) and send it to Claude.

const SEND_EMAIL = true;                               // an email for every form; set false to only save in the Sheet
const NOTIFY_EMAIL = "legalcoresolutions8@gmail.com";  // used only when SEND_EMAIL is true
const FILES_FOLDER = "Legal Core Solutions uploads";   // Google Drive folder for uploaded files

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    let tab, fields, subject, body, replyTo, files = [];
    if (d.fields) {
      // From the full platform.
      tab = d.sheet || "Forms";
      fields = d.fields;
      subject = d.subject || "New form";
      body = d.body || "";
      replyTo = d.replyTo || "";
      files = (d.attachments || []).map(a => Utilities.newBlob(Utilities.base64Decode(a.data), a.type, a.name));
    } else {
      // From the one-file website.
      tab = "Requests";
      fields = Object.assign({ Received: new Date() }, d);
      subject = "New request " + (d.ref || "") + ": " + (d.service || "") + " from " + (d.name || "");
      body = Object.keys(d).filter(k => d[k] !== "" && d[k] != null).map(k => k + ": " + d[k]).join("\n");
      replyTo = d.email || "";
    }

    if (files.length) {
      const folder = getFolder_(fields.Reference || "Other");
      fields["Files in Drive"] = files.map(f => folder.createFile(f).getUrl()).join("\n");
    }
    appendRow_(tab, fields);

    if (SEND_EMAIL) {
      const opts = { name: "Legal Core Solutions website" };
      if (replyTo) opts.replyTo = replyTo;
      if (files.length) opts.attachments = files;
      MailApp.sendEmail(NOTIFY_EMAIL, subject, body, opts);
    }
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}

// Adds a row, creating the tab and any new column headers as needed.
function appendRow_(tabName, fields) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(tabName) || ss.insertSheet(tabName);
  let headers = sh.getLastRow() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
  const missing = Object.keys(fields).filter(k => headers.indexOf(k) < 0);
  if (missing.length) {
    headers = headers.concat(missing);
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  sh.appendRow(headers.map(h => (fields[h] == null ? "" : fields[h])));
}

function getFolder_(name) {
  const roots = DriveApp.getFoldersByName(FILES_FOLDER);
  const root = roots.hasNext() ? roots.next() : DriveApp.createFolder(FILES_FOLDER);
  const subs = root.getFoldersByName(name);
  return subs.hasNext() ? subs.next() : root.createFolder(name);
}
