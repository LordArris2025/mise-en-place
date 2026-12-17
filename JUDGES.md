<p align="center"><img src="assets/MiseEnplace.jpeg" width="720" alt="Mise en Place banner: a head chef checks an ingredient swap on a tablet, next to Jira, Confluence and a Rovo assistant (illustration)"></p>

# Mise en Place: one page for reviewers

| Item | Detail |
|---|---|
| Source code | This repository (public, MIT licence). The Forge app is in `Mise-en-Place/`. Atlassian terms: see [THIRD_PARTY.md](THIRD_PARTY.md). |
| Contest | Atlassian Codegeist 2026. Category: Apps for Specialized Industries. Bonus entered: Best Agents (Rovo). |
| Platform | Atlassian Forge: Jira, Jira Service Management, Confluence and Rovo. |
| Demo video | [YouTube](https://youtu.be/vB1LoYsDsKM) |
| Install link and steps | The link is in the submission text. The steps are in [docs/judge-guide.md](docs/judge-guide.md) (about 10 minutes). |
| Documents | [docs/README.md](docs/README.md) is the index. |

All data is fictional. A PASS result is not a food-safety guarantee and not an official halal status.

## Try it in two minutes

**With Rovo** (a site where Ask Rovo is visible): open Ask Rovo, choose **Mise en Place Allergen Checker** and ask "Can we swap peanut satay sauce for sesame glaze in Chicken Satay?" Expected: status FLAGGED, new allergen sesame, a link to the Allergen Matrix page, and the disclaimer.

**Without Rovo** (any Jira and Confluence site): install the app, create the Confluence space **Kitchen** with a page titled **Allergen Matrix** (copy the table from [sample-data/allergen-matrix.md](sample-data/allergen-matrix.md)), open any work item, and find **Mise en Place** under Apps. Enter Dish `Chicken Satay`, Current `Peanut satay sauce`, Proposed `Sesame glaze`, press **Check allergens**: FLAGGED. Change the proposed ingredient to `Tamarind paste`: PASS. Press **Approve** or **Reject** and reload: the decision is still there, with History.

## How it uses Rovo

- The Rovo agent (`rovo:agent`) answers swap questions and replies with the result and its source. It runs on the Rovo platform; the app calls no other AI service.
- The allergen **verdict comes from tested code** (the same code as in the panel), so the agent cannot invent allergen data. If the data is missing or unreviewed, the answer is NEEDS REVIEW.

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

## The judging criteria, and where to look

| Criterion (official rules) | Where to look |
|---|---|
| Technological Implementation: a genuine, working, non-trivial implementation | The matrix is read live from Confluence by page title and parsed by code; there is no hardcoded demo path (the tests use a captured copy of the real page). Decisions are stored in Forge storage and re-checked on the server. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/API.md](docs/API.md), `Mise-en-Place/src/` |
| Design: a complete, coherent product experience | One panel with the proposed change, the check, the decision and the history; the same check in Ask Rovo; clear PASS, FLAGGED and NEEDS REVIEW results. [docs/USER_GUIDE.md](docs/USER_GUIDE.md) |
| Potential Impact: a credible, specific problem for a real audience | Kitchens with several outlets that swap ingredients and need a recorded allergen check and approval. [README.md](README.md), "The problem". The demo data is fictional; no usage figures are claimed. |
| Innovation/Idea | An agent that cannot invent the verdict (it comes from tested code), NEEDS REVIEW instead of a guess, and decisions kept with a snapshot of exactly what was checked. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), section 1 |
| Presentation | The [demo video](https://youtu.be/vB1LoYsDsKM), [docs/MiseEnPlace_Overview.pptx](docs/MiseEnPlace_Overview.pptx) and the documents here |

Also: [docs/decisions.md](docs/decisions.md) and [COMPLIANCE.md](COMPLIANCE.md) (evidence, including what was not tried), [PRIVACY.md](PRIVACY.md), and the licences in [LICENSE](LICENSE) and [THIRD_PARTY.md](THIRD_PARTY.md).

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
- The panel sends the work item key to the server, and the server does not compare it with the work item the panel is open on. The user id is taken from the Forge context. Whether this can be used to reach the history of another work item was not tested.
- The matrix is read as the app, not as the user (fine for fictional data).
- Names are matched exactly; a typo gives NEEDS REVIEW rather than a guess.
- The space key `KITCHEN` and the page title `Allergen Matrix` are fixed.
- The Rovo agent is opened from Ask Rovo and needs a site that has Rovo.
- What was not tried by hand is listed in [docs/decisions.md](docs/decisions.md).
