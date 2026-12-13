import { Linking, Platform } from 'react-native';

// Opens the phone's text-to-speech settings, where a voice for the target
// language can be downloaded (Android); otherwise the app's settings page.
export async function openSpeechSettings(): Promise<void> {
  try {
    if (Platform.OS !== 'ios') {
      await Linking.sendIntent('com.android.settings.TTS_SETTINGS');
      return;
    }
  } catch {
    // Some Android builds have no such screen; fall through.
  }
  await Linking.openSettings().catch(() => undefined);
}
