import raw from '../../../langpair.json';
import { langPair, parseLangPair } from '../langPair';

const valid = {
  sourceLang: 'tr',
  targetLang: 'de',
  pairId: 'tr-de',
  packageName: 'com.freelingo.tr.de',
  ttsLocale: 'de-DE',
  appName: 'Freelingo',
  storeTitle: 'Freelingo: Almanca Öğren',
  slug: 'freelingo-tr-de',
  dbName: 'freelingo-tr-de.db',
  brandColor: '#0F7B6C',
  privacyPolicyUrl: 'https://example.github.io/freelingo-tr-de/privacy/',
  signingPropertyPrefix: 'FREELINGO_TR_DE_UPLOAD',
};

const problemsWith = (patch: Record<string, unknown>) => {
  try {
    parseLangPair({ ...valid, ...patch });
    return 'valid';
  } catch (e) {
    return (e as Error).message;
  }
};

describe('langpair.json', () => {
  it('is valid and exported unchanged', () => {
    expect(langPair).toEqual(raw);
  });

  it('accepts a well-formed pair', () => {
    expect(parseLangPair(valid)).toEqual(valid);
  });
});

describe('parseLangPair rejects', () => {
  it.each([
    ['a missing field', { appName: undefined }, 'appName'],
    ['an unknown field', { extra: 1 }, 'extra'],
    ['a language code that is not ISO 639', { targetLang: 'deu-DE' }, 'targetLang'],
    ['the same source and target', { targetLang: 'tr', pairId: 'tr-tr', ttsLocale: 'tr-TR' }, 'different'],
    ['a pairId that is not source-target', { pairId: 'de-tr' }, 'pairId'],
    ['an invalid Android package', { packageName: 'com.freelingo.tr-de' }, 'packageName'],
    ['a TTS locale of another language', { ttsLocale: 'en-US' }, 'ttsLocale'],
    ['a store title over 30 characters (Google Play limit)', { storeTitle: 'Freelingo: Almanca Öğren Ücretsiz' }, 'storeTitle'],
    ['a slug with capitals', { slug: 'Freelingo-tr-de' }, 'slug'],
    ['a database name without .db', { dbName: 'freelingo-tr-de' }, 'dbName'],
    ['a brand color that is not #RRGGBB', { brandColor: 'teal' }, 'brandColor'],
    ['a privacy policy URL without https', { privacyPolicyUrl: 'http://example.org/privacy/' }, 'privacyPolicyUrl'],
    ['a signing prefix that is not a Gradle property name', { signingPropertyPrefix: 'freelingo-upload' }, 'signingPropertyPrefix'],
  ])('%s', (_name, patch, mention) => {
    expect(problemsWith(patch)).toContain(mention);
  });
});
