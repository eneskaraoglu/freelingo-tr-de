import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import langPair from '../../../langpair.json';
import { CONTENT_INDEX_PATH, renderContentIndex } from '../render';

const course = { unitFiles: ['u02.json', 'u01.json'], sheetFiles: ['verbs.json'] };
const render = () =>
  renderContentIndex('tr-de', {
    sections: [{ unitFiles: course.unitFiles }],
    sheetFiles: course.sheetFiles,
  });

describe('renderContentIndex (npm run content:index)', () => {
  it('imports the course files of the pair statically, as Metro needs', () => {
    const text = render();
    expect(text).toContain("import course from '../../../content/tr-de/course.json';");
    expect(text).toContain("import items from '../../../content/tr-de/items.json';");
    expect(text).toContain("import released from '../../../content/tr-de/released.json';");
    expect(text).toContain("import unitU01 from '../../../content/tr-de/units/u01.json';");
    expect(text).toContain("import sheetVerbs from '../../../content/tr-de/sheets/verbs.json';");
    expect(text).toContain("'u01.json': unitU01");
    expect(text).toContain("'verbs.json': sheetVerbs");
  });

  it('lists units in file order so the output does not depend on course.json order', () => {
    const text = render();
    expect(text.indexOf('unitU01')).toBeLessThan(text.indexOf('unitU02'));
  });

  it('is up to date with content/<pair>/course.json (run npm run content:index)', () => {
    const root = join(__dirname, '..', '..', '..');
    const courseFile = JSON.parse(readFileSync(join(root, 'content', langPair.pairId, 'course.json'), 'utf8'));
    expect(readFileSync(join(root, CONTENT_INDEX_PATH), 'utf8')).toBe(renderContentIndex(langPair.pairId, courseFile));
  });
});
