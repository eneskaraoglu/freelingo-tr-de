import type { CourseExercise } from '../../content/buildCourse';
import { targetAnswer } from '../spokenAnswer';

const base = { id: 'x', lessonId: 'l', itemIds: ['item.a'], targetItemIds: ['item.a'] };

describe('targetAnswer: what the feedback panel can read aloud (SPEC §8.4)', () => {
  it('is the target-language answer of an exercise answered in the target language', () => {
    const pick: CourseExercise = { ...base, type: 'selectMeaning', direction: 'toTarget', prompt: 'lütfen', choices: ['ja', 'bitte'], answerIndex: 1 };
    const tiles: CourseExercise = { ...base, type: 'wordBank', direction: 'toTarget', prompt: 'Evet, lütfen.', answer: 'Ja, bitte.', distractors: [] };
    const typed: CourseExercise = { ...base, type: 'typeAnswer', direction: 'toTarget', prompt: 'Merhaba!', answers: ['Hallo!', 'Hi!'] };
    const heard: CourseExercise = { ...base, type: 'listenTap', answer: 'Nein, danke.', distractors: [], slowAudio: true };
    expect(targetAnswer(pick)).toBe('bitte');
    expect(targetAnswer(tiles)).toBe('Ja, bitte.');
    expect(targetAnswer(typed)).toBe('Hallo!');
    expect(targetAnswer(heard)).toBe('Nein, danke.');
  });

  it('is the whole sentence of a fill-in-the-blank', () => {
    const blank: CourseExercise = { ...base, type: 'fillBlank', sentence: 'Sie ___ meine Schwester.', answers: ['ist'] };
    expect(targetAnswer(blank)).toBe('Sie ist meine Schwester.');
  });

  it('is null when the answer is in the source language: the target prompt has its own button', () => {
    const pick: CourseExercise = { ...base, type: 'selectMeaning', direction: 'toSource', prompt: 'bitte', choices: ['evet', 'lütfen'], answerIndex: 1 };
    const tiles: CourseExercise = { ...base, type: 'wordBank', direction: 'toSource', prompt: 'Ja, bitte.', answer: 'Evet, lütfen.', distractors: [] };
    const typed: CourseExercise = { ...base, type: 'typeAnswer', direction: 'toSource', prompt: 'Hallo!', answers: ['Merhaba!'] };
    expect(targetAnswer(pick)).toBeNull();
    expect(targetAnswer(tiles)).toBeNull();
    expect(targetAnswer(typed)).toBeNull();
  });

  it('is null for exercises with many answers or their own audio', () => {
    const pairs: CourseExercise = { ...base, type: 'matchPairs', pairs: [{ itemId: 'item.a', target: 'ja', source: 'evet' }] };
    expect(targetAnswer(pairs)).toBeNull();
  });
});
