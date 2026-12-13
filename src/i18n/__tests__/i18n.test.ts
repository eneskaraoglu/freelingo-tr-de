import { langPair } from '../../config/langPair';
import { t } from '../index';
import { trStrings } from '../tr';

const forPair = (targetLang: string) => trStrings({ appName: 'Freelingo', targetLang });

describe('Turkish interface text', () => {
  it('is the catalog of the source language, built for this pair', () => {
    expect(langPair.sourceLang).toBe('tr');
    // Functions are rebuilt per call, so compare the texts.
    expect(JSON.stringify(t)).toBe(JSON.stringify(trStrings(langPair)));
    expect(t.lesson.correctAnswer('x')).toBe(trStrings(langPair).lesson.correctAnswer('x'));
  });

  it('uses the app name from langpair.json', () => {
    expect(t.appName).toBe(langPair.appName);
    expect(t.reminders.title).toBe(langPair.appName);
  });

  it('names German with the right Turkish forms', () => {
    const de = forPair('de');
    expect(de.welcome.tagline).toBe('Ücretsiz Almanca öğren');
    expect(de.lesson.selectMeaning['toTarget']).toBe('Almancası hangisi?');
    expect(de.lesson.typeAnswer['toTarget']).toBe('Bunu Almanca yaz');
    expect(de.reminders.messages).toContain('Birkaç dakikalık Almanca için güzel bir zaman.');
    expect(de.reminders.messages).toContain('Almanca pratiği için birkaç dakikan var mı?');
  });

  it('names English the same way, so the tr -> en texts stay as they were', () => {
    const en = forPair('en');
    expect(en.welcome.tagline).toBe('Ücretsiz İngilizce öğren');
    expect(en.lesson.selectMeaning['toTarget']).toBe('İngilizcesi hangisi?');
    expect(en.lesson.typeAnswer['toTarget']).toBe('Bunu İngilizce yaz');
  });

  it('never names another target language', () => {
    expect(JSON.stringify(forPair('de'))).not.toMatch(/İngilizce|English/);
  });

  it('refuses a target language without Turkish names', () => {
    expect(() => forPair('xx')).toThrow('No Turkish name for the language "xx"');
  });
});
