import { insertText } from '../insertText';

describe('insertText (special-letter bar)', () => {
  it('inserts at the cursor and moves the cursor after the letter', () => {
    expect(insertText('Mdchen', { start: 1, end: 1 }, 'ä')).toEqual({ text: 'Mädchen', cursor: 2 });
  });

  it('replaces a selection', () => {
    expect(insertText('Strasse', { start: 4, end: 6 }, 'ß')).toEqual({ text: 'Straße', cursor: 5 });
  });

  it('appends when there is no known cursor', () => {
    expect(insertText('sch', undefined, 'ö')).toEqual({ text: 'schö', cursor: 4 });
  });

  it('clamps a stale cursor to the text', () => {
    expect(insertText('ab', { start: 9, end: 9 }, 'ü')).toEqual({ text: 'abü', cursor: 3 });
  });
});
