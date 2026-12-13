import type { SpeechRate } from './types';

// Voice and speed choices for on-device speech (docs/spikes/tts.md).

const sameLanguage = (a: string, b: string) => a.replace('_', '-').toLowerCase() === b.toLowerCase();

const languageOf = (locale: string) => locale.split(/[-_]/)[0]!.toLowerCase();

// Prefer a voice of the exact locale ("de-DE"), then of another country of
// the same language ("de-AT"); within each, an offline voice (identifier
// ending in "-local") first. Undefined = let the platform choose by language.
export function pickVoice(voices: readonly { identifier: string; language: string }[], language: string): string | undefined {
  const best = (matching: readonly { identifier: string }[]) => (matching.find((v) => v.identifier.endsWith('-local')) ?? matching[0])?.identifier;
  return (
    best(voices.filter((v) => sameLanguage(v.language, language))) ??
    best(voices.filter((v) => languageOf(v.language) === languageOf(language)))
  );
}

export type VoiceStatus = 'ok' | 'missing' | 'unknown';

// Can the phone speak this language? An empty list means the voices could
// not be read (some engines answer late), so nothing is claimed.
export function voiceStatus(voices: readonly { identifier: string; language: string }[], language: string): VoiceStatus {
  if (voices.length === 0) return 'unknown';
  return pickVoice(voices, language) ? 'ok' : 'missing';
}

// Normal 1.0, "slow" setting 0.7 (SPEC §8.8); the slow-play button is
// slower than either (SPEC §8.4).
export function speechRate(setting: SpeechRate, slowButton: boolean): number {
  if (slowButton) return 0.6;
  return setting === 'slow' ? 0.7 : 1;
}
