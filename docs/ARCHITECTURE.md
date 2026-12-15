# Architecture

index.html imports src/app.js. The entry point loads the manifest through core/contentLoader.js, builds ID maps and restores one versioned state. router.js reads hash routes, so static hosts only serve real files. Views render into main and use components/ui.js for escaping, controls and progress.

questionSelector applies OR within each dimension and AND between dimensions. Sampling shuffles unique IDs. sessionManager freezes option order per attempt. The exercise registry maps type labels to render and evaluate functions. Text normalisation preserves internal punctuation, accents and spelling. Writing returns null.

An active attempt stores item IDs, input, order, checked flags, position, start and optional duration. A deadline is absolute. Finishing moves the attempt into history once, keyed by UUID. Progress is derived from history, avoiding mutable counters. Only answered, automatically evaluated items enter accuracy. Local calendar dates determine streaks, allowing yesterday as the latest study day. Review sorts by errors, then lower accuracy.

core/storage.js stores one JSON snapshot under yes.progress. Version 0 gains default preferences and an active slot before v1 checks. Unknown versions, invalid IDs, unexpected option orders and inconsistent results fail validation before replacement. Invalid stored data is protected from automatic overwrites. Keep previous content IDs and answer semantics available when migrating future releases. No remote storage or telemetry.

For larger banks, split the manifest into indexed chunks with tag summaries, load selected shards on demand and use IndexedDB behind a storage adapter. Preserve question revisions alongside historic answers before editorial changes alter accepted variants.
