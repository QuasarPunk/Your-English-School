# Your English School

**Learn. Practice. Improve.** · v0.1.2 — Bilingual Learning Experience by QuasarPunk

A free, static study space for independent learners. Choose topics, skills, register, grammar, format and approximate CEFR levels. Work through one question at a time, simulate a timed exam, or revisit frequent mistakes.

![Your English School home screen in Edge](assets/images/home-en.png)

| View | Español | English |
| --- | --- | --- |
| Home | [Inicio](assets/images/home-es.png) | [Home](assets/images/home-en.png) |
| Exam | [Examen](assets/images/exam-es.png) | [Exam](assets/images/exam-en.png) |
| Library | [Biblioteca](assets/images/library-es.png) | [Library](assets/images/library-en.png) |

## ES / EN

Usa el selector del encabezado para cambiar de idioma sin perder tu trabajo. En Configuración puedes elegir si las explicaciones siguen a la interfaz o se mantienen siempre en español o inglés. Las lecturas, las respuestas y los ejemplos que debes estudiar se mantienen en inglés.

The first visit uses the primary browser language, with Spanish for unsupported locales. A manual choice persists in the local profile. The header switch works during an exam without changing its deadline. Settings lets you override the explanation language. Older backups retain their previous explanation preference. See the [localization guide](docs/CONTENT_GUIDE.md#localization).

New profiles start in Dark. Daylight retains the stored Light preference for compatibility. Both themes use solid blue surfaces and local SVG illustrations. Typography uses Nunito when available locally, with Century Gothic, Trebuchet MS and system fallbacks. No external font requests.

## Run locally

From the repository root, with Python 3 installed, run

    python -m http.server 8000 --bind 127.0.0.1

Open http://127.0.0.1:8000/ in a modern browser. Keep the same host and port for local progress. Stop with Ctrl+C. Opening index.html directly prevents reliable module and JSON loading.

No installation, build or runtime dependencies. Use a modern browser with JSON module import attributes. The UI uses HTML, CSS, native JavaScript modules and local SVG. JSON is loaded from the same origin. Node 22 is used for checks.

    node scripts/validate-content.mjs
    node scripts/validate-locales.mjs
    node --test

For optional browser checks, run `python tests/browser.py` with Python Playwright and Microsoft Edge available.
Run `python tests/visual.py` for surface, text contrast, reflow and keyboard checks. Run `python tests/bilingual.py` for language switching and state preservation. Add `--capture` to the bilingual check to refresh the paired screenshots using isolated browser data.

## Study

- Practice gives immediate bilingual explanations. Select explanation language in Settings.
- Quick challenge takes ten questions from your default level. Random challenge samples the full bank.
- Exams save answers while you navigate. The optional countdown continues across reloads. Exam scores include unanswered objective questions in the denominator. Accuracy only measures attempted objective questions. Writing is separate.
- Review prioritises repeated mistakes. Progress groups completed sessions by level, skill, grammar and topic.
- Grammar Library includes written phonetics. Writing uses models and checklists. There is no oral or AI grading.
- Export JSON regularly. Data lives in localStorage on this browser and origin, including one unfinished session. Import replaces current data after validation and confirmation.

The original bank has 180 activities across A1–C2 (20, 20, 25, 40, 50, 25), including questions on 12 passages. The 25 reference cards and exercises are draft teaching material. CEFR labels are approximate. Accepted variants are finite. Timings are elapsed wall time and include breaks. Use one tab at a time to avoid conflicting writes.

## Repository and contributions

`index.html` and `assets/` form the shell. `src/` contains the engine, views and storage. `data/` holds teaching content. `schemas/`, `scripts/` and `tests/` describe and check the contracts.

Read [Architecture](docs/ARCHITECTURE.md) and [Content guide](docs/CONTENT_GUIDE.md). Add original exercises to the relevant level JSON, preserve identifiers, run both Node checks and explain the learning goal and test results in your pull request. See the [90-day plan](docs/STUDY_PLAN.md) and [roadmap](docs/ROADMAP.md).

## GitHub Pages

When authorised, commit the files including .nojekyll and push to the intended GitHub branch. In Settings → Pages choose Deploy from a branch, select that branch and /(root), then Save. Open the provided project URL and check a reload at #practice. No server rewrites are required.

## License

MIT was selected provisionally because the initial checkout contained no license. Owner confirmation is pending.
