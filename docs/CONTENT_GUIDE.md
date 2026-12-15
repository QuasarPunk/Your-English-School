# Content editing

1. Check data/taxonomy.json for exact labels. Extend a category there before using a new value. Keep established labels stable.
2. Copy a matching format from data/exercises into the appropriate level array. New banks must appear in data/manifest.json. Choose a permanent unused ID. Write an original prompt, optional context, nonempty topics and skills, register, grammarFocus (possibly empty), explanation.en and explanation.es, review.status and positive review.revision. Optional difficulty is a string.
3. For Multiple Choice use three or four unique options with permanent IDs. True or False uses two. answers holds one option ID. Keep only one defensible option. For Fill in the Blank or Error Correction list every accepted string in answers. Specify the intended edit. Optional normalize flags case, spaces and punctuation default to true, meaning ignore case, collapse whitespace and remove one final sentence mark. Internal punctuation matters.
4. Sentence Ordering uses parts and complete accepted sentences in answers. Include alternative valid orders or constrain the first fragment. Guided Writing uses model, length and criteria instead of answers. Avoid claiming automatic judgement.
5. Add passages with id, title, text, level and topics in data/readings/texts.json. Link multiple Reading Comprehension items by readingId and match the level. Include evidence for the key in both languages.
6. Add reference cards to data/lessons/library.json. Use the exact grammarFocus label as id. Provide en, es, example, translation, negative, question, error, compare and teach. Leave negative and question as empty strings when inapplicable. Link at least one exercise.
7. Run node scripts/validate-content.mjs and node --test. Test the card link, keyboard interaction and explanations. Request editorial review before marking a draft approved.

The schema describes individual exercises. Cross-file constraints are enforced by the validation script. A genuinely new interaction also needs a registry entry, schema branch and tests.

## Localization

1. Add the same nested keys in data/locales/en.json and es.json. Use plain strings without HTML. Preserve all named placeholders such as {count}. Plural groups have one and other entries selected with Intl.PluralRules.
2. Use msg('section.key', variables) in templates, bind(element, key, variables) for changing counters, and t(key, variables) for immediate messages. Use data-title, data-placeholder and data-aria-label for translated attributes. Keep editable controls outside translated text nodes.
3. Use each original taxonomy value as the lookup suffix under taxonomy. Keep the English grammar name in parentheses in Spanish. Add compare entries for lesson comparisons. Preserve English prompts and reading passages. For mixed instructions update the presentation adapter in src/exercises/instructions.js and localize the instruction or hint independently. Writing uses writing.<id>.task and check1, check2 and subsequent criteria.
4. For a new interface locale, copy a catalog, translate every leaf and register its JSON import in catalogs in src/services/i18n.js. Add shell.<code> in every locale for its switch label. The capsule is generated from this registry. For a new explanation language, also provide lesson and question explanations, extend the explanation language list, settings choices and storage checks.
5. Run node scripts/validate-locales.mjs, node --test and python tests/bilingual.py. The validator checks catalog shape, duplicates, placeholders, static UI references and known dynamic keys. Add coverage for new computed key families.
