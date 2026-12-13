import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// The project's Claude Code settings enforce CLAUDE.md's git and secret rules.
const settings = JSON.parse(readFileSync(join(__dirname, '..', '.claude', 'settings.json'), 'utf8')) as {
  attribution?: { commit?: string; pr?: string };
  permissions: { allow?: string[]; ask?: string[]; deny?: string[] };
};

describe('.claude/settings.json', () => {
  it('adds no AI attribution to commits or pull requests', () => {
    expect(settings.attribution).toEqual({ commit: '', pr: '' });
  });

  it('asks before any git push', () => {
    expect(settings.permissions.ask).toContain('Bash(git push:*)');
    expect(settings.permissions.allow?.some((rule) => rule.startsWith('Bash(git push'))).toBe(false);
  });

  it.each(['Read(./.env)', 'Read(./.env.*)', 'Read(./keystore.properties)', 'Read(**/*.jks)', 'Read(**/*.keystore)', 'Read(**/google-services.json)'])(
    'denies %s',
    (rule) => {
      expect(settings.permissions.deny).toContain(rule);
    },
  );
});
