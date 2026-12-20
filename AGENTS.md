# Agent instructions — မေကလေး (May Kalay)

## Project boundaries
- This repository is May Kalay only. Do not mix in HTET KABAR or Finance Manager code.
- Preserve the existing offline-first PWA and Android app behavior.
- Keep existing educational content, illustrations, offline assets, bookmarks, and reading progress unless a task explicitly requests a change.

## Safety and content rules
- Do not remove, rewrite, or truncate existing chapters or educational content as a side effect of unrelated work.
- Health information must be evidence-aware, clearly distinguish general education from diagnosis/treatment, and identify urgent warning signs appropriately.
- Do not invent clinical review, professional endorsement, sources, hospital details, or medical credentials.
- Do not add analytics or send private reading/health data to a server without explicit approval.
- Never commit API keys, credentials, personal health information, or private user data.

## Workflow
- Work on a feature branch. Inspect git status and preserve local user changes.
- Prefer additive, offline-compatible changes. Keep asset paths and service-worker cache behavior consistent.
- Run existing tests, validation, and production build scripts.
- Report files changed, offline implications, tests, and any content-review limitations.
- Do not merge to main or deploy. Open a pull request for review.

## Shared technology standards

Read `docs/TECHNOLOGY-STANDARDS.md` before choosing technologies or changing architecture. Apply only relevant tools; preserve the May Kalay offline-first PWA, Android behavior, educational content, assets, and all existing project-specific safety rules.
