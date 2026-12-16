/**
 * scripts/install-hooks.js
 * Installs a local git pre-push hook that blocks force-pushes or stale pushes
 * to main so posts published via /admin.html on GitHub are never overwritten.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const HOOKS_DIR = path.join(ROOT, '.git', 'hooks');
const PRE_PUSH_PATH = path.join(HOOKS_DIR, 'pre-push');

const HOOK_CONTENT = `#!/bin/sh
# Installed by scripts/install-hooks.js — protects blog posts on main from stale/force pushes.
remote="$1"
while read local_ref local_sha remote_ref remote_sha; do
  if [ "$remote_ref" = "refs/heads/main" ]; then
    git -c safe.directory='*' fetch --quiet "$remote" main || exit 1
    origin_sha=$(git -c safe.directory='*' rev-parse --verify "$remote/main" 2>/dev/null)
    if [ -n "$origin_sha" ] && ! git -c safe.directory='*' merge-base --is-ancestor "$origin_sha" "$local_sha"; then
      echo ""
      echo "❌ Push blocked: origin/main has newer commits (likely posts from /admin.html)."
      echo "   Run 'npm run sync' (or 'git pull --rebase') before pushing so you don't lose blog posts."
      echo ""
      exit 1
    fi
  fi
done
exit 0
`;

function install() {
  if (!fs.existsSync(path.join(ROOT, '.git'))) return;
  fs.mkdirSync(HOOKS_DIR, { recursive: true });
  fs.writeFileSync(PRE_PUSH_PATH, HOOK_CONTENT, { mode: 0o755 });
  console.log('✔ Installed .git/hooks/pre-push post-protection hook.');
}

install();
