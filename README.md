# ElGamal & Message Authentication Online CT

This is a GitHub Pages-ready online class test for the requested syllabus area:

- MAC definition and application
- ElGamal public-key encryption concept and probabilistic nature
- ElGamal encryption calculation
- ElGamal decryption calculation
- Cryptographic hash function requirements
- Generator checking in a multiplicative group modulo prime
- ElGamal digital signature calculation
- Basic message authentication protocol design

The questions are scenario-based and do not include calculation formulas/hints inside the question text.

## Files

Upload these files directly to the root of your GitHub repository:

- `index.html`
- `style.css`
- `app.js`
- `Code.gs`
- `.nojekyll`
- `README.md`

Only `index.html`, `style.css`, `app.js`, and `.nojekyll` are needed for the website. `Code.gs` is the Google Apps Script backend needed for automatic email.

## Entry modes

### Student Enter

- Camera required.
- Fullscreen requested.
- Tab switching, focus loss, fullscreen exit, copy/paste/context-menu attempts are flagged.
- Camera is **not recorded**.
- The website keeps a live camera preview and stores proctoring flags such as dark camera, no face, or multiple faces if supported by the browser.

### Teacher Enter

- No camera required.
- Requires teacher passcode.
- Teacher testing submissions can also be emailed to the teacher after the mail endpoint is configured.
- Every teacher-mode report is marked as **NOT VALID FOR STUDENT SUBMISSION**.
- If the same browser attempted Teacher Enter before Student Enter, the student report includes a high-severity flag.

Teacher passcode:

```text
V9!qT#72mL@xR4$zP8&nK
```

To change it, edit `app.js`:

```js
teacherPasscode: 'V9!qT#72mL@xR4$zP8&nK'
```

## Automatic PDF email to teacher

The submit button can email the PDF result and cheating/proctoring summary to:

```text
sushmitrose@gmail.com
```

Because GitHub Pages is static, it cannot send Gmail by itself. The included `Code.gs` file is required as a Google Apps Script mail endpoint.

### Setup email endpoint

1. Go to Google Apps Script: `https://script.google.com/`
2. Create a new project.
3. Delete the default code and paste all content from `Code.gs`.
4. Click **Deploy** → **New deployment**.
5. Choose **Web app**.
6. Set **Execute as:** `Me`.
7. Set **Who has access:** `Anyone`.
8. Click **Deploy** and authorize Gmail access.
9. Copy the Web App URL.
10. Open `app.js` and replace:

```js
appsScriptWebAppUrl: 'PASTE_YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL_HERE'
```

with your copied Web App URL.

11. Re-upload the updated `app.js` to GitHub.

After this, every Student submission and Teacher testing submission will attempt to email a PDF result and cheating/proctoring summary to the teacher email.

## Launch on GitHub Pages

1. Open your repository.
2. Upload the files directly to the repository root.
3. Go to **Settings** → **Pages**.
4. Select **Deploy from a branch**.
5. Select `main` and `/root`.
6. Save.
7. Open the GitHub Pages URL, for example:

```text
https://sushmitjahan.github.io/macit/
```

## Important security warning

This is a static front-end website. It is suitable for classroom online CT use, but it is not fully tamper-proof. A highly technical student could still modify browser-side JavaScript or result files.

For stronger security, use a backend with authentication, server-side grading, server-side result storage, and server-side proctoring logs.
