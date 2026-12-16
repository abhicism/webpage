/**
 * scripts/safe-deploy.js
 * Safe deployment flow that guarantees blog posts published via /admin.html
 * are never overwritten:
 *   1. Syncs local repo with origin/main (pulls remote posts/images first)
 *   2. Runs build.js to verify all posts compile into public/
 *   3. Commits any local changes (if present) and pushes to origin/main
 *      (never force-pushing), triggering Vercel's automatic Git deployment.
 *
 * Run with: npm run deploy
 * Optional commit message: npm run deploy -- "Update hero section"
 */
const path = require('path');
const { execFileSync } = require('child_process');
const { syncWithOrigin, runGit, captureGit } = require('./safe-sync');

const ROOT = path.resolve(__dirname, '..');
const BRANCH = process.env.GITHUB_BRANCH || 'main';

function main() {
  syncWithOrigin();

  console.log('\n🔨 Verifying build...');
  execFileSync(process.execPath, [path.join(ROOT, 'build.js')], {
    cwd: ROOT,
    stdio: 'inherit',
  });

  const currentBranch = captureGit(['rev-parse', '--abbrev-ref', 'HEAD']);
  const status = captureGit(['status', '--porcelain']);

  if (status) {
    const msg = process.argv.slice(2).join(' ').trim() || 'Update site';
    console.log(`\n📦 Committing local changes ("${msg}")...`);
    runGit(['add', '-A']);
    runGit(['commit', '-m', msg]);
  }

  let hasRemoteBranch = true;
  try {
    captureGit(['rev-parse', '--verify', `origin/${currentBranch}`]);
  } catch {
    hasRemoteBranch = false;
  }

  if (!hasRemoteBranch) {
    console.log(`\n🚀 Pushing new branch "${currentBranch}" to origin...`);
    runGit(['push', '-u', 'origin', currentBranch]);
    console.log('✔ Pushed branch safely (open a PR into main to deploy to production).');
    return;
  }

  const ahead = parseInt(captureGit(['rev-list', '--count', `origin/${currentBranch}..HEAD`]), 10) || 0;
  if (ahead > 0) {
    console.log(`\n🚀 Pushing ${ahead} commit(s) to origin/${currentBranch} (Vercel will deploy automatically)...`);
    runGit(['push', 'origin', currentBranch]);
    console.log('✔ Deployed via GitHub → Vercel with all blog posts preserved.');
  } else {
    console.log(`\n✔ Nothing new to push — origin/${currentBranch} is already deployed and up to date.`);
  }

  if (currentBranch !== BRANCH) {
    console.log(`ℹ Note: pushed branch "${currentBranch}". Open a PR into "${BRANCH}" to publish to production.`);
  }
}

try {
  main();
} catch (err) {
  console.error('\n❌ Safe deploy stopped. No remote posts were overwritten.');
  process.exit(1);
}
