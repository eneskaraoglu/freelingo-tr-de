import { de } from '../../../lang/de';
import { tr } from '../../../lang/tr';
import type { Exercise } from '../../content/schema';
import { gradeTypeAnswer } from '../typeAnswer';

type TypeAnswer = Extract<Exercise, { type: 'typeAnswer' }>;

const toGerman = (answers: string[]): TypeAnswer => ({
  id: 't1',
  type: 'typeAnswer',
  itemIds: ['item.x'],
  targetItemIds: ['item.x'],
  direction: 'toTarget',
  prompt: '…',
  answers,
});

// Course words (normalized), including pairs that differ only by an umlaut.
const courseWords = {
  target: new Set(['schon', 'schön', 'mutter', 'mütter', 'das', 'mädchen', 'ist', 'heißt', 'du', 'wie', 'die', 'straße', 'groß']),
  source: new Set(['ev']),
};
const grade = (answers: string[], typed: string) =>
  gradeTypeAnswer(toGerman(answers), typed, { courseWords, usedHint: false, languages: { source: tr, target: de } });

describe('gradeTypeAnswer – German answers (SPEC §6.4)', () => {
  it('accepts ae, oe, ue and ss for ä, ö, ü and ß as correct, with the right spelling shown', () => {
    expect(grade(['Das Mädchen ist schön.'], 'Das Maedchen ist schoen')).toMatchObject({ result: 'correct', asciiFallback: true });
    expect(grade(['Wie heißt du?'], 'Wie heisst du')).toMatchObject({ result: 'correct', asciiFallback: true });
    expect(grade(['die Straße'], 'die Strasse')).toMatchObject({ result: 'correct', asciiFallback: true });
    expect(grade(['Das Mädchen ist schön.'], 'Das Mädchen ist schön')).toEqual(expect.objectContaining({ result: 'correct' }));
    expect(grade(['Das Mädchen ist schön.'], 'Das Mädchen ist schön').asciiFallback).toBeUndefined();
  });

  it('accepts a, o, u for ä, ö, ü only when that is not another word of the course', () => {
    expect(grade(['Das Mädchen'], 'Das Madchen')).toMatchObject({ result: 'correct', asciiFallback: true });
    expect(grade(['Die Straße ist groß.'], 'Die Strase ist groß')).toMatchObject({ result: 'correctWithTypo', typoWords: ['straße'] });
    // A word under 5 letters gets no typo (SPEC §6.4): s for ß is not a standard spelling.
    expect(grade(['Die Straße ist groß.'], 'Die Straße ist gros')).toMatchObject({ result: 'wrong' });
    expect(grade(['Das ist schön.'], 'Das ist schon')).toMatchObject({ result: 'wrong' });
    expect(grade(['die Mütter'], 'die Mutter')).toMatchObject({ result: 'wrong' });
  });

  it('never accepts a different article, kein- form, possessive or pronoun as a typo', () => {
    expect(grade(['Ich sehe einen Hund.'], 'Ich sehe einem Hund')).toMatchObject({ result: 'wrong' });
    expect(grade(['Ich habe keinen Hund.'], 'Ich habe keine Hund')).toMatchObject({ result: 'wrong' });
    expect(grade(['Das ist meine Mutter.'], 'Das ist meinen Mutter')).toMatchObject({ result: 'wrong' });
    expect(grade(['Ich sehe ihn.'], 'Ich sehe ihm')).toMatchObject({ result: 'wrong' });
    expect(grade(['Ich helfe Ihnen.'], 'Ich helfe ihren')).toMatchObject({ result: 'wrong' });
  });

  it('never accepts a different inflection ending as a typo', () => {
    expect(grade(['Das ist ein kleines Haus.'], 'Das ist ein kleiner Haus')).toMatchObject({ result: 'wrong' });
    expect(grade(['Du spielst gut.'], 'Du spielt gut')).toMatchObject({ result: 'wrong' });
    expect(grade(['Wir spielen gern.'], 'Wir spiele gern')).toMatchObject({ result: 'wrong' });
    expect(grade(['Die Kinder spielen.'], 'Die Kinden spielen')).toMatchObject({ result: 'wrong' });
  });

  it('still accepts an ordinary typo in a long word', () => {
    expect(grade(['Guten Abend!'], 'Guten Abent')).toMatchObject({ result: 'correctWithTypo', typoWords: ['abend'] });
    expect(grade(['Ich wohne in Berlin.'], 'Ich whone in Berlin')).toMatchObject({ result: 'correctWithTypo' });
  });

  it('keeps word order strict (V2)', () => {
    expect(grade(['Heute spiele ich Fußball.'], 'Heute ich spiele Fußball')).toMatchObject({ result: 'wrong' });
  });

  describe('capitals (SPEC §6.4)', () => {
    const strict = (answers: string[], typed: string) =>
      gradeTypeAnswer({ ...toGerman(answers), caseStrict: true }, typed, { courseWords, usedHint: false, languages: { source: tr, target: de } });

    it('accepts a noun typed in lower case, naming the words to capitalise', () => {
      expect(grade(['Ich habe einen Hund.'], 'ich habe einen hund')).toMatchObject({ result: 'correct', caseWords: ['Hund'] });
      expect(grade(['Guten Morgen!'], 'guten morgen')).toMatchObject({ result: 'correct', caseWords: ['Morgen'] });
    });

    it('does not check the first word of a sentence, or a correctly written answer', () => {
      expect(grade(['Hallo! Wie heißt du?'], 'hallo wie heißt du').caseWords).toBeUndefined();
      expect(grade(['Ich habe einen Hund.'], 'ich habe einen Hund').caseWords).toBeUndefined();
    });

    it('does not check the polite Sie, Ihnen and Ihr', () => {
      expect(grade(['Wie heißen Sie?'], 'wie heißen sie').caseWords).toBeUndefined();
    });

    it('combines with a typo and with missing special letters', () => {
      expect(grade(['Das ist ein Mädchen.'], 'das ist ein maedchen')).toMatchObject({ result: 'correct', asciiFallback: true, caseWords: ['Mädchen'] });
      expect(grade(['Guten Abend!'], 'guten abent')).toMatchObject({ result: 'correctWithTypo', caseWords: ['Abend'] });
    });

    it('is wrong in an exercise that grades capitals strictly', () => {
      expect(strict(['Ich habe einen Hund.'], 'ich habe einen hund')).toMatchObject({ result: 'wrong', caseWords: ['Hund'] });
      expect(strict(['Ich habe einen Hund.'], 'Ich habe einen Hund')).toMatchObject({ result: 'correct' });
    });

    it('can treat the first word as part of a sentence (fill in the blank)', () => {
      const outcome = gradeTypeAnswer(toGerman(['Hund']), 'hund', {
        courseWords, usedHint: false, languages: { source: tr, target: de }, firstWordStartsSentence: false,
      });
      expect(outcome).toMatchObject({ result: 'correct', caseWords: ['Hund'] });
    });
  });
});
