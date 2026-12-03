# Mise en Place: handoff v3 (4 Dec 2026, after commit 340e57b)

Deadline: 22 Dec 2026 12:00 PM PT = 23 Dec 04:00 Malaysia time. Target submit: 21 Dec.
Earlier documentation: MiseEnPlace_Dokumentasi_Sistem.pdf (3 Dec, Malay) and HANDOFF v2. This file replaces v2 for current state.

## Repo state
- Local: ~/Desktop/UltraProject2027_linux/JarvisMiseEnPlace2026 (app in Mise-en-Place/)
- GitHub (private): LordArris2025/mise-en-place, branch main, HEAD 340e57b, clean, pushed.
- Commits: c57ae0b initial app; df4a40a AGENTS.md; 48e733f Phase 2 sample data; 5bff29e COMPLIANCE.md + .gitignore;
  c901764 Phase 3 parser + checkSwap; 5bd6614 Phase 3b live Confluence read; 889f96b docs (Phase 3b);
  a4ec5f7 Phase 4 spike scaffold; 5fb733a swap action logic + 5 tests; 0aaa72f agent + action wired; 340e57b docs (Phase 4).
- Deployed: version 4.2.0 in the development environment. Installed on Jira AND Confluence at one-atlas-gmgl.atlassian.net.
- Tests: npm test = 19 pass, 0 fail (Mac, Node v24). forge lint: No issues found.
- Scopes now: read:jira-work, write:jira-work, read:space:confluence, read:page:confluence. No other scopes.

## Done and verified (with evidence)
- Phases 0, 1, 2 (see PDF).
- Phase 3 (live): the dev button "Dev: run live matrix check" on MEP-1 returned
  FLAGGED: Introduces: sesame (source: Allergen Matrix, 10 rows read).
- Phase 4: in Ask Rovo, agent "Mise en Place Allergen Checker" answered
  "Can we swap peanut satay sauce for sesame glaze in Chicken Satay?" with FLAGGED, new allergen sesame,
  a link to the Allergen Matrix page, and the disclaimer. The decision is plain code; the agent only relays it.

## Code map (Mise-en-Place/)
- manifest.yml modules: jira:issuePanel (mise-en-place-governance-panel, resolver function messageLogger),
  rovo:agent allergen-checker, action check-ingredient-swap (function check-swap-function),
  functions messageLogger (index.messageLogger) and check-swap-function (rovo-actions.checkIngredientSwap).
- src/allergen/matrix.js (parseMatrix, parseAllergens), checkSwap.js, loadMatrix.js (getJson injected),
  swapAction.js (runSwapCheck: never throws, never PASS on failure).
- src/rovo-actions.js: backend adapter, api.asApp().requestConfluence(assumeTrustedRoute(path)).
- src/frontend/index.jsx: still the OLD panel (hardcoded badge, Malay text, comment-based approval,
  Approve/Reject buttons) plus the temporary dev button. To be rebuilt in Phase 5.
- test/: allergen.test.mjs (10), loadMatrix.test.mjs (4), swapAction.test.mjs (5); fixtures real-storage.html, pages-response.json.

## Findings verified this session (use in docs and the judge guide)
- requestConfluence from a Jira panel works with granular scopes read:space:confluence and read:page:confluence.
- The app must be installed on Jira AND Confluence (two forge install runs). Judge guide must say so.
- After a scope change: forge deploy --approve MAJOR_VERSION_RULE, then forge install --upgrade.
- forge module add -t rovo:agent works on CLI 15.1.0. A new agent appears after deploy when scopes do not change.
- Module keys must be unique across all module types (a function and an action cannot share a key).
- Backend Confluence paths need route`...` or assumeTrustedRoute(path). Action inputs arrive directly on the payload.
- Rovo action functions must return an object, not a string.

