/*
  Google Apps Script mail endpoint for the ElGamal Signature & Message Authentication CT.

  Deploy steps:
  1. Go to https://script.google.com/
  2. New project
  3. Paste this whole file into Code.gs
  4. Deploy -> New deployment -> Web app
  5. Execute as: Me
  6. Who has access: Anyone
  7. Deploy and authorize
  8. Copy the Web App URL
  9. Paste it into app.js at CONFIG.appsScriptWebAppUrl
*/

const TEACHER_EMAIL = 'sushmitrose@gmail.com';

function doGet() {
  return ContentService
    .createTextOutput('ElGamal MAC CT mail endpoint is active.')
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  try {
    const raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const payload = JSON.parse(raw);
    const report = payload.report || payload;

    const pdfHtml = buildPdfHtml(report);
    const fileName = 'CT_Result_' + safeFilePart(report.student && report.student.id) + '_' + safeFilePart(report.mode) + '.pdf';
    const pdfBlob = Utilities
      .newBlob(pdfHtml, MimeType.HTML, 'report.html')
      .getAs(MimeType.PDF)
      .setName(fileName);

    const subject = buildSubject(report);
    const body = buildEmailBody(report);

    GmailApp.sendEmail(TEACHER_EMAIL, subject, body, {
      name: 'Online CT Auto Mailer',
      attachments: [pdfBlob]
    });

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, message: 'Email sent' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    GmailApp.sendEmail(TEACHER_EMAIL, '[CT Mail Endpoint Error]', String(err && err.stack ? err.stack : err));
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function buildSubject(report) {
  const student = report.student || {};
  const score = (report.score || 0) + '/' + (report.maxScore || 0);
  const flagCount = report.flags ? report.flags.length : 0;
  const validity = report.validForStudentSubmission ? 'VALID' : 'INVALID';
  return '[CT Result] ' + validity + ' - ' + (student.id || 'unknown') + ' - ' + (student.name || 'unknown') + ' - ' + score + ' - Flags: ' + flagCount;
}

function buildEmailBody(report) {
  const student = report.student || {};
  const flags = report.flags || [];
  const high = flags.filter(function(f) { return f.severity === 'high'; }).length;
  const medium = flags.filter(function(f) { return f.severity === 'medium'; }).length;
  const summary = report.cheatingSummary && report.cheatingSummary.summary ? report.cheatingSummary.summary : 'No cheating summary available.';

  let body = '';
  body += 'Online CT submission received.\n\n';
  body += 'Student: ' + (student.name || '-') + '\n';
  body += 'ID/Roll: ' + (student.id || '-') + '\n';
  body += 'Section: ' + (student.section || '-') + '\n';
  body += 'Mode: ' + (report.mode || '-') + '\n';
  body += 'Valid student submission: ' + (report.validForStudentSubmission ? 'YES' : 'NO') + '\n';
  body += 'Score: ' + (report.score || 0) + ' / ' + (report.maxScore || 0) + ' (' + (report.percentage || 0) + '%)\n';
  body += 'Started: ' + (report.startedAt || '-') + '\n';
  body += 'Submitted: ' + (report.submittedAt || '-') + '\n\n';
  body += 'Cheating / Proctoring Summary:\n';
  body += summary + '\n';
  body += 'Total flags: ' + flags.length + ', High: ' + high + ', Medium: ' + medium + '\n\n';

  if (flags.length) {
    body += 'Flag details:\n';
    flags.forEach(function(f, i) {
      body += (i + 1) + '. [' + (f.severity || '-') + '] ' + (f.code || '-') + ' - ' + (f.message || '-') + ' at ' + (f.time || '-') + '\n';
    });
  } else {
    body += 'No proctoring flags recorded.\n';
  }

  body += '\nThe detailed PDF result is attached.\n';
  return body;
}

function buildPdfHtml(report) {
  const student = report.student || {};
  const answers = report.answers || [];
  const flags = report.flags || [];
  const summary = report.cheatingSummary && report.cheatingSummary.summary ? report.cheatingSummary.summary : 'No cheating summary available.';
  const validity = report.validForStudentSubmission ? 'Valid student-mode report' : 'NOT VALID FOR STUDENT SUBMISSION';

  let html = '';
  html += '<!doctype html><html><head><meta charset="utf-8"><style>';
  html += 'body{font-family:Arial,sans-serif;font-size:12px;color:#111;}';
  html += 'h1{font-size:20px;margin-bottom:4px;} h2{font-size:15px;margin-top:18px;}';
  html += 'table{border-collapse:collapse;width:100%;margin:8px 0 14px;}';
  html += 'th,td{border:1px solid #999;padding:6px;text-align:left;vertical-align:top;}';
  html += 'th{background:#eee;} .bad{color:#b00020;font-weight:bold;} .ok{color:#006b2e;font-weight:bold;}';
  html += '.small{font-size:10px;color:#444;}';
  html += '</style></head><body>';

  html += '<h1>' + esc(report.examTitle || 'Online CT Result') + '</h1>';
  html += '<p><strong>Course:</strong> ' + esc(report.course || '-') + '<br>';
  html += '<strong>Subject:</strong> ' + esc(report.subject || '-') + '</p>';

  html += '<h2>Student and Submission Summary</h2>';
  html += '<table>';
  row('Name', student.name || '-');
  row('ID / Roll', student.id || '-');
  row('Section', student.section || '-');
  row('Mode', report.mode || '-');
  row('Validity', validity);
  row('Score', (report.score || 0) + ' / ' + (report.maxScore || 0) + ' (' + (report.percentage || 0) + '%)');
  row('Started', report.startedAt || '-');
  row('Submitted', report.submittedAt || '-');
  row('Camera Required', report.cameraRequired ? 'Yes' : 'No');
  row('Camera Started', report.cameraStarted ? 'Yes' : 'No');
  row('Teacher Mode Used', report.teacherModeUsed ? 'Yes' : 'No');
  row('Teacher Attempt Before Student Exam', report.teacherAttemptedBeforeStudentExam ? 'Yes' : 'No');
  html += '</table>';

  html += '<h2>Cheating / Proctoring Summary</h2>';
  html += '<p class="' + (flags.length ? 'bad' : 'ok') + '">' + esc(summary) + '</p>';
  html += '<table><tr><th>Time</th><th>Severity</th><th>Code</th><th>Message</th></tr>';
  if (!flags.length) html += '<tr><td colspan="4">No proctoring flags recorded.</td></tr>';
  flags.forEach(function(f) {
    html += '<tr><td>' + esc(f.time || '-') + '</td><td>' + esc(f.severity || '-') + '</td><td>' + esc(f.code || '-') + '</td><td>' + esc(f.message || '-') + '</td></tr>';
  });
  html += '</table>';

  html += '<h2>Answer Details</h2>';
  html += '<table><tr><th>Q</th><th>Topic</th><th>Student Answer</th><th>Correct Answer</th><th>Status</th><th>Marks</th></tr>';
  answers.forEach(function(a, i) {
    const marks = a.isCorrect ? a.points : 0;
    html += '<tr><td>' + (i + 1) + '</td><td>' + esc(a.title || '-') + '</td><td>' + esc(a.studentAnswer || '(blank)') + '</td><td>' + esc(a.correctAnswer || '-') + '</td><td>' + (a.isCorrect ? 'Correct' : 'Wrong') + '</td><td>' + marks + ' / ' + esc(a.points || 0) + '</td></tr>';
  });
  html += '</table>';

  html += '<p class="small">Generated automatically by the Online CT system. Proctoring flags are indicators for review, not automatic proof of cheating.</p>';
  html += '</body></html>';
  return html;

  function row(label, value) {
    html += '<tr><th>' + esc(label) + '</th><td>' + esc(value) + '</td></tr>';
  }
}

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeFilePart(value) {
  return String(value || 'unknown').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 60);
}
