import { buildCourse, type Course } from '../core/content/buildCourse';
import type { CourseFiles } from '../core/content/schema';
import { validateCourse } from '../core/content/validate';
import { course, items, sheets, units } from './generated/contentIndex';

// Content ships inside the app (SPEC §9.1). Metro needs static imports, so
// they are generated from course.json (`npm run content:index`); a test
// fails when the generated file is stale.
export const bundledUnits = units;
export const bundledSheets = sheets;
const files = { course, items, units, sheets };

let cached: Course | null = null;

export function loadBundledCourse(): Course {
  if (cached) return cached;
  const { errors } = validateCourse(files);
  if (errors.length > 0) {
    const first = errors[0]!;
    throw new Error(`Invalid bundled content (${errors.length} errors), first: ${first.file} ${first.id ?? ''} ${first.message}`);
  }
  cached = buildCourse(files as CourseFiles);
  return cached;
}
