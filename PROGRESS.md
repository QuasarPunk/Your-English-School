# Your English School · v0.1.1 recovery log

Read the latest entry first. Work locally in this checkout. No remote publishing or push.

## Recovery
- git status showed 19 untracked files, no tracked changes. Preserved index.html, assets, package.json, schema, manifest, taxonomy, library and src modules.
- Complete foundations: styles, SVG assets, taxonomy, 25 lessons, six renderers and evaluators. Partial: session manager, configurator and question view need integration.
- All five existing JSON files parsed with Node. Existing JS passed node --check.
- Blocker: index references missing src/app.js and manifest references missing data.
- Acceptance targets: static relative paths, English UI, bilingual feedback, 180 items (20/20/25/40/50/25), 12 readings, practice, timed exams, review, local resume, analytics, settings, documentation, Node and browser QA.
- Next: restore question drafts and persist level banks. Then wire library, persistence, views and tests.

## Foundation content
- Added data/exercises/a1.json, a2.json and b1.json plus data/readings/texts.json. Counted 20, 20, 25 and six passages. Schema QA pending.
- Missing advanced banks still block loading. Next: B2, C1, C2 and six more readings.

## Advanced content
- Added b2.json, c1.json, c2.json and appended six passages to texts.json. Node parsed all banks (180 exercises, 12 readings). Fixed B2 correction wording and C1 auxiliary label, refined inversion explanations.
- Content remains draft pending independent teaching review. Next: integrate library, persistence and reporting. App entry still missing.

## Library, storage and statistics
- Added views/library.js, views/dashboard.js, core/storage.js, config/settings.js and services/progressService.js. Shared question counts with configure.js.
- Implemented validated v1 storage, v0 migration, review by failure frequency, weakest grammar recommendation and session reports. Pending integration tests. Known gap: no app bootstrap or settings view.
- Next: connect hash navigation, timer and preferences.

## App integration
- Added src/app.js, router.js and views/settings.js. Wired seven views, quick start, pending session, exam deadline, backup import/export and reset.
- All JS passed node --check. Actual contentLoader read 180 items, 25 lessons, 12 passages. Browser behaviour not verified yet.
- Next: documentation, schema checks, Node tests and Playwright smoke test.

## Documentation
- Created README.md, AGENTS.md, CHANGELOG.md, LICENSE and docs/{ARCHITECTURE,CONTENT_GUIDE,ROADMAP,STUDY_PLAN}.md. MIT provisional. Plan covers 84 + 6 days.
- Reviewed commands and scope. Python jsonschema unavailable. Next: implement dependency-free validation of schema keywords, automated tests and real browser checks.

## Node QA
- Added scripts/validate-content.mjs and tests/core.test.js. First run 11/12. Found six contractions encoded as two-choice questions. Fixed b1, b2 and c1 JSON to accept both forms as typed answers.
- Next: browser automation and final regression run.

## Browser QA
- tests/browser.py ran successfully with headless Edge, no console errors. Checked all seven routes at widths 320/390/1440, practice reload, review retry, early exam submission, writing, ordering, backup restore, dark theme, library and quick resume. Saved a real dashboard capture in assets/images/dashboard.png and linked README.
- Added a separate exam score including objective blanks, guaranteed scrambled fragment order, clarified B1 wording and extended the test to simulate an expired exam on reload. Next: rerun checks after refinements.

## Final verification · MVP v0.1.0
- Complete locally. 47 untracked files in the initial checkout, no commit, push or publication. Run python -m http.server 8000 --bind 127.0.0.1 and open http://127.0.0.1:8000/.
- Final changes: revised bilingual phonetics and advanced explanations in all six banks, corrected PowerShell text encoding, extended tests/core.test.js and documented exam scoring in README.
- node scripts/validate-content.mjs verified 180 activities (171 automatic, 9 self-assessed), 12 passages and 25 cards. node --test passed 13/13. python tests/browser.py passed in Edge, including simulated expiry on reload, no console errors. Local QA server stopped.
- Known limits: draft pedagogical levels, finite answer matching, one active session, wall-clock duration, localStorage capacity, single-tab writes. No other browser engines verified. MIT pending owner confirmation.
- Next: independent teaching review of variants and CEFR calibration before release. Keep IDs stable. No remote actions without owner authorisation.

## v0.1.1 — Colorful Learning Experience · Visual implementation
- Updated base, component, learning and responsive CSS, UI helpers, dashboard, config, library, session, settings, app theme and version. Added original flight and activity SVG art. Dark default, saved Light mapped to Daylight.
- Original repository clean. Read README, AGENTS, progress log and styles. Font network request unavailable, using local font stack. No engine, content or storage format changes.
- Next: check all routes, responsive layouts, interaction states, real captures and regressions.

## v0.1.1 — Colorful Learning Experience · Visual QA
- Inspected all seven routes and two live exercises in Edge. Replaced browser confirmations with accessible native HTML dialogs in src/components/confirm.js. Removed sticky filter panel overlap. Updated tests/browser.py for cancellation and approval.
- Added tests/visual.py and four actual Edge captures in assets/images. Checked both themes, 320/390/683/1024/1366 widths, CSS zoom 200%, surface colors and computed text contrast. Corrected low contrast on Delete progress and View progress. Body 18px, desktop prompts 24px and options 20px.
- Updated README and changelog. Remaining verification: final Node and browser regression run. Local fonts vary by device. CSS zoom and computed colors are partial accessibility checks.

## v0.1.1 — Final verification
- Content validation passed for 180 questions, 12 readings and 25 lessons. All 13 Node tests passed. Edge browser.py and visual.py passed, including confirmation cancellation, backup round trip, timer expiry, keyboard and layout checks. No observed console errors.
- No outstanding implementation blocker. No commit or deployment. Next suggested check: manual accessibility testing on other browser engines and real mobile devices.
