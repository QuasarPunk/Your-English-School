# Project instructions

Keep presentation, content, evaluation and persistence modular. Preserve relative paths and hash navigation for GitHub Pages. Keep runtime dependencies optional.
Preserve saved work and stable question and option IDs. Version and test migrations before changing storage.
Validate every new exercise including bilingual explanations, distractors, reading references and accepted variants. Keep self-assessment separate from objective scores.
Run node scripts/validate-content.mjs and node --test before finishing any change. For UI changes also run python tests/browser.py if available.
Report actual results and limitations. Never claim unimplemented features or tests that did not run.
Keep interface copy, accessibility labels, placeholders and dialogs in matching data/locales catalogs. Preserve interpolation names, stable IDs and English learning material. Use live text bindings on language changes. Never rerender an exercise, replace a draft field or reset a timer just to localize it.
Run node scripts/validate-locales.mjs alongside content validation. For interface changes also run python tests/visual.py and python tests/bilingual.py where available.
Document material changes in CHANGELOG.md and update PROGRESS.md after each major phase with files, tests, problems and the next action. Do not publish without explicit authorisation.
