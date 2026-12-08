# NEXORA CLASSLINK — Final QA Report

Date: 2026-12-08
Preview: https://8328-ilr25r5927487x1i9o56i-b549e252.us5.manus.computer

## Functional tests

| Area | Result | Evidence |
|---|---|---|
| Primary 1 selection | PASS | Selected in the live Preview; the active label changed and the correct cards rendered. |
| Primary 2 selection | PASS | Selected in the live Preview; Scratch, Type Sprint, Draw Studio, and Code.org rendered; the Primary 1-only QA card stayed hidden. |
| Primary 3 selection | PASS | Selected in the live Preview; the correct four default cards rendered. |
| Scratch external link | PASS | Live card opened `https://scratch.mit.edu/` in a new browser tab. |
| Code.org external link | PASS | Live card opened `https://code.org/en-US` in a new browser tab. |
| Type Sprint | PASS | Live activity opened; `keyboard` was submitted and the score changed to 1 correct, 100% accuracy, and advanced to the next word. |
| Draw Studio | PASS | Live canvas opened; a pointer stroke produced 2,291 non-white pixels in the canvas. |
| Teacher password access | PASS | Wrong password was rejected; the starter password opened the panel. |
| Change teacher password | PASS | Changed the password to a QA value, locked the panel, and reopened it successfully with the new password. Restored the starter password afterward. |
| Add activity | PASS | Added a temporary external QA activity through the live form. |
| Edit activity | PASS | Edited its description through the live form and received the update confirmation. |
| Delete activity | PASS | Deleted the temporary QA activity; it disappeared from the teacher list and Primary 1 cards. |
| Assign activity to groups | PASS | Assigned the temporary activity only to Primary 1; it appeared for Primary 1 and was hidden for Primary 2. |
| Change classroom name | PASS | Changed the name to `NEXORA QA CLASSLINK`, observed it in the header/title, then restored `NEXORA CLASSLINK`. |
| Refresh/localStorage persistence | PASS | Refreshed the live Preview; Primary 1 selection and the restored classroom settings persisted. |
| JavaScript errors | PASS | Browser console had no error output after the interactive tests and cleanup. |

## Security and reliability

A source scan found no API-key, private-key, bearer-token, database-secret, or OpenAI-key patterns. The application contains no student accounts, student data fields, messaging, surveillance, or tracking code. The teacher password is explicitly documented in the UI and README as a basic local browser gate, not secure authentication; it is stored in browser localStorage and must not protect sensitive information.

## Offline behavior

**Built-in activities:** Type Sprint and Draw Studio were opened and exercised after the portal page had loaded. They are implemented entirely in the page with no fetch/XHR/API calls, so they work offline after the page and assets have loaded. The local group filtering and teacher settings also use browser state only.

**External activities:** Scratch and Code.org require an internet connection. They open external websites in new tabs and were not claimed as offline-capable.

A full browser network-disconnect toggle was not available in the test harness, so a separate physical network-off simulation is marked **NOT TESTED**. The offline conclusion for built-in activities is based on their live interaction after load plus source inspection confirming no network calls.

## Deployment readiness

- GitHub Pages workflow was verified for repository-root deployment using `actions/checkout@v4`, `actions/upload-pages-artifact@v3`, and `actions/deploy-pages@v4` with `path: '.'`.
- `index.html` uses relative `styles.css` and `app.js` paths.
- The managed static build contract is configured to generate `dist/index.html` without dependencies.
- The dependency-free Node server passed a separate-port smoke test and serves `/` plus `/manus-routes.json`.
- Desktop, tablet, and mobile layouts were captured and visually inspected.
- Public publication was not performed; auto-publish remains disabled.

## Remaining limitations

The teacher panel is intentionally a local MVP gate rather than secure authentication. Settings are device/browser-local and do not synchronize between classroom devices. Preferred web fonts may fall back when offline; the portal itself remains usable. External Scratch and Code.org content depends on school network access.
