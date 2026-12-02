# Decisions log

All data in this project is synthetic. No halal certification is claimed.

| Decision | Reason |
|---|---|
| Node v24 via Homebrew | Forge CLI supports Node 22 or 24 only |
| Forge login with an API token in environment variables | The Mac Keychain did not accept the password |
| KRQ: JSM team-managed, Blank space | Simple for a solo build |
| Confluence space KITCHEN | Holds recipes, SOPs and the allergen matrix |
| Private GitHub repo | Safe while building; can be made public later |
| Allergen check is plain code, not AI | Deterministic and testable; Rovo only calls it |
| No Bitbucket, no Forge LLM | Not needed for the core story |
| Menu Change request type with six fields | Carries everything the check needs |
| Sample data as published Confluence tables | Code can read a fixed format reliably |

## Open decisions

- How judges get sample data: written guide plus sample-data/ files, or a Load sample data button. Decide before 2026-12-12.

## Phase 3 decisions (2026-12-02)

| Decision | Reason |
|---|---|
| Current ingredient missing from the matrix gives NEEDS REVIEW | Without it new allergens cannot be computed; never PASS on missing data |
| Supplier status not starting with Verified gives NEEDS REVIEW | Safer than matching only the word Unknown |
| Allergen cell "not yet reviewed" gives NEEDS REVIEW | Unreviewed data must not pass |
| Pages are found by title inside the space, never by page ID | Page IDs differ on every site; judges install on their own site |
| Parser reads Confluence storage format with plain code, no new dependency | Test fixture is real HTML copied from the live page |
