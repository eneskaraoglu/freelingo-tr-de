import { pickVoice, speechRate, voiceStatus } from '../voice';

const voice = (identifier: string, language: string) => ({ identifier, language });

describe('pickVoice (docs/spikes/tts.md)', () => {
  it('prefers an offline ("-local") voice for the language', () => {
    expect(
      pickVoice(
        [voice('en-us-x-sfg-network', 'en-US'), voice('en-us-x-tpf-local', 'en-US'), voice('tr-tr-x-tmc-local', 'tr-TR')],
        'en-US',
      ),
    ).toBe('en-us-x-tpf-local');
  });

  it('falls back to any voice of the language', () => {
    expect(pickVoice([voice('en-us-x-sfg-network', 'en-US')], 'en-US')).toBe('en-us-x-sfg-network');
  });

  it('matches the language code case-insensitively and with _ or -', () => {
    expect(pickVoice([voice('v1', 'en_us')], 'en-US')).toBe('v1');
  });

  it('uses a voice of another country of the language when the locale has none (de-AT for de-DE)', () => {
    expect(pickVoice([voice('tr-tr-x-tmc-local', 'tr-TR'), voice('de-at-x-net', 'de-AT')], 'de-DE')).toBe('de-at-x-net');
    expect(pickVoice([voice('de-at-x-net', 'de-AT'), voice('de-de-x-net', 'de-DE')], 'de-DE')).toBe('de-de-x-net');
  });

  it('returns undefined when there is no voice for the language', () => {
    expect(pickVoice([voice('tr-tr-x-tmc-local', 'tr-TR')], 'en-US')).toBeUndefined();
  });
});

describe('voiceStatus (German voice missing card)', () => {
  it('is ok when a voice of the language exists, from any country', () => {
    expect(voiceStatus([voice('de-at-x', 'de-AT')], 'de-DE')).toBe('ok');
  });

  it('is missing when the phone lists voices but none of the language', () => {
    expect(voiceStatus([voice('tr-tr-x', 'tr-TR'), voice('en-us-x', 'en-US')], 'de-DE')).toBe('missing');
  });

  it('is unknown when the phone lists no voices at all (the list could not be read)', () => {
    expect(voiceStatus([], 'de-DE')).toBe('unknown');
  });
});

describe('speechRate (SPEC §8.4, §8.8)', () => {
  it('uses 1.0 normally and 0.7 for the slow setting; the slow button is slower still', () => {
    expect(speechRate('normal', false)).toBe(1);
    expect(speechRate('slow', false)).toBe(0.7);
    expect(speechRate('normal', true)).toBe(0.6);
    expect(speechRate('slow', true)).toBe(0.6);
  });
});
