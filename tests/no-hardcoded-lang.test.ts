import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

// CLAUDE.md: all pair-specific values live in langpair.json; the app code in
// src/ never names a language, locale, language pair, package or course.
// Language knowledge lives in src/lang/<code> (profiles) and src/i18n/<code>
// (interface text); src/config/langPair.ts reads langpair.json. Comments may
// give examples ("der Hund"), so they are not checked.

const root = join(__dirname, '..');
const allowed = ['src/lang/', 'src/i18n/', 'src/config/langPair.ts', 'src/data/generated/'];

const LANGS = 'en|tr|de|zh|fr|es|it|ar|ru|ja|ko|pt|nl|pl';
const rules: [string, RegExp][] = [
  ['language pair or course ID', new RegExp(`['"\`/](?:${LANGS})-(?:${LANGS})(?=['"\`./])`)],
  ['locale', /['"`][a-z]{2,3}[-_][A-Z]{2}['"`]/],
  ['language code', new RegExp(`['"\`](?:${LANGS})['"\`]`)],
  ['language name', /\b(?:English|German|Turkish|Chinese|Deutsch|Englisch|İngilizce|Almanca|Türkçe|Çince)\b/],
  ['package name', /com\.freelingo/],
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const path = join(dir, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : sourceFiles(path);
    return /\.tsx?$/.test(e.name) ? [path] : [];
  });
}

// Blanks out comments but keeps line numbers; strings stay as they are.
export function stripComments(code: string): string {
  return code.replace(/\/\*[\s\S]*?\*\/|(^|[^:'"`\\])\/\/.*$/gm, (match, before: string | undefined) =>
    before === undefined ? match.replace(/[^\n]/g, ' ') : before + ' '.repeat(match.length - before.length),
  );
}

export function findHardCoded(code: string): string[] {
  return stripComments(code)
    .split('\n')
    .flatMap((line, i) => rules.filter(([, re]) => re.test(line)).map(([what]) => `line ${i + 1}: ${what}: ${line.trim()}`));
}

describe('no hard-coded language in src/ (CLAUDE.md)', () => {
  it('finds each kind of hard-coded value, but not in comments', () => {
    expect(findHardCoded("const id = 'en-tr';")).toHaveLength(1);
    expect(findHardCoded("import x from '../content/tr-de/items.json';")).toHaveLength(1);
    expect(findHardCoded("Speech.speak(t, { language: 'de-DE' });")).toHaveLength(1);
    expect(findHardCoded("a.localeCompare(b, 'en');")).toHaveLength(1);
    expect(findHardCoded('const label = `Write it in German`;')).toHaveLength(1);
    expect(findHardCoded("const pkg = 'com.freelingo.tr.de';")).toHaveLength(1);
    expect(findHardCoded('// German: der Hund\n/* tr -> de, "en-tr" */\nconst x = 1;')).toEqual([]);
    expect(findHardCoded("const url = 'https://example.org/a'; // English")).toEqual([]);
    expect(findHardCoded("const s = 'side-effect'; const t = 'en'.length;")).toHaveLength(1);
  });

  const files = sourceFiles(join(root, 'src'))
    .map((f) => relative(root, f).split(sep).join('/'))
    .filter((f) => !allowed.some((a) => f.startsWith(a)));

  it.each(files)('%s', (file) => {
    expect(findHardCoded(readFileSync(join(root, file), 'utf8'))).toEqual([]);
  });
});
