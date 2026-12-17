<p align="center"><img src="../assets/MiseEnplace.jpeg" width="720" alt="Mise en Place banner: a head chef checks an ingredient swap on a tablet, next to Jira, Confluence and a Rovo assistant (illustration)"></p>

# Decisions log

All data in this project is synthetic. No halal certification is claimed.

| Decision | Reason |
|---|---|
| Node v24 via Homebrew | Forge CLI supports Node 22 or 24 only |
| Forge login with an API token in environment variables | The Mac Keychain did not accept the password |
| KRQ: JSM team-managed, Blank space | Simple for a solo build |
| Confluence space KITCHEN | Holds recipes, SOPs and the allergen matrix |
| Private GitHub repo | Safe while building; can be made public later |
| Allergen check is plain code, not AI | Deterministic and testable; Rovo only calls it |
| No Bitbucket, no Forge LLM | Not needed for the core story |
| Menu Change request type with six fields | Carries everything the check needs |
| Sample data as published Confluence tables | Code can read a fixed format reliably |

## Open decisions

- How judges get sample data: written guide plus sample-data/ files, or a Load sample data button. Decide before 2026-12-12.

## Phase 3 decisions (2026-12-02)

| Decision | Reason |
|---|---|
| Current ingredient missing from the matrix gives NEEDS REVIEW | Without it new allergens cannot be computed; never PASS on missing data |
| Supplier status not starting with Verified gives NEEDS REVIEW | Safer than matching only the word Unknown |
| Allergen cell "not yet reviewed" gives NEEDS REVIEW | Unreviewed data must not pass |
| Pages are found by title inside the space, never by page ID | Page IDs differ on every site; judges install on their own site |
| Parser reads Confluence storage format with plain code, no new dependency | Test fixture is real HTML copied from the live page |

## Phase 3b: live Confluence read (4 Dec 2026)

Verified on the dev site:
- The Jira issue panel reads the Allergen Matrix through requestConfluence. The dev button on MEP-1 returned: FLAGGED: Introduces: sesame (source: Allergen Matrix, 10 rows read).
- Granular scopes are enough: read:space:confluence and read:page:confluence.
- The app must be installed on both Jira and Confluence (two forge install runs).
- After a scope change: forge deploy --approve MAJOR_VERSION_RULE, then forge install --upgrade.

Not verified:
- Behaviour for a user without access to the KITCHEN space (the call is expected to run as the viewing user).
- The judge install flow. The judge guide must list both product installs.

## Phase 4: Rovo agent and action (4 Dec 2026)

Verified on the dev site:
- forge module add -t rovo:agent works on Forge CLI 15.1.0. The new agent appeared in the Rovo agent picker after forge deploy, with no install --upgrade (no scope change).
- Asked "Can we swap peanut satay sauce for sesame glaze in Chicken Satay?", the agent returned FLAGGED, new allergen sesame, a link to the Allergen Matrix page and the disclaimer.
- The allergen decision is plain code (loadMatrix + checkSwap). The agent only calls the action and relays its result.
- The backend adapter reads Confluence with api.asApp().requestConfluence(assumeTrustedRoute(path)) using the existing granular scopes.
- Forge module keys must be unique across all module types (forge lint: valid-module-required).
- The agent is named "Mise en Place Allergen Checker". It makes no halal claim.

Not verified:
- The NEEDS REVIEW and "matrix could not be read" paths through Rovo (covered by unit tests only).
- Agent behaviour when an input is missing, and use by other users.
- Triggering the agent from the issue view automatically. For now the agent is opened from Ask Rovo with the issue as context.

## Phase 5: panel v2 and stored decisions (5 Dec 2026)

Verified on the dev site (MEP-1):
- Approve and Reject are saved through a resolver into Forge KVS (@forge/kvs, scope storage:app). The panel never writes to storage directly.
- Test case 5: Reject, then Approve. Both entries stay in History with user, time and the allergen check snapshot. Current decision is always the latest entry.
- Test case 6: a comment "[MISE-EN-PLACE: REJECTED]" does not change the status or the history after a full page reload. The panel does not read comments.
- A decision survives a page reload and a computer restart.
- The decision needs an allergen check in the same session. The check is re-run on the server when a decision is saved.

