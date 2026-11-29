// Legal Core Solutions: email every website form to you and keep a copy in this Google Sheet.
// Works for both the full platform and the one-file website. No server settings, no passwords.
//
// Setup (about 5 minutes, signed in as legalcoresolutions8@gmail.com):
// 1. Create a Google Sheet named "Legal Core Solutions Forms".
// 2. Extensions -> Apps Script. Delete what is there and paste this whole file. Save.
// 3. Deploy -> New deployment -> type "Web app". Execute as: Me. Who has access: Anyone. Deploy, then allow access.
// 4. Copy the Web app URL (it ends in /exec) and send it to Claude.

const NOTIFY_EMAIL = "legalcoresolutions8@gmail.com"; // add more with commas: "a@x.com,b@y.com"

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(["Received", "Subject", "Details"]);

  let subject, body, replyTo = "", files = [];
  if (d.subject && d.body) {
    // From the full platform: the text is already written.
    subject = d.subject;
    body = d.body;
    replyTo = d.replyTo || "";
    files = (d.attachments || []).map(a => Utilities.newBlob(Utilities.base64Decode(a.data), a.type, a.name));
  } else {
    // From the one-file website: list every field it sent.
    subject = "New request " + (d.ref || "") + ": " + (d.service || "") + " from " + (d.name || "");
    body = Object.keys(d).filter(k => d[k] !== "" && d[k] != null).map(k => k + ": " + d[k]).join("\n");
    replyTo = d.email || "";
  }

  sheet.appendRow([new Date(), subject, body]);
  const opts = { name: "Legal Core Solutions website" };
  if (replyTo) opts.replyTo = replyTo;
  if (files.length) opts.attachments = files;
  MailApp.sendEmail(NOTIFY_EMAIL, subject, body, opts);
  return ContentService.createTextOutput("ok");
}
