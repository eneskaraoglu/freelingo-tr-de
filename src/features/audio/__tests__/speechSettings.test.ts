import { Linking, Platform } from 'react-native';

import { openSpeechSettings } from '../speechSettings';

describe('openSpeechSettings', () => {
  afterEach(() => jest.restoreAllMocks());

  it('opens the text-to-speech settings on Android', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    const sendIntent = jest.spyOn(Linking, 'sendIntent').mockResolvedValue(undefined);
    await openSpeechSettings();
    expect(sendIntent).toHaveBeenCalledWith('com.android.settings.TTS_SETTINGS');
  });

  it('falls back to the app settings when that screen is missing, and on iOS', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    jest.spyOn(Linking, 'sendIntent').mockRejectedValue(new Error('no activity'));
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
    await openSpeechSettings();
    expect(openSettings).toHaveBeenCalledTimes(1);
    jest.replaceProperty(Platform, 'OS', 'ios');
    await openSpeechSettings();
    expect(openSettings).toHaveBeenCalledTimes(2);
  });
});
