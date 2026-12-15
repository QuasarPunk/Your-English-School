# Architecture

## Internationalization

The local JSON catalogs are static imports in src/services/i18n.js. This module owns browser language detection, the current locale, subscriptions, English missing-key fallback, named interpolation and Intl number, date, percent and plural formatting. Unsupported first-visit browser languages start in Spanish.

The switch updates prefs.ui through the existing storage path. Application subscribers translate leaf nodes and labelled attributes using src/components/messages.js. Derived labels are refreshed from their stored values. The filter form updates its summary from existing controls. Only starting a session samples questions. The mounted controls, focus, unchecked drafts, item order and absolute deadline are preserved. Switching does not invoke finish, evaluation or view routing.

Storage remains version 1. The additive prefs.ui field is validated against registered languages. If absent, detection supplies it. Existing prefs.lang remains the explicit explanation language. New profiles use auto, which follows the interface with an English fallback for interfaces without matching educational material. The original IDs in taxonomy.json continue to identify answers, filters and reports.

The exercise adapter separates instructions and hints from English assessment text. Reading questions, selectable answers and examples remain English. Feedback and models are only mounted when available under the original session rules.

## Runtime and persistence

index.html imports src/app.js. The entry point loads the manifest through core/contentLoader.js, builds ID maps and restores one versioned state. router.js reads hash routes, so static hosts only serve real files. Views render into main and use components/ui.js for escaping, controls and progress.

questionSelector applies OR within each dimension and AND between dimensions. Sampling shuffles unique IDs. sessionManager freezes option order per attempt. The exercise registry maps type labels to render and evaluate functions. Text normalisation preserves internal punctuation, accents and spelling. Writing returns null.

An active attempt stores item IDs, input, order, checked flags, position, start and optional duration. A deadline is absolute. Finishing moves the attempt into history once, keyed by UUID. Progress is derived from history, avoiding mutable counters. Only answered, automatically evaluated items enter accuracy. Local calendar dates determine streaks, allowing yesterday as the latest study day. Review sorts by errors, then lower accuracy.

core/storage.js stores one JSON snapshot under yes.progress. Version 0 gains default preferences and an active slot before v1 checks. Unknown versions, invalid IDs, unexpected option orders and inconsistent results fail validation before replacement. Invalid stored data is protected from automatic overwrites. Keep previous content IDs and answer semantics available when migrating future releases. No remote storage or telemetry.

For larger banks, split the manifest into indexed chunks with tag summaries, load selected shards on demand and use IndexedDB behind a storage adapter. Preserve question revisions alongside historic answers before editorial changes alter accepted variants.
