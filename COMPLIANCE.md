<p align="center"><img src="assets/MiseEnplace.jpeg" width="720" alt="Mise en Place banner: a head chef checks an ingredient swap on a tablet, next to Jira, Confluence and a Rovo assistant (illustration)"></p>

# Compliance: contest rule to evidence

Project: Mise en Place. Contest: Codegeist 2026. Category: Apps for Specialized Industries. Bonus target: Best Agents.
Status words: VERIFIED = checked in code or on a site; PENDING = not done yet. Nothing is claimed that is not verified. Last updated: 13 Dec 2026.

| Rule (Official Rules) | Status | Evidence / next step |
|---|---|---|
| Forge app with a manifest and at least one module | VERIFIED | Mise-en-Place/manifest.yml (jira:issueContext, rovo:agent, one action). Production 2.0.0 deployed 10 Dec 2026 from commit 760a948; later commits are documents only. Scopes: read:jira-work, read:space:confluence, read:page:confluence, storage:app (no write scopes). 36 unit tests pass; forge lint clean |
| Integrates at least one Atlassian product | VERIFIED | Jira panel on a Jira work item (MEP-2) and a JSM request (KRQ-1); it reads the Allergen Matrix page in Confluence and shows the source link. On 13 Dec 2026 the production version was installed on Jira and Confluence of the developer's site: the panel returned FLAGGED with the source link, a Reject was saved and survived a reload, and the Rovo agent answered FLAGGED (sesame) with the source link and the disclaimer |
| New, or rebuilt on Forge after 27 Oct 2026 | VERIFIED | Git history from commit c57ae0b |
| No third-party APIs or paid LLM | VERIFIED | Code re-checked on 13 Dec 2026: no fetch or other HTTP client, no external URL in src/, no egress or external permission in manifest.yml. The only requests go to Jira and Confluence through the Forge API. Dependencies are @forge/api, @forge/bridge, @forge/kvs, @forge/react and react. Re-check once more before submitting if the code changes |
| Installation link for judges | VERIFIED | Distribution (Developer Console) is "Sharing with anyone", Jira and Confluence. On 12 Dec 2026 the link was tested on a second account with a clean site: Jira failed once and succeeded on retry, Confluence worked, and the permission screen showed exactly 4 permissions. A new production deploy does not move the link, so "Generate new link" must be pressed after any new production deploy |
| Judge setup instructions | VERIFIED | docs/judge-guide.md and sample-data/. The install, sample-data and panel steps were followed on the clean site (FLAGGED with the source link; NEEDS REVIEW when the matrix is missing). Not tried by hand there: PASS with Tamarind paste, an ingredient that is not in the matrix, the Menu Change fields, and the Rovo agent (no Rovo on that site). The guide says so |
| Demo video | VERIFIED | Uploaded to YouTube on 17 Dec 2026: https://youtu.be/vB1LoYsDsKM. The entrant confirmed that it is public and plays when signed out. The file prepared for upload is 2:42 long and has no background music. The rules say the video must be under 5 minutes and public, and must not include third-party trademarks or copyrighted music. Not done yet: adding the link to the Devpost form. The screen recordings show the Jira, Confluence and Rovo interfaces and the Chrome toolbar |
| Text description and how it meets the technology requirement | PENDING | Devpost form |
| All materials in English | VERIFIED so far | UI text, code comments and docs. Re-check the video and the Devpost text |
| Original work, solely owned by the entrant | PENDING | The entrant confirms this on the Devpost form |
| Category and bonus selection | PENDING | Apps for Specialized Industries; bonus Best Agents (the app has a `rovo:agent` module). The form asks for a write-up for the bonus: drafted in the submission text |
| Deadline | PENDING | 22 Dec 2026, 12:00 pm Pacific Time = 23 Dec, 04:00 Malaysia time. No changes are allowed after it |
| No halal certification or food-safety guarantee claimed | VERIFIED so far | Sample data and SOP notes say so. The panel and the Rovo answer both show the disclaimer ("not a food-safety guarantee or an official halal status"); the agent says the head chef makes the final decision (seen 13 Dec 2026 on production). Re-check the video and the Devpost text before submission |
| Repository and license | VERIFIED | GitHub repository LordArris2025/mise-en-place is public; history was scanned for tokens and personal e-mail addresses and none was found. The first commit (c57ae0b) carries an author address that the Mac generated from its user and host name; it is not a real mailbox, and the history was not rewritten. License: AGPL-3.0 (LICENSE file, package.json "AGPL-3.0-only"). Privacy policy: PRIVACY.md |
| App avatar and description | VERIFIED | Set in the Developer Console on 14 Dec 2026; the Settings page and the app menu show them after a reload. Not checked: whether the install screen shows them |
| Project material (logo, thumbnail, system documentation, overview deck) | VERIFIED | assets/ and docs/ in the repository. They do not name the contest; the footer says "Built on Atlassian Forge" |
| Rovo and AI described accurately | VERIFIED so far | The agent is led with; the verdict is tested code; no external or paid AI is called (code checked 13 Dec 2026). Re-check the video script and the Devpost text |
| Eligibility (official rules, section 3) | PENDING | Age of majority where the entrant lives. The excluded countries listed in the rules do not name Malaysia, and the rules add any country designated by the US Treasury's OFAC. The entrant reads section 3 and confirms |
| Devpost registration and submission | PENDING | Check the Join Hackathon status |

Open point: Distribution says the app does not store personal data, but the app stores the Atlassian account ID of the person who decides. Whether Atlassian accepts this answer was not confirmed from official documentation. PRIVACY.md states exactly what is stored.
