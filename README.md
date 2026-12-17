<p align="center"><img src="assets/MiseEnplace.jpeg" width="720" alt="Mise en Place banner: a head chef checks an ingredient swap on a tablet, next to Jira, Confluence and a Rovo assistant (illustration)"></p>

<p align="center"><img src="assets/logo.png" width="120" alt="Mise en Place logo"></p>

# Mise en Place

An Atlassian Forge app for kitchens, with a Rovo agent and a Jira panel. When an outlet asks to swap an ingredient, the panel in Jira (or the agent in Ask Rovo) checks the swap against an Allergen Matrix page in Confluence, and the head chef approves or rejects it. Every decision is kept with who, when and what was checked.

Built for Atlassian Codegeist 2026. Category: Apps for Specialized Industries. Bonus entered: Best Agents (Rovo).

All data is fictional. Results are not a food-safety guarantee and not an official halal status.

## The problem

A kitchen with several outlets changes ingredients often: a supplier runs out, a dish is localised, a sauce is replaced. The allergen facts live in one reference page, and the person who approves the change has to check them by hand, often from a chat message or a form. Mise en Place puts the check next to the request and records who approved what.

## How it works

- **Rovo agent** (rovo:agent and one action): answers swap questions in Ask Rovo and replies with the result and its source. It calls the same code as the panel, so it cannot invent allergen data.
- **The verdict is tested code.** A small function compares the proposed ingredient with the matrix. It returns FLAGGED, PASS or NEEDS REVIEW. If the matrix cannot be read, the answer is NEEDS REVIEW, never PASS.
- **Jira panel** (jira:issueContext): fills the form from the work item, runs the check, and stores Approve and Reject decisions in Forge storage with a History.
- **Confluence:** the Allergen Matrix page is the single source of truth, and the result links back to it.

![Components and data flow](docs/images/architecture.png)

## Where to look

| If you want to | Read |
|---|---|
| Watch the demo video | [YouTube](https://youtu.be/vB1LoYsDsKM) |
| Get everything on one page | [JUDGES.md](JUDGES.md) |
| Install and try it (about 10 minutes) | [docs/judge-guide.md](docs/judge-guide.md) and the files in [sample-data/](sample-data/) |
| Use the panel and the agent | [docs/USER_GUIDE.md](docs/USER_GUIDE.md) |
| Understand the design, flows and data | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) (PDF: [docs/MiseEnPlace_System_Documentation.pdf](docs/MiseEnPlace_System_Documentation.pdf)) |
| See every interface and outgoing call | [docs/API.md](docs/API.md) |
| See what was verified and what was not | [docs/decisions.md](docs/decisions.md) and [COMPLIANCE.md](COMPLIANCE.md) |
| Check what is stored | [PRIVACY.md](PRIVACY.md) |
| Check the licences | [THIRD_PARTY.md](THIRD_PARTY.md) and [LICENSE](LICENSE) |

## Permissions

`read:jira-work`, `read:space:confluence`, `read:page:confluence`, `storage:app`. No write permissions, no external network calls, no external or paid AI service.

## Testing

The app was tested on two real Atlassian sites: a demo site with Rovo and a clean site with free plans. The results, including what was not tried by hand, are in [docs/decisions.md](docs/decisions.md).

## Develop

```
cd Mise-en-Place
npm install
npm test
forge lint
```

The logic is in `Mise-en-Place/src/allergen/` and `src/decisions/`; the panel is `src/frontend/index.jsx`.

## Documents

- `JUDGES.md`: one page for reviewers
- `docs/README.md`: index of the documents
- `docs/USER_GUIDE.md`: how to use the panel and the agent
- `docs/API.md`: resolver functions, Rovo action, outgoing calls, storage
- `docs/ARCHITECTURE.md`: architecture, system flows and technical details
- `docs/MiseEnPlace_System_Documentation.pdf`: the same as a PDF
- `docs/MiseEnPlace_Overview.pptx`: overview deck
- `docs/decisions.md`: design decisions and verified findings
- `COMPLIANCE.md`: contest rules mapped to evidence
- `PRIVACY.md`: what is stored
- `THIRD_PARTY.md`: libraries, icons and their licences
- `LICENSE`: MIT licence (this project's code). The Atlassian Forge packages stay under the Atlassian Developer Terms and the Forge Terms; see `THIRD_PARTY.md`
- `assets/`: logo and project thumbnail
