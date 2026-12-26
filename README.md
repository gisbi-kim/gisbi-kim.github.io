# Giseop Kim

> **Classical-to-Modern Bridge in Spatial AI.**
> Connecting classical geometric SLAM — Lie groups, probabilistic estimation, optimization — with the Foundation Model era of embodied intelligence.

🌐 **<https://gisbi-kim.github.io/>**

---

## About

This is the source of **Giseop Kim (김기섭)**'s personal website — research, publications, talks, teaching, and notes on SLAM and Spatial AI.

I am an Assistant Professor at **DGIST**, in the Department of Robotics and Mechatronics Engineering, with joint appointments in the Physical AI Center, the Department of AI, and the Mechanical Engineering Track. I lead **APRL** — the *Autonomous Perception and Robot Learning* Lab.

Before DGIST, I received my Ph.D. from **KAIST** and worked as a Research Scientist at **NAVER LABS** (2021–2024).

## Research

APRL works at the intersection of geometry-grounded SLAM and learning-based spatial reasoning:

- **SLAM & spatial AI** — long-term mapping, multi-session localization, robust estimation
- **Place recognition** — global descriptors, evaluation methodology, cross-modal retrieval
- **Multi-robot systems** — distributed mapping, scale-aware rendezvous, communication-disrupted exploration
- **Vision-Language Navigation & embodied AI** — bridging maps, language, and action

Selected contributions:
**Scan Context** (IROS 2018) · **MulRan dataset** (ICRA 2020) · **LT-mapper** (ICRA 2022) · **ScaleMaster** (ICRA 2026)

## What you'll find here

- 📝 **Posts** — research notes, lecture material, occasional essays on AI-native research and academic craft
- 🎤 **Talks** — conference, seminar, and invited talk slides, with a photo gallery for RiTA 2026
- 📚 **Publications** — papers with code, data, and supplementary material
- 🧪 **Projects** — APRL research threads and lab software releases
- 🎓 **Teaching** — DGIST courses (RT604 SLAM, MECH301 Robots for Human, ...)

## Stack

