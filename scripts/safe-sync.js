/**
 * scripts/safe-sync.js
 * Pulls the latest blog posts and images from origin/main without losing
 * uncommitted local edits (uses git pull --rebase --autostash).
 *
 * Run with: npm run sync
 */
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const BRANCH = process.env.GITHUB_BRANCH || 'main';

function runGit(args, opts = {}) {
  return execFileSync('git', ['-c', 'safe.directory=*', ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: 'inherit',
    ...opts,
  });
}

function captureGit(args) {
  return execFileSync('git', ['-c', 'safe.directory=*', ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function syncWithOrigin() {
  const currentBranch = captureGit(['rev-parse', '--abbrev-ref', 'HEAD']);
  if (currentBranch !== BRANCH) {
    console.log(`ℹ Currently on branch "${currentBranch}". Fetching origin/${BRANCH}...`);
    runGit(['fetch', 'origin', BRANCH]);
    console.log(`ℹ Merging origin/${BRANCH} into "${currentBranch}"...`);
    runGit(['merge', '--no-edit', `origin/${BRANCH}`]);
    return;
  }

  console.log(`🔄 Fetching latest posts from origin/${BRANCH}...`);
  runGit(['fetch', 'origin', BRANCH]);

  const behind = parseInt(captureGit(['rev-list', '--count', `HEAD..origin/${BRANCH}`]), 10) || 0;
  if (behind === 0) {
    console.log(`✔ Already up to date with origin/${BRANCH}.`);
    return;
  }

  console.log(`⬇ Pulling ${behind} new commit(s) from origin/${BRANCH} (preserving local changes)...`);
  runGit(['pull', '--rebase', '--autostash', 'origin', BRANCH]);
  console.log(`✔ Synced with origin/${BRANCH}.`);
}

if (require.main === module) {
  try {
    syncWithOrigin();
  } catch (err) {
    console.error('\n❌ Sync stopped. Resolve any conflict above, then run "npm run sync" again.');
    process.exit(1);
  }
}

module.exports = { syncWithOrigin, runGit, captureGit };
