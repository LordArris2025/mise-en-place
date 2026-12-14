<p align="center"><img src="assets/logo.png" width="120" alt="Mise en Place logo"></p>

# Mise en Place

An Atlassian Forge app for kitchens, with a Rovo agent and a Jira panel. When an outlet asks to swap an ingredient, the panel in Jira (or the agent in Ask Rovo) checks the swap against an Allergen Matrix page in Confluence, and the head chef approves or rejects it. Every decision is kept with who, when and what was checked.

Built for Atlassian Codegeist 2026. Category: Apps for Specialized Industries. Bonus entered: Best Agents (Rovo).

All data is fictional. Results are not a food-safety guarantee and not an official halal status.

## How it works

- **Rovo agent** (rovo:agent and one action): answers swap questions in Ask Rovo and replies with the result and its source. It calls the same code as the panel, so it cannot invent allergen data.
- **The verdict is tested code.** A small function compares the proposed ingredient with the matrix. It returns FLAGGED, PASS or NEEDS REVIEW. If the matrix cannot be read, the answer is NEEDS REVIEW, never PASS.
- **Jira panel** (jira:issueContext): fills the form from the work item, runs the check, and stores Approve and Reject decisions in Forge storage with a History.
- **Confluence:** the Allergen Matrix page is the single source of truth, and the result links back to it.

## Permissions

`read:jira-work`, `read:space:confluence`, `read:page:confluence`, `storage:app`. No write permissions, no external network calls, no external or paid AI service.

## Try it

See `docs/judge-guide.md` (about 10 minutes) and the sample files in `sample-data/`.

## Develop

```
cd Mise-en-Place
npm install
npm test
forge lint
```

The logic is in `Mise-en-Place/src/allergen/` and `src/decisions/`; the panel is `src/frontend/index.jsx`.

## Documents

- `docs/MiseEnPlace_System_Documentation.pdf`: architecture, system flows and technical details
- `docs/MiseEnPlace_Overview.pptx`: overview deck
- `docs/decisions.md`: design decisions and verified findings
- `COMPLIANCE.md`: contest rules mapped to evidence
- `PRIVACY.md`: what is stored
- `LICENSE`: GNU Affero General Public License v3.0
- `assets/`: logo and project thumbnail
