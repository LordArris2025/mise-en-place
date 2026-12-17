<p align="center"><img src="../assets/MiseEnplace.jpeg" width="720" alt="Mise en Place banner: a head chef checks an ingredient swap on a tablet, next to Jira, Confluence and a Rovo assistant (illustration)"></p>

# Mise en Place: interfaces

The app has **no web endpoints, no web triggers and no webhooks**. It has three kinds of interface: the resolver functions the panel calls, one Rovo action, and the Atlassian REST calls and storage keys the app uses. This page lists all of them.

## 1. Resolver functions (panel to backend)

Called from `src/frontend/index.jsx` with `invoke(name, payload)` from `@forge/bridge`. Defined in `src/panel-resolver.js`.

| Function | Payload | Returns |
|---|---|---|
| `runCheck` | `{ dish?, oldIngredient, newIngredient }` | A check object (section 3). Reads Confluence as the app. |
| `getDecision` | `{ issueKey }` | `{ ok, issueKey, current, history }`, where `current` is the last history entry or `null`. An invalid key gives `{ ok: false }`. |
| `getRequest` | `{ issueKey }` | `{ ok, values: { outlet?, dish?, oldIngredient?, newIngredient?, reason? }, missing: [...] }`. `ok` is true when both ingredients were found. On a bad key or an HTTP error: `{ ok: false, values: {}, missing: [], error }`. |
| `saveDecision` | `{ issueKey, decision, dish, oldIngredient, newIngredient }` | `{ ok, issueKey, current, history }` or `{ ok: false, error }`. |

Rules for `saveDecision`:

- `decision` must be `APPROVED` or `REJECTED`, and `issueKey` must match `^[A-Z][A-Z0-9_]+-\d+$`. Otherwise nothing is written.
- The user is `context.accountId` from Forge. A user id sent by the browser is ignored.
- The check is run again on the server and its snapshot is stored; the check the browser shows is not trusted.

## 2. Rovo action

| | |
|---|---|
| Agent | `allergen-checker` ("Mise en Place Allergen Checker"), with one conversation starter |
| Action | `check-ingredient-swap` (function `check-swap-function`, verb GET) |
| Inputs | `dish` (string, optional), `oldIngredient` (string, required), `newIngredient` (string, required) |
| Output | A check object (section 3). The handler always returns an object, never a string. |

The agent prompt tells it to call the action, report the result as it is, ask for a missing ingredient, say that chef review is required on NEEDS REVIEW, include the disclaimer, and never call an ingredient halal or safe.

## 3. Check object

```
{
  status:        "PASS" | "FLAGGED" | "NEEDS REVIEW",
  message:       "Introduces: sesame",
  dish:          "Chicken Satay",
  oldIngredient: "Peanut satay sauce",
  newIngredient: "Sesame glaze",
  newAllergens:  ["sesame"],
  notes:         [],                        // for example a bracket note from the matrix
  sources:       [{ title, url }],          // the Allergen Matrix page
  disclaimer:    "PASS only means no new allergens were found in the matrix. It is not a food-safety guarantee or an official halal status."
}
```

If an ingredient is missing from the input, or the matrix cannot be read, the object has `status: "NEEDS REVIEW"` and a message that says so. The function never throws and never returns PASS on failure.

## 4. Calls the app makes

| Call | As | Scope | Used for |
|---|---|---|---|
| `GET /rest/api/3/issue/{key}?expand=names` (Jira) | the signed-in user | `read:jira-work` | Read the Menu Change fields |
| `GET /wiki/api/v2/spaces?keys=KITCHEN` (Confluence) | the app | `read:space:confluence` | Find the space |
| `GET /wiki/api/v2/pages?space-id={id}&title=Allergen%20Matrix&body-format=storage` (Confluence) | the app | `read:page:confluence` | Read the matrix page |
| Forge storage `get` and `set` on `decision:{issueKey}` | the app | `storage:app` | Decision history |

There are no other outgoing calls. The manifest declares no external egress.

## 5. Storage

One key per work item: `decision:{issueKey}`, with `{ history: [ ... ] }`, oldest first, at most 50 entries. The entry format is in [ARCHITECTURE.md](ARCHITECTURE.md), section 4.2. Production and development use separate storage.