Known limits:
- Any user who can open the panel can approve or reject. There is no role check yet.
- User IDs are stored with each decision (see PRIVACY.md, to be written).
- History keeps the latest 50 entries per issue. Timestamps are shown as raw ISO text.
- Ingredients are typed by hand until Phase 6 reads the Menu Change fields.

## Phase 6: request fields in the panel (6 Dec 2026)

Verified on the dev site (MEP-2, work type Menu Change in a team-managed software space):
- A resolver reads the issue (GET /rest/api/3/issue/{key}?expand=names, as the signed-in user) and finds Dish, Current ingredient and Proposed ingredient by display name, because field IDs differ on every site. The panel fills the form and runs the allergen check on load.
- Full story: Reject (Sesame glaze, FLAGGED), change to Tamarind paste, Check (PASS), Approve. History keeps both entries with user and time.

Known limits, not verified:
- The panel did not appear on KRQ-1 (JSM request view) even though it is shown for all work items. Cause not found.
- Judges must create a Menu Change work type with three Short text fields named exactly like these, or type the ingredients by hand.
- Outlet and Reason fields are optional and not created yet.

## Phase 6b and 6c: JSM request view and duplicate panel (7 and 10 Dec 2026)

Verified on the dev site:
- Phase 6b (7 Dec): the new jira:issueContext module shows the panel in the right column of KRQ-1 (the JSM request view), prefilled from the request and showing FLAGGED. This supersedes the Phase 6 limit that the panel did not appear on KRQ-1.
- Phase 6c (10 Dec), on KRQ-1 itself: Reject (Sesame glaze, FLAGGED), change the proposed ingredient to Tamarind paste, Check (PASS), Approve. History shows both entries with user and time, newest first. After a full page reload the decision is still APPROVED and both entries are still there.
- Duplicate panel: on MEP-2 the panel appeared twice (main column through jira:issuePanel, right column through jira:issueContext). The jira:issuePanel module was removed from manifest.yml (76 to 68 lines) and jira:issueContext was kept. Version 5.4.0 was deployed to development. npm test: 31 pass. forge lint: no issues. Forge did not ask for --approve or for forge install --upgrade on this deploy. After the deploy MEP-2 shows one panel in the right column and its old history (6 Dec and 5 Dec entries) is intact. Commit 95d00bb. No new scopes.

Consequences:
- The panel now appears only in the right column. The judge guide must say so and must not mention the "Show for all work items" option of the removed module.

Known limits, not fixed yet:
- The panel prefills the form from the request after every reload, so it can show FLAGGED (Sesame glaze) next to an APPROVED decision that was made for Tamarind paste. The decision history does not store the dish and ingredient pair (limit L5). Planned for Phase 7: store the pair in the snapshot and show it in History.
- Timestamps are still raw ISO text.
- That removing a module needs no upgrade was observed on this one deploy only. It is not confirmed by Forge documentation.

## Phase 7a and 7b: decision pair, readable times, minimum scopes (10 Dec 2026)

Verified on the dev site:
- Phase 7a (version 5.5.0): every new decision stores the dish, the current ingredient and the proposed ingredient that were checked. The panel shows "Decided for: <dish>: <current> to <proposed>" under Decision, and the same pair on each new History entry. Times are shown as "10 Dec 2026, 01:31 UTC". This removes the confusing case of a FLAGGED check (from the request form) shown next to an APPROVED decision made for another ingredient. Entries saved before 5.5.0 have no pair and show none. Tests: 36 pass (5 new). Forge accepted the relative import of the new format helper in the frontend bundle.
- Phase 7b (version 6.0.0): the write:jira-work scope was removed. The code only reads from Jira (GET issue, as the signed-in user) and from Confluence. The unused messageLogger function and src/index.js were removed, and the package was renamed to mise-en-place. Scopes now: read:jira-work, read:space:confluence, read:page:confluence, storage:app.
- A scope change always creates a new major version. The deploy needed forge deploy --approve MAJOR_VERSION_RULE, and the Jira and Confluence installations on the dev site were upgraded with forge install --upgrade. After the upgrade KRQ-1 still fills the form from the request fields and the check still returns FLAGGED with the Allergen Matrix source, using read scopes only. Older History entries are intact.
- Commits: 6e2f8e6 (7a), 443607e (removes src/index.js only) and 760a948 (manifest and package.json for 7b).

