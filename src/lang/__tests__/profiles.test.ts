import { langPair } from '../../config/langPair';
import { normalizeAnswer } from '../../core/grading/normalize';
import { pairLanguages, profileFor } from '../index';

describe('language profiles', () => {
  it('exist for both sides of this pair', () => {
    const { source, target } = pairLanguages(langPair.sourceLang, langPair.targetLang);
    expect(source.code).toBe(langPair.sourceLang);
    expect(target.code).toBe(langPair.targetLang);
  });

  it.each(['tr', 'en', 'de'])('%s has its own code and locale', (code) => {
    const profile = profileFor(code);
    expect(profile.code).toBe(code);
    expect(profile.locale.startsWith(code)).toBe(true);
  });

  it('refuses a language without a profile', () => {
    expect(() => profileFor('xx')).toThrow('No language profile for "xx"');
  });

  it('lowercases with the language’s own rules', () => {
    expect(normalizeAnswer('IŞIK', profileFor('tr'))).toBe('ışık');
    expect(normalizeAnswer('I', profileFor('en'))).toBe('i');
    expect(normalizeAnswer('Straße', profileFor('de'))).toBe('straße');
  });

  it('expands contractions only where the language has them', () => {
    expect(normalizeAnswer("I'm here", profileFor('en'))).toBe('i am here');
    expect(normalizeAnswer("Wie geht's?", profileFor('de'))).toBe("wie geht's");
  });

  it('folds special letters for Turkish and German, not for English', () => {
    expect(profileFor('tr').foldLetters?.('çiğ')).toBe('cig');
    expect(profileFor('en').foldLetters).toBeUndefined();
    expect(profileFor('de').foldLetters?.('größe über mädchen')).toBe('groesse ueber maedchen');
    expect(profileFor('de').looseFoldLetters?.('schön')).toBe('schon');
  });

  it('keeps the German learning targets strict', () => {
    const de = profileFor('de');
    for (const w of ['der', 'den', 'dem', 'einen', 'keinem', 'meinen', 'unserer', 'ihn', 'ihm', 'ihnen']) expect(de.strictWords.has(w)).toBe(true);
    expect(de.strictWords.has('hund')).toBe(false);
  });

  it('keeps the English learning targets strict', () => {
    const en = profileFor('en');
    for (const w of ['a', 'an', 'the', 'he', 'she', 'it']) expect(en.strictWords.has(w)).toBe(true);
    expect(en.strictSuffixes).toEqual(['s', 'es']);
  });
});
