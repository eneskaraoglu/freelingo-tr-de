import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import langPair from '../langpair.json';

// The privacy policy is published on the owner's site repo
// (eneskaraoglu.github.io, folder <slug>/privacy/) at privacyPolicyUrl;
// docs/privacy/index.html is its source, copied there unchanged.
const root = join(__dirname, '..');
const page = join(root, 'docs', 'privacy', 'index.html');

describe('privacy policy page (docs/privacy, published on the owner site)', () => {
  it('lives where privacyPolicyUrl points', () => {
    const url = new URL(langPair.privacyPolicyUrl);
    expect(url.hostname).toMatch(/^[a-z0-9-]+\.github\.io$/);
    expect(url.pathname).toBe(`/${langPair.slug}/privacy/`);
    expect(existsSync(page)).toBe(true);
  });

  it('names this app and says what the app actually does with data', () => {
    const html = readFileSync(page, 'utf8');
    expect(html).toMatch(/<html lang="tr">/i);
    expect(html).toContain(langPair.storeTitle);
    expect(html).toContain(langPair.packageName);
    // The facts the Play Console Data safety form is answered with (docs/RELEASE.md §3).
    for (const fact of ['data-fact="no-collection"', 'data-fact="on-device"', 'data-fact="local-notifications"', 'data-fact="tts"', 'data-fact="no-microphone"', 'data-fact="delete"']) {
      expect(html).toContain(fact);
    }
    expect(html).not.toMatch(/İngilizce Öğren|Learn English/);
  });
});
