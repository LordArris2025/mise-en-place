<p align="center"><img src="../assets/MiseEnplace.jpeg" width="720" alt="Mise en Place banner: a head chef checks an ingredient swap on a tablet, next to Jira, Confluence and a Rovo assistant (illustration)"></p>

# Judge guide: Mise en Place

Time needed: about 10 minutes. All data is fictional. A PASS result is not a food-safety guarantee and not an official halal status.

Want a quick look first? Watch the [demo video](https://youtu.be/vB1LoYsDsKM).

## What you need

- An Atlassian Cloud site with **Jira and Confluence** and admin rights to install an app. The free plans are enough for the panel. The installation link is in the Devpost submission.
- Optional, for the Rovo agent: a site where Rovo is available (Ask Rovo visible). On the free test site we used, Ask Rovo was not shown, so the agent could not be tried there. The panel does not need Rovo.

## 1. Install

1. Open the installation link and choose your site. Keep **Jira** and **Confluence** ticked, then press **Install**.
2. If one product shows "Installation failed", press **Install** again. In our clean-site test Jira failed once and succeeded on the second try; Confluence installed the first time.
3. The permission screen lists four permissions: view Jira issue data, view spaces, view pages, and app storage. The app has no write permissions.

## 2. Add the sample data (2 minutes)

The app reads an Allergen Matrix page in Confluence. Without it the panel answers NEEDS REVIEW, never PASS.

1. In Confluence create a space named **Kitchen**. The app finds the space by its key, and the key is not case-sensitive in our test (a space named "Kitchen" was found).
2. In that space create a page titled exactly **Allergen Matrix**.
3. Open the sample table on GitHub: `sample-data/allergen-matrix.md` in this repository. Select the whole table (from "Ingredient" to "Unknown"), copy it, and paste it into the page. Keep the three column headers as they are. Publish the page.

The paste step was tested on a clean site and produced a real table with 3 columns and 10 rows.

## 3. Try the panel

1. Open any Jira work item. In the right column, scroll to **Apps** and find **Mise en Place**.
2. Enter: Dish `Chicken Satay`, Current ingredient `Peanut satay sauce`, Proposed ingredient `Sesame glaze`. Press **Check allergens**.
3. Expected: **FLAGGED**, "Introduces: sesame", and a link "Source: Allergen Matrix".
4. Change the proposed ingredient to `Tamarind paste` and check again. Expected: **PASS** ("No new allergens found in matrix").
5. An ingredient that is not in the matrix should give **NEEDS REVIEW**. This is covered by unit tests; it was not tried by hand on the clean site.

## 4. Approve or reject

After a check, press **Approve** or **Reject**. Each decision is stored with the person, the time, the dish and ingredient pair, and a snapshot of the check. **History** keeps every entry, newest first. Reload the page: the decision is still there. A comment never changes the status.

## 5. Optional: fill the form from the request

If a work item has the fields **Dish**, **Current ingredient** and **Proposed ingredient** (short text, names exactly as written), the panel fills the form and runs the check on load. On a site without these fields the panel says "No Menu Change fields were found on this issue. Enter the ingredients by hand." This filling was verified on the developer's own site, not on a clean site.

## 6. Optional: the Rovo agent

Open Ask Rovo, choose **Mise en Place Allergen Checker** and ask: "Can we swap peanut satay sauce for sesame glaze in Chicken Satay?" The agent calls the same code as the panel and relays the result, the allergens, the source and the disclaimer. Status: verified on 13 Dec 2026 on the developer's Rovo-enabled site with the production version (2.0.0) installed and the development installation removed: the agent answered FLAGGED, new allergen sesame, a link to the Allergen Matrix and the disclaimer. Not tried on a clean site, because the free test site has no Rovo.

## Safety and privacy

- The Rovo agent answers swap questions and relays the verdict. The verdict itself is tested code (the same as in the panel), so the agent cannot invent allergen data.
- No calls to services outside Atlassian. No paid or third-party AI.
- Privacy policy: see `PRIVACY.md`.

## Known limits

- Any user who can open the panel can approve or reject. There is no role check.
- The panel sends the work item key to the server, and the server does not compare it with the work item the panel is open on. Whether this can be used to reach another work item's history was not tested.
- The agent is opened from Ask Rovo. It is not triggered automatically from the work item.
- The Allergen Matrix page must be in the space Kitchen with the title Allergen Matrix.
