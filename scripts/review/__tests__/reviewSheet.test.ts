/**
 * @jest-environment node
 */
import { validCourse, validSheet } from '../../../src/core/content/__tests__/fixtures';
import { referenceSheetReview, reviewSheet } from '../reviewSheet';

describe('reviewSheet (native-speaker review, docs/content-review-checklist.md)', () => {
  const sheet = reviewSheet(validCourse(), 'u01.json');

  it('lists every new word of the unit with its accepted translations', () => {
    expect(sheet).toContain('| hello | merhaba |');
    expect(sheet).toContain('| please | lütfen |');
  });

  it('lists every sentence a learner sees and every answer the app accepts', () => {
    // wordBank, listenTap and typeAnswer sentences with their answers
    expect(sheet).toMatch(/Evet, lütfen\. → Yes, please\./);
    expect(sheet).toMatch(/🔊 No, please\./);
  });

  it('shows a fill-in-the-blank sentence with its accepted words and choices', () => {
    const files = validCourse();
    files.units['u01.json']!.lessons[0]!.exercises.push({
      id: 'en-tr.u01.l01.f01',
      type: 'fillBlank',
      itemIds: ['item.yes'],
      targetItemIds: ['item.yes'],
      sentence: '___, please.',
      translation: 'Evet, lütfen.',
      choices: ['Yes', 'No', 'Hello'],
      answers: ['Yes'],
    });
    expect(reviewSheet(files, 'u01.json')).toContain('___, please. (Evet, lütfen.) → Yes  [choices: Yes, No, Hello]');
  });

  it('names the columns after the course languages', () => {
    expect(sheet).toContain('| English | Turkish (all accepted) | Note |');
    const files = validCourse();
    files.course.targetLang = 'de';
    expect(reviewSheet(files, 'u01.json')).toContain('| German | Turkish (all accepted) | Note |');
  });

  it('includes the guidebook text and a place for the reviewer to sign', () => {
    expect(sheet).toContain('## Rehber');
    expect(sheet).toMatch(/Reviewer:/);
  });

  it('skips multiple-choice and matching drafts, which only repeat the word list', () => {
    expect(sheet).not.toMatch(/selectMeaning|matchPairs/);
  });
});

describe('referenceSheetReview (reference sheets, docs/content-review-checklist.md)', () => {
  const files = { ...validCourse(), sheets: { 'greetings.json': validSheet() } };
  const sheet = referenceSheetReview(files, 'greetings.json');

  it('shows the intro and every row with its example sentence', () => {
    expect(sheet).toContain('# Review: Selamlaşma (test.sheet.greetings)');
    expect(sheet).toContain('## Nasıl kullanılır?');
    expect(sheet).toContain('| İfade | Anlam | Örnek |');
    expect(sheet).toContain('| hello | merhaba | Hello, Ali! |');
    expect(sheet).toContain('Hello, Ali! = Merhaba Ali!');
  });

  it('has a place for the reviewer to sign and rejects an unknown sheet', () => {
    expect(sheet).toMatch(/Reviewer:/);
    expect(() => referenceSheetReview(files, 'nope.json')).toThrow('nope.json not found');
  });
});
