// npm run content:index – writes the bundled course's static imports
// (scripts/contentIndex/render.ts) for the pair in langpair.json.
// Run it after adding or renaming a unit or sheet file in course.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { langPair } from '../src/config/langPair';
import { CONTENT_INDEX_PATH, renderContentIndex } from './contentIndex/render';

const root = join(__dirname, '..');
const course = JSON.parse(readFileSync(join(root, 'content', langPair.pairId, 'course.json'), 'utf8'));
writeFileSync(join(root, CONTENT_INDEX_PATH), renderContentIndex(langPair.pairId, course));
console.log(`Wrote ${CONTENT_INDEX_PATH} for content/${langPair.pairId}.`);
