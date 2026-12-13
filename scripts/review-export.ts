// npm run review:export -- <unit, e.g. u01 | sheets> [more]
// Writes a review sheet per unit to .generated/review/<unit>.md for the
// native-speaker review (docs/content-review-checklist.md); "sheets" writes
// one per reference sheet to .generated/review/sheet-<name>.md.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import type { CourseFiles } from '../src/core/content/schema';
import { loadCourseFilesFromDisk } from './contentFiles';
import { referenceSheetReview, reviewSheet } from './review/reviewSheet';
import { langPair } from '../src/config/langPair';

const units = process.argv.slice(2);
if (units.length === 0) {
  console.error('Usage: npm run review:export -- <unit, e.g. u01 | sheets> [more]');
  process.exit(1);
}
const root = join(__dirname, '..');
const files = loadCourseFilesFromDisk(join(root, 'content', langPair.pairId)) as CourseFiles;
const outDir = join(root, '.generated', 'review');
mkdirSync(outDir, { recursive: true });
for (const unit of units) {
  if (unit === 'sheets') {
    for (const name of Object.keys(files.sheets ?? {})) {
      const out = join(outDir, `sheet-${name.replace('.json', '.md')}`);
      writeFileSync(out, referenceSheetReview(files, name));
      console.log(`Wrote ${out}`);
    }
    continue;
  }
  const name = unit.endsWith('.json') ? unit : `${unit}.json`;
  const out = join(outDir, name.replace('.json', '.md'));
  writeFileSync(out, reviewSheet(files, name));
  console.log(`Wrote ${out}`);
}
