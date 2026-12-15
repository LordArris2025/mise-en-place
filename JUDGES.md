# Mise en Place: one page for reviewers

| Item | Detail |
|---|---|
| Source code | This repository (public, AGPL-3.0). The Forge app is in `Mise-en-Place/`. |
| Contest | Atlassian Codegeist 2026. Category: Apps for Specialized Industries. Bonus entered: Best Agents (Rovo). |
| Platform | Atlassian Forge: Jira, Jira Service Management, Confluence and Rovo. |
| Install link and steps | The link is in the submission text. The steps are in [docs/judge-guide.md](docs/judge-guide.md) (about 10 minutes). |
| Documents | [docs/README.md](docs/README.md) is the index. |

All data is fictional. A PASS result is not a food-safety guarantee and not an official halal status.

## Try it in two minutes

**With Rovo** (a site where Ask Rovo is visible): open Ask Rovo, choose **Mise en Place Allergen Checker** and ask "Can we swap peanut satay sauce for sesame glaze in Chicken Satay?" Expected: status FLAGGED, new allergen sesame, a link to the Allergen Matrix page, and the disclaimer.

**Without Rovo** (any Jira and Confluence site): install the app, create the Confluence space **Kitchen** with a page titled **Allergen Matrix** (copy the table from [sample-data/allergen-matrix.md](sample-data/allergen-matrix.md)), open any work item, and find **Mise en Place** under Apps. Enter Dish `Chicken Satay`, Current `Peanut satay sauce`, Proposed `Sesame glaze`, press **Check allergens**: FLAGGED. Change the proposed ingredient to `Tamarind paste`: PASS. Press **Approve** or **Reject** and reload: the decision is still there, with History.

## How it uses Rovo, and where AI is involved

- The Rovo agent (`rovo:agent`) answers swap questions and replies with the result and its source. It runs on the Rovo platform; the app calls no other AI service.
- The allergen **verdict comes from tested code** (the same code as in the panel), so the agent cannot invent allergen data. If the data is missing or unreviewed, the answer is NEEDS REVIEW.
- The code, documents and images of this project were made with the help of an AI assistant (Claude, by Anthropic). The owner set the requirements and tested the app on real Atlassian sites.

## Rules as tracked in COMPLIANCE.md, and where the evidence is

| Rule | Where to look |
|---|---|
| A Forge app with a manifest and modules | `Mise-en-Place/manifest.yml` (`jira:issueContext`, `rovo:agent`, one action, two functions) |
| Integrates Atlassian products | Jira and Jira Service Management panel; reads a Confluence page; Rovo agent. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| New work | Git history, from commit `c57ae0b` |
| No third-party API or paid LLM | Code checked on 13 Dec 2026: no HTTP client, no external URL, no egress in the manifest. [docs/API.md](docs/API.md) lists every call the app makes |
| Installable by a reviewer | The distribution link was installed on a second account with a clean site and free plans. [docs/decisions.md](docs/decisions.md), Phase 8 |
| Setup instructions | [docs/judge-guide.md](docs/judge-guide.md), [docs/USER_GUIDE.md](docs/USER_GUIDE.md), [sample-data/](sample-data/) |
| English materials | All documents and the app text are in English |
| No halal certification claimed | The disclaimer is in every result; see [PRIVACY.md](PRIVACY.md) and the agent prompt in `manifest.yml` |

## Where to look, by topic

| Topic | Read |
|---|---|
| Technical implementation | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/API.md](docs/API.md), `Mise-en-Place/src/` |
| Use of Forge | `manifest.yml`; four scopes; Forge storage (KVS); UI Kit panel |
| The Rovo agent | `manifest.yml` (prompt and action), `src/rovo-actions.js` |
| Usability | [docs/USER_GUIDE.md](docs/USER_GUIDE.md) |
| Safety and privacy | [PRIVACY.md](PRIVACY.md), the gates in `src/allergen/checkSwap.js` |
| Evidence and honesty | [docs/decisions.md](docs/decisions.md), [COMPLIANCE.md](COMPLIANCE.md) |
| Licences | [LICENSE](LICENSE), [THIRD_PARTY.md](THIRD_PARTY.md) |

## Numbers we measured

| What | Value | How |
|---|---|---|
| Unit tests | 36, all passing | `npm test` in `Mise-en-Place` |
| Permissions | 4 (three read-only, plus app storage) | `manifest.yml`; the install screen showed exactly four |
| External network calls | 0 | Code check, 13 Dec 2026 |
| Sample matrix | 10 ingredients | [sample-data/allergen-matrix.md](sample-data/allergen-matrix.md) |
| Sites tested | 2 (the developer's demo site with Rovo, and a clean site with free plans) | [docs/decisions.md](docs/decisions.md), Phase 8 |
| Rovo agent on production 2.0.0 | FLAGGED for sesame, with the source and the disclaimer | Seen on 13 Dec 2026 |

Speed was not benchmarked, so no timing figures are claimed.

## Honest limits

- No role check: any user who can open the panel can approve or reject.
- The matrix is read as the app, not as the user (fine for fictional data).
- Names are matched exactly; a typo gives NEEDS REVIEW rather than a guess.
- The space key `KITCHEN` and the page title `Allergen Matrix` are fixed.
- The Rovo agent is opened from Ask Rovo and needs a site that has Rovo.
- What was not tried by hand is listed in [docs/decisions.md](docs/decisions.md).
