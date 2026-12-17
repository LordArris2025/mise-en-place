<p align="center"><img src="assets/MiseEnplace.jpeg" width="720" alt="Mise en Place banner: a head chef checks an ingredient swap on a tablet, next to Jira, Confluence and a Rovo assistant (illustration)"></p>

# Mise en Place Privacy Policy

Last updated: 10 December 2026.

Mise en Place is an Atlassian Forge app built for Codegeist 2026. It helps a kitchen team check a proposed ingredient swap against an allergen matrix and record who approved or rejected it.

## What the app stores

When a person presses Approve or Reject in the panel, the app saves one entry in Forge hosted storage for that work item:

- the decision (APPROVED or REJECTED);
- the Atlassian account ID of the person who decided (no name, no email address);
- the time of the decision;
- a snapshot of the allergen check that was run: the result (PASS, FLAGGED or needs review), the dish, the current and proposed ingredient, any new allergens found, and the title and link of the Confluence page used as the source.

The panel shows the latest 50 entries per work item. Display names and avatars are shown live by Atlassian from the account ID. The app does not copy them.

## What the app reads

- Jira: the fields of the work item that is open (dish, current ingredient, proposed ingredient, and the optional outlet and reason). It never writes to Jira.
- Confluence: the Allergen Matrix page and its space. It never writes to Confluence.

The app asks for four permissions only: read:jira-work, read:space:confluence, read:page:confluence and storage:app.

## What the app does not do

- It makes no requests to any service outside Atlassian. There is no server, database, analytics or tracking operated by the developer.
- It does not call a paid or third-party AI service. The Rovo agent is run by Atlassian's Rovo platform.
- It does not store names, email addresses, phone numbers or any data other than the items listed above.
- It does not read comments. A decision is never inferred from a comment.

## Where the data lives, and for how long

All data stays in Atlassian's Forge hosted storage for the installation. Entries are kept until the app is uninstalled. What happens to the storage after an uninstall follows Atlassian's Forge platform rules.

## Important notice about results

A PASS result only means that no new allergen was found in the matrix. It is not a food-safety guarantee and not an official halal status. The sample data in this project is fictional.

## Contact

Questions or requests about data: open an issue at https://github.com/LordArris2025/mise-en-place/issues