Known limits, not fixed yet:
- Any user who can open the panel can approve or reject. There is no role check.
- Whether the upgrade asks site admins for consent on other sites is not verified; it was only run on the dev site, as the site owner.

## Phase 8: production, distribution and clean-site test (10 to 13 Dec 2026)

Verified:
- Production 2.0.0 was deployed on 10 Dec 2026 (05:44 UTC) from commit 760a948. Later commits change documents only, so the production code is the code in this repository.
- Distribution (Developer Console) is set to "Sharing with anyone", with Jira and Confluence ticked. Support is the repository Issues page, the privacy policy is PRIVACY.md on GitHub, and the form says the app does not store personal data (see the open point below). The install link is on that page. A new production deploy does not move the link: "Generate new link" must be pressed after any new production deploy.
- Clean-site test on a second account (12 Dec 2026, free Jira and Confluence, no Rovo): installing through the distribution link worked (Jira failed once and succeeded on retry; Confluence worked); the permission screen listed exactly 4 permissions; the panel appeared on a normal work item; with no matrix the answer was NEEDS REVIEW ("space KITCHEN not found"), never PASS; after the space Kitchen and the page Allergen Matrix were created (table pasted from sample-data) the answer was FLAGGED for Sesame glaze with the source link. The free Confluence plan is enough. The space key lookup is not case-sensitive.
- Production install on the developer's site (13 Dec 2026, one-atlas-gmgl, the site with Rovo): forge install for production, Jira and Confluence. On MEP-2 the panel showed FLAGGED (sesame) with the source link and the disclaimer. Reject was saved and was still there after a page reload (History entry 13 Dec 2026, 15:37 UTC). Production storage is separate from development, so it started with no history.
- Rovo agent on production 2.0.0: after the development installation was removed from Jira and Confluence on that site (forge uninstall -e development, both products), Ask Rovo with "Mise en Place Allergen Checker (Confluence)" answered "Can we swap peanut satay sauce for sesame glaze in Chicken Satay?" with Status FLAGGED, new allergen sesame, the note "Introduces: sesame", a link to the Allergen Matrix and the disclaimer. Rovo shows "(Confluence)" after the agent name; the reason was not checked.
- License: AGPL-3.0 (LICENSE file, package.json "AGPL-3.0-only"). Privacy policy: PRIVACY.md. The repository is public; its history was scanned for tokens and personal e-mail addresses and none was found. The first commit (c57ae0b) carries an author address that the Mac generated from its user and host name; it is not a real mailbox, and the history was not rewritten.

Decisions:
- The development installation was removed from the developer's site so that only production remains. Reason: two panels (one tagged DEV) confused the check, and it proves that the Rovo agent runs on production. The development environment can be installed again with forge install -e development.
- The repository stays public, because the Distribution form links to it.