Built with [Hugo](https://gohugo.io/) and [Hugo Blox Builder](https://hugoblox.com/).
Source under `content/`, configuration in `hugo.yaml` and `config/_default/`.
Auto-deployed to GitHub Pages on every push to `master`.

Homepage section menus jump instantly below the fixed header and update the URL fragment (for example, `#talks`), so section addresses can be shared and revisited with browser Back/Forward.

Academic Service includes a collapsed reviewer list, grouped by conferences and journals, with confirmed participation years. Academic service and reviewer records are maintained in `static/data/profile-sections.json`. The companion CV repository checks this data hourly and rebuilds and commits its CV when service changes. GitHub may delay scheduled runs. An independent [CV date check](https://github.com/gisbi-kim/cv-giseopkim/blob/main/scripts/check_dates.py) also flags temporary publication and talk labels that need review, including when service records are unchanged. The same hourly workflow imports [APRL projects](https://team-aprl.github.io/projects.html) and moves ended projects into the completed CV table after their final month in Korea or when marked completed. The [maintenance checklist](.agents/skills/sync-website-cv/SKILL.md) covers other sections. They require evidence-based edits. To synchronize locally, run `python scripts/sync_reviewers.py --cv <path-to-cv>` and rebuild the CV; add `--check` to detect drift.

The Awards section labels each entry International or Domestic and includes a bilingual explanation of the 2026 single-year citation indicators and an in-page viewer for the IROS 2025 HEAI award photos. The figures describe a 2025 citation snapshot, not career-long impact.

The header's **CV** menu opens the [CV PDF](https://gisbi-kim.github.io/cv/) in a new tab. Each visit to [the resolver](static/cv/index.html) checks the current main commit of [the CV repository](https://github.com/gisbi-kim/cv-giseopkim) and opens a commit-specific PDF on jsDelivr. If the GitHub API is unavailable, the browser requests the PDF directly from GitHub with a unique query string. No website rebuild is required for CV updates.

Media coverage is listed in the homepage's Media section. The November 18, 2026 Maeil Shinmun entry links to the online article and displays the supplied print clipping from `static/media/`.

## Publication Journey

[Publication Journey](https://gisbi-kim.github.io/publication-journey/) is linked as the first card under **Research & Teaching** (`#publications`). The four homepage cards use two columns on desktop and the existing swipeable row on mobile.

The standalone page lives in `static/publication-journey/`; Hugo publishes it unchanged. It brings together the interactive timeline, **Places. Maps. Memory.** milestones, and a searchable publication index. Years run horizontally; nine curated research-question rows connect related work within three research areas. The November 7, 2026 snapshot contains 50 source entries, with seven domestic conference entries hidden unless enabled. Preprints and later versions count separately; this is not automatic synchronization with APRL.

Maintain paper metadata in `data.json` and assign each ID to one topic in `research-topics.mjs`. Local figures and provenance are documented in [the page README](static/publication-journey/README.md). These are public source records and editorial groupings; the page adds no new CV records.

Validate with `node scripts/check-publication-journey.mjs`, `node --check static/publication-journey/app.js`, and the normal Hugo build. Preview through `hugo server`, then check the homepage card, topic and domestic-conference filters, paper dialogs, and a narrow viewport. The page needs JavaScript for interaction and offers a publication-list link without it. Google Fonts is optional, with system fallbacks.

## Standalone essays

Standalone essay pages live under `static/<slug>/index.html` and are listed by
`static/js/essays-overlay.js` on `/essays/`. Bump the overlay query version in
`content/essays/index.md` when updating the list.

The [Essays index](https://gisbi-kim.github.io/essays/) fits up to seven cards
per row on wide screens and shows one per row on phones. Its width is scoped
to the index in `assets/scss/custom.scss` so individual essays keep their reading width.

[Let’s Value Taste. Let’s Build It.](https://gisbi-kim.github.io/value-and-build-taste/)
(October 11, 2026) preserves the author's Korean text and provides a complete
[English translation](https://gisbi-kim.github.io/value-and-build-taste/en/).
Both pages reuse the typography, spacing, and light/dark styles of
`static/taste-productization-shipping/index.html`. Language links work without JavaScript.
Validate paragraph completeness, both language links, responsive rendering, and
the Essays card; the Pages workflow builds the full site with Hugo 0.128.2.

## Notes & Summaries

Source-attributed notes live in `content/notes/<slug>/index.md` and appear
automatically on `/notes/`, newest first. Use the existing title, subtitle,
summary, date, authors, tags, and draft front matter.

[IROS 2026 Talks and Discussions](https://gisbi-kim.github.io/iros-2026-talks/)
is linked from the notes collection using `external_link`. It organizes 26 videos
by topic and provides bilingual notes and links to speakers and videos.

[IROS 2026 Chinese Web Review](https://gisbi-kim.github.io/iros-2026-chinese-review/)
links each quotation heading to its passage in the source article using a browser
text fragment. For excerpts drawn from several passages, the link can highlight
the key passage. When updating a quotation, copy the matching text from the
source and verify that the link scrolls to it in a browser.

[FieldAI JD Atlas](https://gisbi-kim.github.io/fieldai-jd-atlas/)
is linked from `content/notes/fieldai-jd-atlas/index.md` using `external_link`.
The separate public repository hosts 64 robotics and spatial AI job descriptions
in nine topics, with original English, Korean reference translations, disclosed
pay ranges, and conceptual job illustrations. It is an unofficial collection
of public postings captured on November 15, 2026; recruiting status is not
automatically refreshed. This personal-project link does not change CV records.

[From Language to Action · History of Robot Intelligence & VLA](https://gisbi-kim.github.io/vla-history/index.html)
is linked from the Notes collection using `external_link`. The bilingual essay
traces robot learning models through their inputs, outputs, and control timescales.

[The Outsiders’ Invasion and Vibe Robotics](https://gisbi-kim.github.io/vibe-robotics/)
is linked from `content/notes/vibe-robotics/index.md` using `external_link`.
The standalone essay offers Korean and English editions, an interactive Elo
chart, and a robot control architecture explorer.

[Research-Community Fit](https://gisbi-kim.github.io/notes/research-community-fit/)
(October 11, 2026) connects Sean Ellis's PMF question to research planning and
lasting use. It distinguishes the source image, public PMF references, the
ChatGPT discussion, and editorial clarifications. The unidentified book image
is not redistributed; its bibliographic source and reuse permission remain
unverified. The product's 40% heuristic is not presented as a paper metric.

## License

Code: [MIT](LICENSE).
Content (posts, figures, manuscripts) © Giseop Kim, all rights reserved unless otherwise noted.

## Contact

🌐 [gisbi-kim.github.io](https://gisbi-kim.github.io/) ·
🐙 [@gisbi-kim](https://github.com/gisbi-kim) ·
🏛 APRL @ DGIST
