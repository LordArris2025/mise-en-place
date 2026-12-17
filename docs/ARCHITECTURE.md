<p align="center"><img src="../assets/MiseEnplace.jpeg" width="720" alt="Mise en Place banner: a head chef checks an ingredient swap on a tablet, next to Jira, Confluence and a Rovo assistant (illustration)"></p>

# Mise en Place: architecture

State of 14 December 2026. This document describes the code in this repository (last code change: commit 760a948; later commits are documents only) and what was tested on two Atlassian sites. A PDF version with the same diagrams is in [MiseEnPlace_System_Documentation.pdf](MiseEnPlace_System_Documentation.pdf). What was verified, and what was not, is listed phase by phase in [decisions.md](decisions.md).

## 1. Overview

Mise en Place helps a kitchen with several outlets swap an ingredient safely. An outlet member raises a Menu Change request in Jira Service Management or Jira. A **Rovo agent** answers swap questions in Ask Rovo, and a **Jira panel** shows the same check next to the work item. Both compare the current and the proposed ingredient with the real Allergen Matrix page in Confluence and show the source. The head chef approves or rejects in the panel, and every decision is stored with who, when and exactly which swap.

The allergen **verdict comes from tested code**, so the agent cannot invent allergen data. The code is deterministic and unit tested. When data is missing or unreviewed, or the matrix cannot be read, the answer is NEEDS REVIEW and never PASS.

Key facts:

- Forge runtime nodejs24.x on arm64, 256 MB. UI Kit (native render).
- Modules: one `jira:issueContext` panel, one `rovo:agent` with one action, two functions.
- Scopes (4): `read:jira-work`, `read:space:confluence`, `read:page:confluence`, `storage:app`. No write scopes.
- Reads Jira issue fields (as the signed-in user) and the Allergen Matrix page (as the app). Writes only to Forge storage.
- No external network calls and no external or paid AI service (code checked on 13 Dec 2026).
- 36 unit tests, all passing. `forge lint`: no issues.

## 2. System context

![Components and data flow](images/architecture.png)

*Figure 1. Solid arrows are calls inside the Forge app. The dashed arrow is the read-only Confluence call, made with the app's own identity. Jira issue fields are read as the signed-in user.*

| Component | Role |
|---|---|
| Jira Service Management space `KRQ` | Intake portal. Request type Menu Change with Outlet, Dish, Current ingredient, Proposed ingredient and Reason. |
| Jira space `MEP` | Work items of type Menu Change with three short-text fields (Dish, Current ingredient, Proposed ingredient). |
| Confluence space `KITCHEN` | Reference data in fixed-format tables: Allergen Matrix, Recipes, Outlets and three SOP pages. Only the Allergen Matrix is read by the code. |
| UI Kit panel (`src/frontend/index.jsx`) | Shows the proposed change, the allergen check, the decision and the history. Never reads or writes storage directly. |
| Resolver (`src/panel-resolver.js`) | Server-side functions the panel invokes. Reads Jira and Confluence, runs the logic, and is the only code that writes decisions. |
| Logic layer (`src/allergen`, `src/request`, `src/decisions`) | Pure functions with injected fetchers and store. No language model in the verdict, no own network code. |
| Forge storage (KVS) | Decision history per work item. The source of truth for approval status. |
| Rovo agent and action | Agent `allergen-checker` calls action `check-ingredient-swap`, which calls the same logic. |

### Design principles

- **The verdict is code.** Repeatable and testable. The Rovo agent relays and explains the result; it cannot invent allergen data.
- **No hardcoded results.** Every verdict comes from the live Confluence table. Unit tests use a real captured copy of the page as a fixture.
- **Approval comes from storage, never from comments.** The panel does not read comments.
- **Find pages by title and fields by name.** Page ids and custom field ids differ on every site, and reviewers install on their own site.
- **Missing data is never PASS.**
- **Minimum footprint.** Four permissions, no external calls.
- **Server-side truth.** On save, the resolver re-runs the check itself and takes the user from the Forge context instead of trusting the browser.

### Environments and installations

| Environment | Version | Where it is installed (14 Dec 2026) | Notes |
|---|---|---|---|
| development | 6.0.0 | Nowhere. Removed from the developer's site on 13 Dec 2026. | Can be installed again with `forge install -e development`. Its storage is separate from production. |
| production | 2.0.0 | The developer's demo site (has Rovo) and a second, clean test site (free plans, no Rovo). | The distribution link points to production. A new production deploy does not move the link: press Generate new link after one. |

## 3. Runtime flows

### 3.1 Install and distribution

