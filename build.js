/**
 * build.js
 * Reads every Markdown file in /posts, turns it into a blog post object,
 * and writes /public/blog-data.js (window.BLOG_POSTS / window.BLOG_TAGS).
 * Also copies index.html into /public so the whole site deploys from one folder.
 *
 * Run with:  npm run build
 * No dependencies — plain Node.js (fs/path only).
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = __dirname;
const POSTS_DIR = path.join(ROOT, 'posts');
const OUT_DIR = path.join(ROOT, 'public');

function runGit(args, opts = {}) {
  return execFileSync('git', ['-c', 'safe.directory=*', ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 8000,
    stdio: ['ignore', 'pipe', 'pipe'],
    ...opts,
  }).trim();
}

/**
 * Prevents accidental local builds/deploys when local git is behind origin/main
 * (which commonly happens after publishing posts via /admin.html on the live site).
 */
function ensureLocalNotBehind() {
  if (process.env.VERCEL === '1') return;
  if (!fs.existsSync(path.join(ROOT, '.git'))) return;

  try {
    runGit(['fetch', '--quiet', 'origin']);
  } catch {
    console.warn('⚠️  Could not reach origin to check for newer remote posts (offline?).');
    return;
  }

  const branch = process.env.GITHUB_BRANCH || 'main';
  let behind = 0;
  try {
    const out = runGit(['rev-list', '--count', `HEAD..origin/${branch}`]);
    behind = parseInt(out, 10) || 0;
  } catch {
    return;
  }

  if (behind > 0 && process.env.ALLOW_STALE_BUILD !== '1') {
    console.error(
      `\n❌ Build stopped: your local repo is ${behind} commit(s) behind origin/${branch}.\n` +
      `   Those remote commits likely contain blog posts published via /admin.html.\n` +
      `   Run "npm run sync" (or "git pull --rebase") first so you don't lose posts.\n` +
      `   (If you really want a local-only build without pulling, set ALLOW_STALE_BUILD=1.)\n`
    );
    process.exit(1);
  }
}

/**
 * Safety net for manual `vercel` CLI uploads (`!VERCEL_GIT_COMMIT_SHA`):
 * preserves remote posts from GitHub if the uploaded local /posts folder was stale.
 */
async function fetchRemotePostsIfCliUpload(existingFiles) {
  if (process.env.VERCEL !== '1' || process.env.VERCEL_GIT_COMMIT_SHA) return [];

  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;
  const branch = process.env.GITHUB_BRANCH || 'main';
  const token = process.env.GITHUB_TOKEN;
  if (!owner || !repo) return [];

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'portfolio-build',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  try {
    const dirRes = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/posts?ref=${encodeURIComponent(branch)}`,
      { headers }
    );
    if (!dirRes.ok) return [];
    const entries = await dirRes.json();
    const existingSet = new Set(existingFiles);
    const missing = (Array.isArray(entries) ? entries : []).filter(
      (e) => e.type === 'file' && e.name.endsWith('.md') && !e.name.startsWith('_') && !existingSet.has(e.name)
    );

    const fetched = await Promise.all(
      missing.map(async (entry) => {
        const res = await fetch(entry.download_url, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
        if (!res.ok) return null;
        return { file: entry.name, raw: await res.text() };
      })
    );
    const valid = fetched.filter(Boolean);
    if (valid.length) {
      console.log(`ℹ Preserved ${valid.length} remote post(s) from GitHub (${owner}/${repo}@${branch}).`);
    }
    return valid;
  } catch (err) {
    console.warn(`⚠️  Could not check GitHub for remote posts during CLI deploy: ${err.message}`);
    return [];
  }
}

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, content: raw.trim() };
  const [, fmBlock, body] = match;
  const data = {};
  fmBlock.split('\n').forEach((line) => {
    const idx = line.indexOf(':');
    if (idx === -1) return;
    const key = line.slice(0, idx).trim();
    let val = line.slice(idx + 1).trim();
    if (val === 'true') val = true;
    else if (val === 'false') val = false;
    else if (key === 'tags') val = val.split(',').map((t) => t.trim()).filter(Boolean);
    data[key] = val;
  });
  return { data, content: body.trim() };
}

function estimateReadTime(md) {
  const words = md
    .replace(/```[\s\S]*?```/g, ' ')       // drop code blocks
    .replace(/[#*`_>\[\]()-]/g, ' ')        // drop markdown punctuation
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / 200)) + ' min';
}

function autoExcerpt(md) {
  const firstPara = md
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !p.startsWith('#') && !p.startsWith('```'));
  if (!firstPara) return '';
  const plain = firstPara.replace(/[#*`_\[\]()>-]/g, '').trim();
  return plain.length > 160 ? plain.slice(0, 157).trim() + '…' : plain;
}

function postFromMarkdown(file, raw) {
  const { data, content } = parseFrontmatter(raw);

  if (!data.title) console.warn(`⚠️  ${file}: missing "title" in frontmatter.`);
  if (!data.date) console.warn(`⚠️  ${file}: missing "date" in frontmatter (YYYY-MM-DD).`);

  return {
    id: data.id || file.replace(/\.md$/, ''),
    sample: data.sample === true,
    featured: data.featured === true,
    title: data.title || file,
    subtitle: data.subtitle || '',
    date: data.date || '1970-01-01',
    readTime: data.readtime || data.readTime || estimateReadTime(content),
    tags: Array.isArray(data.tags) ? data.tags : [],
    excerpt: data.excerpt || autoExcerpt(content),
    content,
  };
}

async function build() {
  ensureLocalNotBehind();
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const localFiles = fs.existsSync(POSTS_DIR)
    ? fs.readdirSync(POSTS_DIR).filter((f) => f.endsWith('.md') && !f.startsWith('_'))
    : [];

  if (!fs.existsSync(POSTS_DIR)) {
    console.log('No /posts directory found — checking remote posts if configured.');
  }

  const localEntries = localFiles.map((file) => ({
    file,
    raw: fs.readFileSync(path.join(POSTS_DIR, file), 'utf8'),
  }));
  const remoteEntries = await fetchRemotePostsIfCliUpload(localFiles);

  const posts = [...localEntries, ...remoteEntries].map(({ file, raw }) =>
    postFromMarkdown(file, raw)
  );
  posts.sort((a, b) => new Date(b.date) - new Date(a.date));

  const tagSet = new Set();
  posts.forEach((p) => p.tags.forEach((t) => tagSet.add(t)));

  const out =
    `// Auto-generated by build.js — do not edit by hand.\n` +
    `window.BLOG_POSTS = ${JSON.stringify(posts, null, 2)};\n` +
    `window.BLOG_TAGS = ${JSON.stringify([...tagSet], null, 2)};\n`;

  fs.writeFileSync(path.join(OUT_DIR, 'blog-data.js'), out);
  fs.copyFileSync(path.join(ROOT, 'index.html'), path.join(OUT_DIR, 'index.html'));

  console.log(`✔ Built ${posts.length} post(s) → public/blog-data.js`);
  console.log('✔ Copied index.html → public/index.html');

  const adminSrc = path.join(ROOT, 'admin.html');
  if (fs.existsSync(adminSrc)) {
    fs.copyFileSync(adminSrc, path.join(OUT_DIR, 'admin.html'));
    console.log('✔ Copied admin.html → public/admin.html');
  }
}

build().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
