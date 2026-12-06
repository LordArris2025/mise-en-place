# Mise en Place: handoff v4 (6 Dec 2026, after Phase 6)

Deadline: 22 Dec 2026 12:00 PM PT = 23 Dec 04:00 Malaysia time. Target submit: 21 Dec.
Replaces HANDOFF v3. Older background: MiseEnPlace_Dokumentasi_Sistem.pdf (3 Dec, Malay).

## Repo state
- Local: ~/Desktop/UltraProject2027_linux/JarvisMiseEnPlace2026 (app in Mise-en-Place/)
- GitHub (private): LordArris2025/mise-en-place, branch main. The latest commit is the "Docs: Phase 6 findings and HANDOFF v4" commit.
- Recent commits: 50e33d4 Phase 5 panel v2 + @forge/kvs; 8180285 docs Phase 5; c24b424 menuChange.js + tests;
  e37d383 panel reads the Menu Change request; then the docs/HANDOFF v4 commit.
- Deployed: version 5.2.0, development environment. Installed on Jira and Confluence at one-atlas-gmgl.atlassian.net.
- Tests: npm test = 31 pass. forge lint: No issues found.
- Scopes: read:jira-work, write:jira-work, read:space:confluence, read:page:confluence, storage:app.
- Dependencies added: @forge/kvs (official).

## Done and verified (evidence)
- Phases 0 to 4 (see v3). Rovo agent "Mise en Place Allergen Checker" answers swap questions with the allergen result and the source link.
- Phase 5: Approve/Reject saved through a resolver into Forge KVS. Decision and history survive reloads and a computer restart.
  A comment such as [MISE-EN-PLACE: REJECTED] changes nothing (the panel does not read comments).
- Phase 6 (on MEP-2): the panel reads the issue by field display name, fills Dish / Current ingredient / Proposed ingredient and runs the check on load.
  Full story verified: Reject (Sesame glaze, FLAGGED) -> change to Tamarind paste -> Check (PASS) -> Approve. History keeps both entries with user and time.

## Code map (Mise-en-Place/)
- manifest.yml: jira:issuePanel (resolver function panel-resolver), rovo:agent allergen-checker, action check-ingredient-swap (function check-swap-function),
  functions messageLogger (leftover template, index.js), check-swap-function, panel-resolver.
- src/allergen/: matrix.js, checkSwap.js, loadMatrix.js, swapAction.js. src/decisions/decisions.js. src/request/menuChange.js.
- src/panel-resolver.js (runCheck, getDecision, getRequest, saveDecision), src/rovo-actions.js (Confluence adapter + Rovo action), src/frontend/index.jsx (panel v2).
- test/: allergen (10), loadMatrix (4), swapAction (5), decisions (6), menuChange (6).

## Findings to reuse in docs and the judge guide
- The app must be installed on Jira AND Confluence. After a scope change: forge deploy --approve MAJOR_VERSION_RULE, then forge install --upgrade for each product.
- jira:issuePanel adds the panel when the app button is used; an admin can choose "Show for all work items" in the panel menu (MEP-1 menu showed "Hide from all work items", so it is already on for all).
- "Add apps" in the issue toolbar opens the Marketplace. It is not where the Forge panel button lives.
- Field IDs differ on every site, so the panel finds Menu Change fields by display name (GET /rest/api/3/issue/{key}?expand=names).
- Judge setup (MEP-style): a work type "Menu Change" with three Short text fields named exactly Dish, Current ingredient, Proposed ingredient
  (Space settings > Work types > Menu Change > drag "Short text"). Without them the panel falls back to typing the ingredients by hand.

## Not verified / open
- The panel does NOT appear on KRQ-1 (JSM request view), although the panel is shown for all work items. Cause unknown.
  Options: jira:issueContext module, an automation that creates an MEP issue from the JSM request, or accept the limit and say so honestly.
- Outlet and Reason fields are not created yet (optional; the panel shows them only if they exist).
- NEEDS REVIEW and "matrix could not be read" through Rovo; other users; the judge install link and a second-account test (Phase 8).
- Any user who can open the panel can approve or reject (no role check). asApp reads the matrix for any user (fictional data).
- Dev site expiry (judging 5 Jan to 3 Feb 2027); AI pre-screening of submissions.

## Next
1. Decide the KRQ-1 question quickly (try jira:issueContext, or choose the honest-limit route). Keep it to a small time box.
2. Phase 7 cleanup: remove messageLogger and index.js, rename package.json (still "rovo-agent-rovo"), format timestamps, show Outlet/Reason if present.
3. Phase 8 (cannot be cut): production deploy, install link, test with a second account by 18 Dec, judge guide, video under 5 minutes, Devpost text, re-read the Rules.
4. Docs still to write (English): PRIVACY.md, THIRD_PARTY.md, docs/ARCHITECTURE.md, test-cases.md, USER_GUIDE.md, judge-guide.md, JUDGES.md, README.md.
5. Open decisions before 12 Dec: how judges get sample data; where public docs live (the private repo is unreadable by judges).

## Working rules (AGENTS.md)
Never overwrite manifest.yml (small targeted edits; forge module add for new modules). forge lint before every deploy. Minimum scopes, new scopes listed in the commit message.
No external calls, no paid LLM. No hardcoded results. Approval status from storage. UI and code comments in English. Fictional data, no halal claims.
Run tests before deploy. Commit after every working step. Never commit tokens, personal email or .env. Use git add with explicit paths.

## Practical lessons
- Forge login lives in one Terminal tab only. Set it ONE line at a time:
  read "FORGE_EMAIL?Forge email: "
  read -s "FORGE_API_TOKEN?Forge token: "; echo
  export FORGE_EMAIL FORGE_API_TOKEN
  Check with echo "${#FORGE_API_TOKEN} ${FORGE_API_TOKEN:0:5}" (expect 192 and ATATT). If a Keychain dialog appears, press Deny.
- A new Terminal tab opens in another folder: always start with cd ~/Desktop/UltraProject2027_linux/JarvisMiseEnPlace2026/Mise-en-Place and check pwd.
- Files shared as downloads are copied from ~/Downloads with cp. Keep pasted blocks near 25 lines and verify with wc -l.
- Use Chrome for Jira. In Safari, Cmd+Shift+R opens Reader mode. Do not paste the CLI "out of date" warning into commands.
- Free plan chat limit: keep each step short.

## Prompt for the new session (paste with this file)
Saya sambung projek Mise en Place (Codegeist 2026, Forge app). HANDOFF v4 ialah keadaan terkini. Tarikh akhir: 23 Dis 04:00 waktu Malaysia
(sasaran hantar 21 Dis). Peraturan kerja: satu langkah pada satu masa; bahasa Melayu santai dan mudah; kod dan dokumen untuk juri dalam
Bahasa Inggeris; semak dokumentasi Forge sebelum menulis kod, jangan teka; tandakan apa yang tidak disahkan; blok Terminal maksimum
kira-kira 25 baris. Keadaan: Fasa 0 hingga 6 siap dan disahkan, versi 5.2.0 dideploy. Mula dengan keputusan tentang panel pada KRQ-1,
kemudian Fasa 7 dan Fasa 8. Jangan minta saya tampal token atau e-mel.
