import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import langPair from '../langpair.json';

// The privacy policy is served by this repo's GitHub Pages from docs/
// (https://<owner>.github.io/<repo>/privacy/ → docs/privacy/index.html).
const root = join(__dirname, '..');
const page = join(root, 'docs', 'privacy', 'index.html');

describe('privacy policy page (docs/privacy, GitHub Pages)', () => {
  it('lives where privacyPolicyUrl points', () => {
    const url = new URL(langPair.privacyPolicyUrl);
    expect(url.hostname).toMatch(/^[a-z0-9-]+\.github\.io$/);
    expect(url.pathname).toBe(`/${langPair.slug}/privacy/`);
    expect(existsSync(page)).toBe(true);
  });

  it('is served as plain HTML (no Jekyll build of the Markdown docs)', () => {
    expect(existsSync(join(root, 'docs', '.nojekyll'))).toBe(true);
  });

  it('names this app and says what the app actually does with data', () => {
    const html = readFileSync(page, 'utf8');
    expect(html).toContain('<html lang="tr">');
    expect(html).toContain(langPair.storeTitle);
    expect(html).toContain(langPair.packageName);
    // The facts the Play Console Data safety form is answered with (docs/RELEASE.md §3).
    for (const fact of ['data-fact="no-collection"', 'data-fact="on-device"', 'data-fact="local-notifications"', 'data-fact="tts"', 'data-fact="no-microphone"', 'data-fact="delete"']) {
      expect(html).toContain(fact);
    }
    expect(html).not.toMatch(/İngilizce Öğren|Learn English/);
  });
});
