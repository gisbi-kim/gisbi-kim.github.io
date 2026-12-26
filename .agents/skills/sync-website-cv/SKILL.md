---
name: sync-website-cv
description: Update Giseop Kim's academic website and companion CV together for appointments, service, awards, publications, education, teaching, funding, and talks; rebuild and verify main.pdf.
---

# Synchronize website and CV

## Locate current content

- Website: `gisbi-kim/gisbi-kim.github.io`, branch `master` (verify before writing).
- Homepage: `content/_index.md`; biography: `content/authors/admin/_index.md`.
- Service, awards, talks: `static/data/profile-sections.json`, under `sections`. Preserve columns and row keys; inspect `static/js/profile-sections.js` for rendering.
- CV: `gisbi-kim/cv-giseopkim`, branch `main` (verify before writing). Read its `AGENTS.md` and `.agents/skills/verify-cv/SKILL.md`.
- Source: `main.tex`; generated tracked outputs: `main.pdf`, `README.md`, `revision.tex`.

## Update both sources

1. Inspect both heads and local changes; use isolated checkouts when needed. Preserve unrelated edits. Never force-push.
2. Verify role, venue, date, and acceptance from user-supplied evidence or relevant mail. Publish only authorized biographical facts, never mail bodies, private addresses, registration links, or review assignments.
3. Check for existing entries to avoid duplicates. Distinguish conference year from appointment start: RSS Area Chair belongs to RSS 2027; RA-L Associate Editor began October 2026, area Localization and Mapping. Do not infer term end dates.
4. Update website and corresponding CV section with equivalent facts, preserving full venue names and layout. Update JSON `updatedAt` and use Asia/Seoul for revision dates.
   For Academic Service, `sections.academic_service.rows` and `reviewers` in the website JSON are the source of truth. The CV repository runs an hourly scheduled GitHub Actions workflow to synchronize them and rebuild the CV when needed. After editing it, run `python scripts/sync_reviewers.py --cv <path-to-cv>` from the website repository, then rebuild the CV. The script replaces only the marked service and reviewer blocks in `main.tex`; never include manuscript-level or private email details. Run the same command with `--check` to detect drift. Conference years are event years; journal years are confirmed review years. Do not turn missing years into continuous ranges.
5. Record the narrow change and evidence type/date in CV `CHANGELOG.md`. Do not imply unrelated facts were reverified.
6. Assess CV relevance for styling, navigation, essays, and personal projects; these normally need no CV edit. State that assessment rather than inventing a CV change.

## Cross-section checklist for every academic update

- Compare the website, APRL sources and CV by section. Apply verified changes to both sources. Review appointments, service and reviewer years, publications and awards, teaching, funding, advising, and invited talks. Check past end dates, open-ended roles and placeholder titles against current evidence. Keep historical snapshots intact and record unresolved differences.
- For reviewers, use the event year for conferences. Include confirmed active journal assignments due next year and explicit owner corrections. Exclude invitations alone, canceled reviews, third-party reviewer notices and editor assignments. Publish only venues and years.
- Run the CV verification skill's date-sensitive checklist even for an unrelated academic edit. Compare pending conference papers with the final programme and APRL records. Remove obsolete status text and unused legend rows. Check the generated README and the actual PDF, including page breaks.
- Run `python scripts/check_dates.py` from the CV root. The scheduled check flags dates for review. Service and reviewer rows come from the personal site. Both funded project tables come from the public APRL projects page. Run the CV project importer and its drift check when changing funding records.

## Build and verify

Run from the CV root, replacing the date with the actual revision date:

```sh
python scripts/build.py --date YYYY-MM-DD
python scripts/verify_cv.py
git diff --check
```

Use the existing XeLaTeX/latexmk toolchain with Charter and DejaVu fonts; contact fonts are bundled. Discover tools before installing dependencies. Generate README from TeX; never edit it independently. Run the live roster check only for membership changes or requested membership verification.

Inspect build warnings, extract PDF text to confirm changed facts/date, and render changed pages to inspect clipping, headings and page breaks. Confirm equivalent records in JSON, TeX, README and PDF. Parse JSON and check unaffected rows. Build Hugo locally or verify the existing Pages workflow on the published commit; inspect the actual service cards in a browser.

## Publish and confirm

Commit the CV source, generated PDF, README, revision date and changelog together. Commit website changes and repository skill/instructions. Publish both within the user's existing authorization, staging only intended files. If local Git is unavailable, use GitHub connector tree/commit/ref tools with the current base tree and expected head.

Verify remote source and PDF blob hashes against tested files. Confirm Pages deployment and live content. Inspect the existing CV link and preserve its canonical destination in the CV repository. Report each repository separately if one fails. Never declare synchronization complete after only editing TeX or adding a workflow.

The CV repository workflow automatically polls the website once per hour and rebuilds and commits the CV when service records change. It also checks APRL projects and refreshes ongoing and completed tables. Awards, talks and appointments still need manual updates. Codex must still apply the broader synchronization workflow for those changes. Confirm workflow success and actual CV output; scheduled runs may be delayed or disabled by GitHub.
