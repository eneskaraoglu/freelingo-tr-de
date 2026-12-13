// eslint-disable-next-line @typescript-eslint/no-require-imports
const { checkCommits, rangeFor } = require('../check-commits') as {
  checkCommits: (log: string) => string[];
  rangeFor: (env: Record<string, string | undefined>) => string | null;
};

describe('check-commits (CI commit message lint)', () => {
  it('reports each bad commit with its hash and problem', () => {
    const log = ['abc1234\u0001feat: good one\n\nbody', 'def5678\u0001bad message', '9999999\u0001fix: x\n\nGenerated with Claude Code'].join('\u0000');
    expect(checkCommits(log)).toEqual([
      expect.stringMatching(/^def5678: header must follow Conventional Commits/),
      expect.stringMatching(/^9999999: AI attribution/),
    ]);
  });

  it('accepts an empty range', () => {
    expect(checkCommits('')).toEqual([]);
  });

  it('checks a pull request from its base branch', () => {
    expect(rangeFor({ GITHUB_EVENT_NAME: 'pull_request', GITHUB_BASE_REF: 'main' })).toBe('origin/main..HEAD');
  });

  it('checks a push from the previous head, or only the last commit for a new branch', () => {
    expect(rangeFor({ GITHUB_EVENT_NAME: 'push', BEFORE: 'a1b2c3' })).toBe('a1b2c3..HEAD');
    expect(rangeFor({ GITHUB_EVENT_NAME: 'push', BEFORE: '0000000000000000000000000000000000000000' })).toBe('HEAD~1..HEAD');
  });

  it('checks the last commit when run by hand', () => {
    expect(rangeFor({})).toBe('HEAD~1..HEAD');
  });
});
