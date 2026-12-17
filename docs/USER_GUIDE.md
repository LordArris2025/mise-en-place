<p align="center"><img src="../assets/MiseEnplace.jpeg" width="720" alt="Mise en Place banner: a head chef checks an ingredient swap on a tablet, next to Jira, Confluence and a Rovo assistant (illustration)"></p>

# Mise en Place: user guide

For the head chef, outlet staff and the person who sets the app up. All examples use the fictional sample data in [../sample-data/](../sample-data/). A PASS result is not a food-safety guarantee and not an official halal status. The head chef makes the final decision.

## 1. What you can do

- Check whether swapping one ingredient for another adds an allergen.
- Approve or reject the swap, and keep a history of who decided what, and when.
- Ask the same question in Ask Rovo (on a site that has Rovo).

## 2. Set up (about 5 minutes)

1. **Install** the app on Jira and Confluence from the installation link. The steps are in the [judge guide](judge-guide.md), section 1.
2. **Create the reference data.** In Confluence, create a space named **Kitchen** and a page titled exactly **Allergen Matrix**. Paste the table from [../sample-data/allergen-matrix.md](../sample-data/allergen-matrix.md) and publish. The table must have these three column headers: **Ingredient**, **Allergens declared**, **Halal supplier status**.
3. **Optional, for Jira work items:** add three short-text fields named **Dish**, **Current ingredient** and **Proposed ingredient** (an optional **Outlet** and **Reason** are shown if they exist). With these fields the panel fills itself from the request. Without them you type the ingredients by hand.

### How to write the matrix

| Column | What to write |
|---|---|
| Ingredient | The name, once per row. Names are matched exactly (capital letters and extra spaces do not matter). |
| Allergens declared | A list separated by commas, for example `gluten, egg`. Write `none declared` if the ingredient has no allergen. Leave it empty or write `not yet reviewed` if nobody has checked it. A note in brackets, for example `none declared (check local rule)`, is shown with the result. |
| Halal supplier status | Start with `Verified` once the supplier is verified. Anything else (for example `Unknown`) makes the result NEEDS REVIEW. |

## 3. The panel

Open a Jira work item (or a service request). In the right column, under **Apps**, find **Mise en Place**.

| Part | What it shows |
|---|---|
| Proposed change | The Dish, Current ingredient and Proposed ingredient boxes. They are filled from the request when the fields exist. |
| Check allergens | The button that compares the two ingredients with the Allergen Matrix. |
| Allergen check | The result: a coloured label (PASS, FLAGGED or NEEDS REVIEW), a message, any notes, the source page link and the disclaimer. |
| Decision | The current decision (APPROVED, REJECTED or NO DECISION YET), who made it, and "Decided for: dish: old to new". |
| History | Every decision, newest first, with the person, the time (UTC) and the swap. The latest 50 are kept per work item. |

### Check a swap

1. Fill the three boxes (or let the panel fill them), then press **Check allergens**.
2. Read the result. Changing a box clears the result, so check again after editing.
3. Press **Approve** or **Reject**. The buttons work only after a check is shown. The check is run again on the server when you press them.

A decision is stored in Forge storage. Reloading the page does not change it, and a comment cannot change it.

## 4. Reading the result

| Result | Meaning | Example (sample data) |
|---|---|---|
| **PASS** | The proposed ingredient adds no allergen that the current one does not already have. | Peanut satay sauce to Tamarind paste |
| **FLAGGED** | The proposed ingredient adds an allergen. The message names it. | Peanut satay sauce to Sesame glaze: "Introduces: sesame" |
| **NEEDS REVIEW** | The data is not enough to decide: an ingredient is not in the matrix, the supplier status is not Verified, the allergens are not reviewed, or the matrix could not be read. A chef must decide. | An ingredient that is not in the matrix; New supplier chilli paste |

PASS and FLAGGED were seen on the developer's site. NEEDS REVIEW for an ingredient that is not in the matrix was seen there too (Mango chutney, on production, 15 Dec 2026). An unverified supplier is covered by unit tests, and the case with no matrix at all was seen on a clean site.

## 5. The Rovo agent

On a site where Ask Rovo is visible:

1. Open **Ask Rovo** and choose **Mise en Place Allergen Checker**.
2. Ask, for example: `Can we swap peanut satay sauce for sesame glaze in Chicken Satay?`
3. The agent replies with the status, new allergens, any notes, the source link and the disclaimer. If you leave out an ingredient, it asks for it.

The agent does not decide anything itself. It calls the same code as the panel and relays the result. It never calls an ingredient halal or safe. It does not record Approve or Reject; the decision is made in the panel.

## 6. Troubleshooting

| What you see | Why, and what to do |
|---|---|
| The panel is not in the right column | Look under **Apps** in the right column. Check that the app is installed on **Jira**. |
| NEEDS REVIEW: `Confluence space "KITCHEN" not found` | Create a Confluence space named **Kitchen**. The app finds it by its key KITCHEN; the key is not case-sensitive in our test. |
| NEEDS REVIEW: `Page "Allergen Matrix" not found in space "KITCHEN"` | The page title must be exactly **Allergen Matrix**, and the page must be published in that space. |
| NEEDS REVIEW: the matrix could not be read | Check that the table has the three column headers and that the app is installed on **Confluence** too. |
| "No Menu Change fields were found on this issue" | The work item has no fields with the names above. Type the ingredients by hand, or add the fields. |
| Approve and Reject are greyed out | Press **Check allergens** first. |
| Mise en Place is not in the Rovo agent list | Your site may not have Rovo (the free test site had none). Install the app on Confluence too; on our Rovo site the agent was listed with "(Confluence)" after its name. The panel does not need Rovo. |
| "Installation failed" on one product | Press Install again. In our test the second try worked. |
| History is empty after a new install | Each installation (and each environment) has its own storage. |
