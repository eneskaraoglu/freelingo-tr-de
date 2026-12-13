import * as Speech from 'expo-speech';

import { langPair } from '../../config/langPair';
import { pickVoice } from '../../core/voice';

// On-device speech in the target language (langpair.json ttsLocale;
// docs/spikes/tts.md). The voice list is read once and cached; if it cannot
// be read, the platform picks a voice by language.
const LANGUAGE = langPair.ttsLocale;
let voicePromise: Promise<string | undefined> | null = null;

function targetVoice(): Promise<string | undefined> {
  voicePromise ??= Speech.getAvailableVoicesAsync()
    .then((voices) => pickVoice(voices, LANGUAGE))
    .catch(() => undefined);
  return voicePromise;
}

export async function speakTarget(text: string, rate: number): Promise<void> {
  const voice = await targetVoice();
  await Speech.stop();
  Speech.speak(text, { language: LANGUAGE, rate, ...(voice ? { voice } : {}) });
}
