// Legal Core Solutions: email + Google Sheet for every website form. Version 3.
// For every form the website sends, this script:
//   1. emails NOTIFY_EMAIL straight away (always, every form; files attached when they fit),
//   2. saves the files in the Google Drive folder FILES_FOLDER,
//   3. adds a row to the Google Sheet (tabs Requests, Registrations, Follow-ups, Feedback).
// The email goes out first, so a problem with the Sheet or Drive never stops it.
// It also sends one-off emails the website asks for (sign-in codes, password resets, request updates).
//
// Update the live script (signed in as legalcoresolutions8@gmail.com only, e.g. in an Incognito window):
// 1. Open script.google.com -> "Legal Core Solutions Forms".
// 2. Select all the code, delete it, paste this whole file. Save (Ctrl+S / Cmd+S).
// 3. Deploy -> Manage deployments -> pencil icon -> Version: "New version" -> Deploy. The /exec link stays the same.
// 4. If Google asks, click Authorize access -> Advanced -> Go to Legal Core Solutions Forms -> Allow.

const NOTIFY_EMAIL = "legalcoresolutions8@gmail.com";           // who gets an email for every form
const SHEET_ID = "1m6JCNu8pw1UToxvKu6BRNMOcfzmqUtkgQ3vjp0if6hk"; // the "Legal Core Solutions Forms" sheet
const FILES_FOLDER = "Legal Core Solutions uploads";            // Google Drive folder for uploaded files
const MAX_ATTACH_BYTES = 20 * 1024 * 1024;                      // Gmail's limit is 25 MB; bigger files are linked instead

// The website asks for this to learn whether the script can send emails to customers. Keep the text unchanged.
function doGet() {
  return ContentService.createTextOutput("legalcore-forms v2 mail");
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);

  if (d.action === "mail") {
    // A message for one person: sign-in code, password reset, request update or feedback copy. Not saved in the Sheet.
    if (!d.to || !d.subject) return ContentService.createTextOutput("missing to/subject");
    const opts = { name: "Legal Core Solutions" };
    if (d.replyTo) opts.replyTo = d.replyTo;
    MailApp.sendEmail(d.to, d.subject, d.body || "", opts);
    return ContentService.createTextOutput("ok");
  }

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

  // 1. Email first, every time.
  const emailError = sendOwnerEmail_(subject, body, replyTo, files);

  // 2 and 3. Files to Drive and a row in the Sheet. A failure here is noted but does not undo the email.
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    if (files.length) {
      try {
        const folder = getFolder_(fields.Reference || "Other");
        fields["Files in Drive"] = files.map(f => folder.createFile(f).getUrl()).join("\n");
      } catch (err) {
        fields["Files in Drive"] = "Could not save: " + err;
      }
    }
    if (emailError) fields["Email problem"] = emailError;
    appendRow_(tab, fields);
  } catch (err) {
    console.error("Sheet row failed: " + err);
  } finally {
    lock.releaseLock();
  }

  return ContentService.createTextOutput(emailError ? "email failed: " + emailError : "ok");
}

// Emails the owner. Tries with the files attached, then without them if they are too big or Gmail refuses.
function sendOwnerEmail_(subject, body, replyTo, files) {
  const opts = { name: "Legal Core Solutions website" };
  if (replyTo) opts.replyTo = replyTo;
  const size = files.reduce((n, f) => n + f.getBytes().length, 0);
  if (files.length && size <= MAX_ATTACH_BYTES) {
    try {
      MailApp.sendEmail(NOTIFY_EMAIL, subject, body, Object.assign({ attachments: files }, opts));
      return "";
    } catch (err) {
      console.error("Email with files failed, sending without: " + err);
    }
  }
  const note = files.length ? "\n\nFiles: " + files.map(f => f.getName()).join(", ") + " (saved in Google Drive, folder \"" + FILES_FOLDER + "\")" : "";
  try {
    MailApp.sendEmail(NOTIFY_EMAIL, subject, body + note, opts);
    return "";
  } catch (err) {
    console.error("Email failed: " + err);
    return String(err).slice(0, 200);
  }
}

// Adds a row, creating the tab and any new column headers as needed.
function appendRow_(tabName, fields) {
  const ss = SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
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