Not verified, do not claim:
- The Menu Change field filling on a clean site (verified only on the developer's site).
- The "ingredient not in matrix" and PASS (Tamarind paste) cases by hand on the clean site (unit tests cover them).
- The Rovo agent on a clean site (no Rovo on the free test site).
- Whether Atlassian accepts "stores personal data: No", because the account ID is stored (only a forum statement was found, not official documentation).
- How a site admin sees a later upgrade; only fresh installs were tried on the clean site.

## Phase 8b: documents, logo and wording (14 Dec 2026)

Verified:
- App avatar and description were set in the Developer Console (Settings). After a reload the Settings page and the app menu showed the new avatar, and the description was shown with Save changes greyed out.
- The system documentation PDF was rewritten (architecture, system flows, data model, technical details, tests). An overview deck (9 slides) and a project thumbnail (1500 x 1000) were made. The logo (teal tile, tray with three compartments and a check, a chef and a robot, both smiling) is in assets/.

Decisions:
- Wording about AI. Lead with the Rovo agent, then say that the verdict comes from tested code, so the agent cannot invent allergen data. Avoid "not AI": it can be read as "does not use Rovo". It is still true that no external or paid AI service is called, so that statement stays.
- The PDF, the deck and the thumbnail do not name the contest; the footer says "Built on Atlassian Forge". Contest details stay in COMPLIANCE.md and the Devpost form.
- The PDF lists only design limits. Verification gaps (the "Not verified" list above) stay in this file and in COMPLIANCE.md.

Not verified:
- Whether the avatar and description are shown on the install screen opened from the distribution link, or only in the app directory.

## Phase 8c: repository check and one more hand test (15 Dec 2026)

Verified:
- The repository is public and opens without signing in (seen in an Incognito window): About text, six topics, the AGPL-3.0 licence and the newest commit were shown.
- From the build machine, every document, image, the PDF and the deck on the main branch were reachable (HTTP 200), and 62 relative links between the documents resolved. Folder links such as sample-data/ resolved on github.com.
- NEEDS REVIEW for an ingredient that is not in the matrix, by hand, on production 2.0.0 on the developer's site (MEP-2): current Peanut satay sauce, proposed Mango chutney, Check allergens. The panel showed NEEDS REVIEW with "Ingredient not found, chef review required", the link "Source: Allergen Matrix" and the disclaimer. No decision was recorded for this check.

Not verified:
- The same case on the clean site (still covered by unit tests there).

## Phase 8d: licence changed from AGPL-3.0 to MIT (17 Dec 2026)

Reason and checks:
- The Forge Terms (https://developer.atlassian.com/platform/forge/developer-terms/, section Submission) say a developer will not include code licensed under any version of the GPL, Affero or other copyleft licence in a Forge app. The code of this app was licensed under AGPL-3.0 from 11 Dec 2026. The clause may be aimed at third-party code, but its wording does not say so, so the licence was changed.
- The contest rules do not require any licence. The Atlassian Developer Terms condition on use (no action that subjects the Atlassian Platform to open source terms) is not affected by either licence.
- The 415 packages in package-lock.json have no copyleft licence (Apache-2.0, MIT, BSD, ISC, BlueOak, Python-2.0, 0BSD and the Atlassian packages under their own terms).
- The production version 2.0.0 was built from a package.json that said MIT, so the deployed code was never labelled AGPL. No redeploy is needed: src/ and manifest.yml did not change, and the installation link stays valid.
- Changed: LICENSE (MIT, copyright holder is the GitHub account name), package.json, the licence lines in README, JUDGES, COMPLIANCE and THIRD_PARTY (new section "Atlassian terms"), the PDF (page 2 and the install page) and the deck (install slide and the closing notes). Earlier entries in this log keep the AGPL wording because they describe what was true then.

Not verified:
- Whether Atlassian reads the Forge Terms clause as covering an app's own code. The change removes the question; nobody at Atlassian was asked.

## Phase 9: submission (17 Dec 2026)

Done:
- The demo video was rebuilt as v5: a cover banner at the start, an end card with a QR code to install the app, and the account owner's display name blurred in the Jira panel (checked with OCR on 464 frames: no match left). The video is on YouTube (https://youtu.be/vB1LoYsDsKM); the entrant confirmed that it is public.
- The installation link was turned into a QR code (the code was checked to decode to the exact link) and added to the PDF (install page) and the deck (install slide). The cover banner and the demo video link were added to the documents, the PDF and the deck.
- A gallery of 11 screenshots and diagrams with captions was prepared for the Devpost form, taken from the video (names blurred, browser toolbar cropped out) and from the repository.
- The Devpost form was filled and submitted by the entrant (entrant's statement). The texts, the testing instructions, the technology requirement, the Best Agents write-up and the AI tools used were prepared in English.
- The licence was changed to MIT (Phase 8d).

Rules for the judging period (5 Jan to 3 Feb 2027):
- Do not press "Generate new link" and do not deploy a new production version: the link is in the form and in the QR codes.
- Keep the distribution on "Sharing with anyone", the repository public and the video public.

Not changed, by decision:
- The work item key still comes from the panel (see the limits in JUDGES.md). Fixing it needs a production deploy and a new link, which would break the QR codes.

Not verified:
- The status page of the Devpost submission, and whether the organisers read the free-text answers.