1. A developer runs `forge lint` and `forge deploy -e production`. The Distribution page of the Developer Console is set to Sharing with anyone, with Jira and Confluence ticked.
2. A site admin opens the install link, chooses the site and presses Install. The permission screen lists exactly four permissions (view Jira issue data, view spaces, view pages, app storage).
3. If one product shows "Installation failed", pressing Install again worked in our test (Jira failed once, then succeeded; Confluence installed first time).
4. The admin creates the Confluence space Kitchen and a page titled Allergen Matrix (sample table in [../sample-data/allergen-matrix.md](../sample-data/allergen-matrix.md)). Without it the panel answers NEEDS REVIEW, never PASS.

### 3.2 Opening a work item, checking and deciding

![Sequence](images/sequence.png)

*Figure 2. Steps 5 to 11 run automatically on load when the work item has Menu Change fields; otherwise the chef types the ingredients and presses Check allergens. Purple arrows leave the Forge app to a product REST API; dashed arrows are replies.*

### 3.3 The decision gates

![Decision gates](images/decision-gates.png)

*Figure 3. Gate order in `checkSwap` (`src/allergen/checkSwap.js`). Names are matched exactly after lower-casing and collapsing spaces. There is deliberately no fuzzy matching.*

Every result carries the source page and this disclaimer: "PASS only means no new allergens were found in the matrix. It is not a food-safety guarantee or an official halal status."

### 3.4 The Rovo agent

![Rovo flow](images/rovo-flow.png)

*Figure 4. The verdict always comes from the tested code, not from the agent.* The agent prompt tells it to call the action, report the result as it is, include the disclaimer, say that chef review is required on NEEDS REVIEW, and never call an ingredient halal or safe.

Verified in Ask Rovo on production 2.0.0 (13 Dec 2026, development installation removed): the swap question returned Status FLAGGED, new allergen sesame, a link to the Allergen Matrix and the disclaimer. The NEEDS REVIEW path through Rovo is covered by unit tests only.

## 4. Data model

### 4.1 Confluence: Allergen Matrix (fictional data)

The parser reads the **first table** on the page titled exactly **Allergen Matrix** in the space with key **KITCHEN** (the lookup is not case-sensitive in practice).

| Column | Handling |
|---|---|
| Ingredient | Matched exactly after lower-casing and collapsing white space. |
| Allergens declared | Comma or semicolon list. `none declared` gives an empty, reviewed list. Empty or `not yet reviewed` means unreviewed. A bracket note is carried into the result notes. |
| Halal supplier status | Anything not starting with "Verified" gives NEEDS REVIEW. This is a data check only; the app makes no halal claim. |

### 4.2 Forge storage: decision history

```
key:    decision:{issueKey}                  e.g. decision:MEP-2
value:  { history: [ entry, ... ] }          oldest first, at most 50

entry:  {
  decision:  "APPROVED" | "REJECTED",
  accountId: "<Atlassian account id from the resolver context>",
  at:        "<ISO time>",                    shown as "13 Dec 2026, 15:37 UTC"
  check: { status, message, dish, oldIngredient, newIngredient,
           newAllergens: [..], sources: [{ title, url }] }  | null
}
```

- The current decision is derived: it is always the last history entry.
- Corrupt or missing data means "no decision", never approved.
- The issue key is validated, the decision must be APPROVED or REJECTED, and a user id must be present. Otherwise nothing is written.
- Production and development have separate storage.

### 4.3 Jira: Menu Change fields

The resolver calls `GET /rest/api/3/issue/{key}?expand=names` as the signed-in user. The `names` map links custom field ids to display names; the extractor looks for Outlet, Dish, Current ingredient, Proposed ingredient and Reason, ignoring case. Values may be plain strings, option objects or rich text. The request is usable when both ingredients are found.

## 5. Technical details

### 5.1 Repository layout

```
Mise-en-Place/                          the Forge app
  manifest.yml                          modules, functions, scopes
  src/frontend/index.jsx                UI Kit panel
  src/panel-resolver.js                 resolver: runCheck, getDecision, getRequest, saveDecision
  src/rovo-actions.js                   Confluence adapter (asApp) and Rovo action handler
  src/allergen/matrix.js                parseMatrix, parseAllergens
  src/allergen/loadMatrix.js            find space by key, page by exact title
  src/allergen/checkSwap.js             decision gates and the disclaimer
  src/allergen/swapAction.js            runSwapCheck: never throws, never PASS on failure
  src/request/menuChange.js             read Menu Change fields by display name
  src/decisions/decisions.js            history rules, validation, cap of 50
  src/decisions/format.js               formatTime, describeChange (presentation only)
  test/*.test.mjs  test/fixtures/       36 unit tests (node --test) and real captured data
```

### 5.2 Manifest

