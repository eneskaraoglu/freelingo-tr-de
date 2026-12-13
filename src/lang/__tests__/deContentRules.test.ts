import { de } from '../de';

// German word rules for items (validator rule 14, PROGRESS.md Phase 4).
const check = (item: { text: string; pos?: string; lex?: Record<string, unknown> }) => de.checkItem!(item);

describe('German item rules', () => {
  it('needs a noun written with the article of its gender and a capital, and its plural', () => {
    expect(check({ text: 'der Hund', pos: 'noun', lex: { gender: 'm', plural: 'die Hunde' } })).toEqual([]);
    expect(check({ text: 'die Milch', pos: 'noun', lex: { gender: 'f', pluralNone: true } })).toEqual([]);
    expect(check({ text: 'das Haus', pos: 'noun', lex: { gender: 'n', plural: 'die Häuser' } })).toEqual([]);
    expect(check({ text: 'Hund', pos: 'noun', lex: { gender: 'm', plural: 'die Hunde' } })).toEqual([
      'a noun starts with its article "der" (gender m)',
    ]);
    expect(check({ text: 'die Hund', pos: 'noun', lex: { gender: 'm', plural: 'die Hunde' } })).toEqual([
      'a noun starts with its article "der" (gender m)',
    ]);
    expect(check({ text: 'der hund', pos: 'noun', lex: { gender: 'm', plural: 'die Hunde' } })).toEqual(['a noun is written with a capital: "der Hund"']);
    expect(check({ text: 'der Hund', pos: 'noun' })).toEqual(['a noun needs lex.gender', 'a noun needs lex.plural or lex.pluralNone']);
    expect(check({ text: 'der Hund', pos: 'noun', lex: { gender: 'm', plural: 'Hunde' } })).toEqual(['lex.plural starts with "die": "die Hunde"']);
  });

  it('allows plural-only nouns written with "die" (die Eltern)', () => {
    expect(check({ text: 'die Eltern', pos: 'noun', lex: { pluralOnly: true } })).toEqual([]);
  });

  it('needs the present tense and the Perfekt auxiliary of a verb', () => {
    const present = { ich: 'spreche', du: 'sprichst', er: 'spricht', wir: 'sprechen', ihr: 'sprecht', sie: 'sprechen' };
    expect(check({ text: 'sprechen', pos: 'verb', lex: { present, aux: 'haben', partizip2: 'gesprochen' } })).toEqual([]);
    expect(check({ text: 'sprechen', pos: 'verb', lex: { aux: 'haben' } })).toEqual(['a verb needs lex.present']);
    expect(check({ text: 'sprechen', pos: 'verb', lex: { present } })).toEqual(['a verb needs lex.aux']);
  });

  it('needs a separable verb to start with its prefix', () => {
    const present = { ich: 'stehe auf', du: 'stehst auf', er: 'steht auf', wir: 'stehen auf', ihr: 'steht auf', sie: 'stehen auf' };
    expect(check({ text: 'aufstehen', pos: 'verb', lex: { present, aux: 'sein', separablePrefix: 'auf' } })).toEqual([]);
    expect(check({ text: 'stehen', pos: 'verb', lex: { present, aux: 'sein', separablePrefix: 'auf' } })).toEqual([
      'a separable verb starts with its prefix "auf"',
    ]);
  });

  it('needs the case a preposition takes', () => {
    expect(check({ text: 'mit', pos: 'preposition', lex: { governs: 'dat' } })).toEqual([]);
    expect(check({ text: 'mit', pos: 'preposition' })).toEqual(['a preposition needs lex.governs']);
  });

  it('has no rules for other parts of speech', () => {
    expect(check({ text: 'hallo', pos: 'interjection' })).toEqual([]);
    expect(check({ text: 'guten Morgen' })).toEqual([]);
  });
});
