// CI: checks the messages of the commits a push or pull request adds with the
// same rules as the commit-msg hook (.githooks/rules.js), so commits made
// without the hooks (web edits, other machines) are caught too.
//   node scripts/check-commits.js            (range from the GitHub env, or the last commit)
//   node scripts/check-commits.js <range>    (e.g. origin/main..HEAD)
const { execFileSync } = require('node:child_process');
const { checkCommitMessage } = require('../.githooks/rules');

const NO_COMMIT = /^0+$/;

/** The git range to check for this CI event. */
function rangeFor(env) {
  if (env.GITHUB_EVENT_NAME === 'pull_request' && env.GITHUB_BASE_REF) return `origin/${env.GITHUB_BASE_REF}..HEAD`;
  if (env.GITHUB_EVENT_NAME === 'push' && env.BEFORE && !NO_COMMIT.test(env.BEFORE)) return `${env.BEFORE}..HEAD`;
  return 'HEAD~1..HEAD';
}

/** Problems in `git log --format=%h%x01%B%x00` output, one line per problem. */
function checkCommits(log) {
  return log
    .split('\u0000')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .flatMap((entry) => {
      const [hash, message = ''] = entry.split('\u0001');
      return checkCommitMessage(message).map((problem) => `${hash}: ${problem}`);
    });
}

if (require.main === module) {
  const range = process.argv[2] ?? rangeFor(process.env);
  const log = execFileSync('git', ['log', '--no-merges', '--format=%h%x01%B%x00', range], { encoding: 'utf8' });
  const problems = checkCommits(log);
  if (problems.length > 0) {
    console.error(`Commit messages in ${range} break the git rules (CLAUDE.md):`);
    for (const p of problems) console.error(`  - ${p}`);
    process.exit(1);
  }
  console.log(`Commit messages in ${range}: OK`);
}

module.exports = { checkCommits, rangeFor };