| Module | Key | Wiring |
|---|---|---|
| `jira:issueContext` | `mise-en-place-issue-context` | Resource `src/frontend/index.jsx`, resolver function `panel-resolver`, native render. Appears in the right column under Apps, also on JSM request views. |
| `rovo:agent` | `allergen-checker` | Agent "Mise en Place Allergen Checker". Action: `check-ingredient-swap`. |
| `action` | `check-ingredient-swap` | Function `check-swap-function`; inputs dish (optional), oldIngredient and newIngredient (required). |
| `function` | `panel-resolver` | Handler `panel-resolver.handler`. |
| `function` | `check-swap-function` | Handler `rovo-actions.checkIngredientSwap`. |

### 5.3 Permissions

| Scope | Used for |
|---|---|
| `read:jira-work` | Read the work item fields (as the signed-in user). |
| `read:space:confluence` | Find the space KITCHEN by key. |
| `read:page:confluence` | Read the Allergen Matrix page body. |
| `storage:app` | Forge storage for the decision history. |

`write:jira-work` was declared at the start for audit comments, but the code never writes to Jira; it was removed in version 6.0.0. A scope change always creates a new major version (`forge deploy --approve MAJOR_VERSION_RULE`, then `forge install --upgrade` for each product).

### 5.4 Logic contracts

```
parseMatrix(html)            -> [{ ingredient, allergensRaw, supplierStatus }]
loadMatrix(getJson)          -> { rows, sources: [{ title, url }] }  (throws a clear error if missing)
checkSwap(matrix, dish, oldIng, newIng)
                             -> { status: "PASS"|"FLAGGED"|"NEEDS REVIEW", message, newAllergens,
                                  notes, sources, disclaimer, ... }
runSwapCheck(getJson, input) -> same object; on missing input or an unreadable matrix: NEEDS REVIEW
extractMenuChange(issueJson) -> { ok, values, missing }
recordDecision(store, { issueKey, decision, accountId, check, request })
                             -> { ok, current, history } | { ok: false, error }
```

### 5.5 Resolver API (panel to backend)

| Function | Input | Output |
|---|---|---|
| `runCheck` | dish, oldIngredient, newIngredient | check object |
| `getDecision` | issueKey | `{ ok, current, history }` |
| `getRequest` | issueKey | `{ ok, values, missing }` |
| `saveDecision` | issueKey, decision, dish, oldIngredient, newIngredient | `{ ok, current, history }` (re-runs the check, takes the user from the context) |

### 5.6 Panel behaviour

- On open, the panel loads the decision and the request. If the request is usable it fills the form and runs the check at once. Otherwise it says "No Menu Change fields were found on this issue. Enter the ingredients by hand."
- Check allergens is enabled when both ingredients are filled; editing a box clears the shown check.
- Approve and Reject are enabled only when a check is shown. Saving re-runs the check on the server.
- Under Decision the panel shows the current decision, the person and "Decided for: dish: old to new". History lists entries newest first, with times in UTC.

## 6. Security and privacy

| Topic | How it is handled |
|---|---|
| Data stored | Per work item: decision, Atlassian account id, time and a check snapshot. No name or e-mail address. See [../PRIVACY.md](../PRIVACY.md). |
| External calls | None. Everything runs inside Atlassian (Jira REST, Confluence REST, Forge storage, Rovo). |
| Identity | The user for the audit trail comes from the resolver context, not from the browser payload. |
| Tampering | The panel never reads comments. Status is derived only from stored history. The server re-runs the check on save. |
| Safe failure | Unreadable or incomplete data returns NEEDS REVIEW. |
| Access model | Jira fields are read as the user, so Jira permissions apply. The matrix is read as the app (fine for fictional data). |
| Claims | Every result says PASS is not a food-safety guarantee or an official halal status. |

## 7. Testing

36 unit tests, run with `npm test` inside `Mise-en-Place`: allergen parsing and gates (10), decision history (8), formatting (3), matrix loading (4), Menu Change fields (6), swap action (5). The Jira, Confluence and Rovo integration is not unit tested; it was checked on the sites, as listed in [decisions.md](decisions.md).

## 8. Build and deploy

```
npm test                          36 tests must pass
forge lint                        must report no issues
forge deploy -e production        add --approve MAJOR_VERSION_RULE after a scope change
forge install -e production       first install: asks for the site, then the product
```

## 9. Design limits of this version

- Any user who can open the panel can approve or reject; there is no role check yet.
- The work item key is sent by the panel in the request payload, and the resolver does not compare it with the work item in the Forge context. The user id does come from the context. Whether this can be used to reach the history of another work item was not tested.
- The Confluence matrix is read as the app, not as the user.
- Names are matched exactly. A typo gives NEEDS REVIEW, which is safe, rather than a guess.
- The parser reads the first table and fixed column names. The space key KITCHEN and the page title "Allergen Matrix" are constants.
- The Rovo agent is opened from Ask Rovo; it is not triggered automatically from the work item, and it needs a site that has Rovo.
- History keeps the latest 50 entries per work item.