## Known unknowns (not verified)
- Panel on a JSM issue (KRQ-1) and reading the six Menu Change fields by name (field IDs differ per site).
- NEEDS REVIEW and "matrix could not be read" paths through Rovo (unit tests only); missing input behaviour; other users.
- Triggering the agent automatically from the issue view (today: Ask Rovo with the issue as context).
- Judge install link and second-account test (Phase 8); dev site expiry (judging 5 Jan to 3 Feb 2027); AI pre-screening.
- asApp reads the matrix for any user (data is fictional); decide whether to document or restrict.

## Next: Phase 5 (panel v2 and storage)
Remove the hardcoded badge and the Malay text; show Proposed change, Allergen check (via loadMatrix + checkSwap),
Sources, Decision, History; store approve/reject in Forge storage (issueKey, decision, user ID, time, source);
approval status from storage, never from comments; loading, error and unreviewed states; all UI text in English.
First step: check current Forge storage package docs (package names change by version). Then replace the dev button.
Cases 5 and 6 (reject then approve with history; typing APPROVED in a comment changes nothing) need Phase 5.
Then Phase 6 (full Chef Ali story), 7 (polish, optional), 8 (install link, judge guide, video, Devpost).
Docs still to write (English): PRIVACY.md, THIRD_PARTY.md, docs/ARCHITECTURE.md, test-cases.md, USER_GUIDE.md, judge-guide.md, JUDGES.md, README.md.
Open decisions before 12 Dec: how judges get sample data; where public docs live (private repo is unreadable by judges).

## Working rules (AGENTS.md)
Never overwrite manifest.yml (edit entries; forge module add for new modules). forge lint before every deploy. Minimum scopes; list new
scopes in the commit message. No external calls, no paid LLM. No hardcoded results. Approval status from storage. UI and code comments in
English. Fictional data, no halal claims (the agent name avoids the word). Run tests before deploy. Commit after every working step.
Never commit tokens, personal email or .env.

## Practical lessons (Terminal and browser)
- Forge login: set env vars per Terminal tab, ONE line at a time (a pasted multi-line block feeds the later lines into read):
  read "FORGE_EMAIL?Forge email: "
  read -s "FORGE_API_TOKEN?Forge token: "; echo
  export FORGE_EMAIL FORGE_API_TOKEN
  Check with echo "${#FORGE_API_TOKEN} ${FORGE_API_TOKEN:0:5}" (expect 192 and ATATT). Token: "Create API token with scopes", app Forge.
  Never paste the token or email into chat. If a Keychain dialog appears, press Deny.
- zsh treats # as an argument in pasted lines; keep comments out of pasted blocks. Keep blocks to about 25 lines and check with wc -l.
- Forge CLI says it is out of date (15.1.0 to 16.0.0): ignore it; do not copy the warning text into a command.
- Use Chrome for Jira. In Safari, Cmd+Shift+R opens Reader mode (blank grey page).
- Do not use git add . (stray files once appeared in the repo root). Use git add with explicit paths.
- Free plan chat limit: keep each step short.

## Prompt for the new session (paste with this file and the PDF)
Saya sambung projek Mise en Place (Codegeist 2026, Forge app). HANDOFF v3 dan PDF ialah keadaan terkini.
Tarikh akhir: 23 Dis 04:00 waktu Malaysia (sasaran hantar 21 Dis). Peraturan kerja: satu langkah pada satu masa;
bahasa Melayu santai dan mudah; kod dan dokumen untuk juri dalam Bahasa Inggeris; semak dokumentasi Forge sebelum menulis kod,
jangan teka; tandakan apa yang tidak disahkan; blok Terminal maksimum kira-kira 25 baris, satu arahan tampal pada satu masa.
Keadaan: commit 340e57b, versi 4.2.0 dideploy, Fasa 0 hingga 4 siap dan disahkan. Mula dengan Fasa 5 (panel v2 dan storan).
Peraturan AGENTS.md seperti dalam HANDOFF. Jangan minta saya tampal token atau e-mel.
