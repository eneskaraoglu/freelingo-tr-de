/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import type { Profile } from '../../../core/types';
import { openSpeechSettings } from '../../audio/speechSettings';

jest.mock('../../audio/speechSettings', () => ({ openSpeechSettings: jest.fn(async () => undefined) }));

const profile: Profile = {
  courseId: 'test',
  createdAt: '2026-10-17T09:00:00.000Z',
  dailyGoal: 1,
  startingPoint: 'new',
  reminderEnabled: false,
  reminderTime: null,
  freezesHeld: 1,
  showStreak: true,
  speechRate: 'normal',
  soundEffects: true,
  reminderAsked: true,
  theme: 'system',
};

describe('voice missing card on the path', () => {
  it('explains that listening is skipped and opens the phone’s speech settings', async () => {
    await renderApp({ profile, voice: 'missing' });
    expect(await screen.findByText('Almanca ses yüklü değil')).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: 'Ses ayarlarını aç' }));
    expect(openSpeechSettings).toHaveBeenCalled();
  });

  it('is not shown when the voice is there or cannot be checked', async () => {
    await renderApp({ profile, voice: 'ok' });
    await screen.findByTestId('path-screen');
    expect(screen.queryByText('Almanca ses yüklü değil')).toBeNull();
  });
});
