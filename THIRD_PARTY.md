<p align="center"><img src="assets/MiseEnplace.jpeg" width="720" alt="Mise en Place banner: a head chef checks an ingredient swap on a tablet, next to Jira, Confluence and a Rovo assistant (illustration)"></p>

# Third-party notices

The code of this project (everything under `Mise-en-Place/src/`, `Mise-en-Place/test/` and the documents) is licensed under the **MIT licence**; see `LICENSE`. That licence covers this project's own work. The packages below keep their own licences.

## Atlassian terms

This is a Forge app, so it is built and run under two Atlassian agreements:

- the [Atlassian Developer Terms](https://developer.atlassian.com/platform/marketplace/atlassian-developer-terms/), which also cover the use of Atlassian marks; and
- the [Forge Terms](https://developer.atlassian.com/platform/forge/developer-terms/). They say that a Forge app must not include code under the GPL, Affero or other copyleft licences. This project's code is MIT, and none of the 415 packages in `package-lock.json` has a copyleft licence (checked on 17 Dec 2026).

Until 11 Dec 2026 the repository had no licence file, and from 11 Dec to 17 Dec it declared AGPL-3.0. It was changed to MIT to follow the Forge Terms. The production version 2.0.0 was built from a `package.json` that already said MIT.

## Runtime packages (the Forge app)

| Package | Version | Use | Licence |
|---|---|---|---|
| `@forge/api` | 8.5.1 | Calls to Jira and Confluence REST APIs | Atlassian Developer Terms (`LICENSE.txt` in the package) |
| `@forge/bridge` | 7.3.0 | Panel to resolver calls | Atlassian Developer Terms |
| `@forge/kvs` | 2.1.3 | Forge storage for the decision history | Atlassian Developer Terms |
| `@forge/react` | 12.5.0 | UI Kit components for the panel | Atlassian Developer Terms |
| `@forge/resolver` | 2.0.2 | Resolver functions (installed through `@forge/bridge`, not listed in `package.json`) | Atlassian Developer Terms |
| `react` | 18.3.1 | UI Kit rendering | MIT |

The five `@forge/*` packages carry the same `LICENSE.txt`: use is permitted under the Atlassian Developer Terms (https://developer.atlassian.com/platform/marketplace/atlassian-developer-terms/). They are not relicensed by this project.

## All installed packages

`package-lock.json` lists 415 packages (counted from the lock file on 14 Dec 2026): Apache-2.0 211, MIT 163, "see licence file" 12 (the Atlassian packages above and their siblings), BSD-2-Clause 10, ISC 6, BSD-3-Clause 6, BlueOak-1.0.0 5, Python-2.0 1. Check `package-lock.json` for exact versions.

## Documents, images and the overview deck

- The logo, the project thumbnail and the diagrams were drawn for this project. No third-party photos, fonts or audio are bundled in the app.
- The overview deck (`docs/MiseEnPlace_Overview.pptx`) uses four icons from **Font Awesome 5** (clipboard list, table, user check, check circle) through `react-icons` (MIT). Per the `react-icons` licence file, Font Awesome 5 icons are under **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/). Source: https://fontawesome.com/.
- The deck was made with `pptxgenjs` (MIT) and the PDF with ReportLab (BSD); neither is part of the app.
- The demo video uses a synthetic narration voice made with **Kokoro** (Apache-2.0) and was assembled with ffmpeg. The install QR code, the PDF cover and install pages and the deck cover and install slide were made with `qrcode` (BSD), ReportLab (BSD), `pypdf` (BSD-3-Clause) and `python-pptx` (MIT). These are tools, not part of the app.

## Atlassian marks

Jira, Confluence, Rovo, Forge and Atlassian are names and marks of Atlassian. This project is independent and is not endorsed by Atlassian.
