#!/usr/bin/env node
/**
 * Builds public/sitemap.xml from the data files.
 *
 * The data modules are TypeScript and pull in React types, so importing them
 * here would mean standing up a whole compiler for what is fundamentally a
 * string-extraction job. Instead the ids and slugs are plucked with regexes.
 * That is brittle if the data format changes, which is why the script fails
 * loudly on an empty result rather than quietly writing a sitemap with four
 * URLs in it — a silently-truncated sitemap is worse than none at all.
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

const SITE = 'https://aimastertools.space';

const read = (rel) => {
  const p = resolve(ROOT, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : '';
};

/* ------------------------------------------------------------ git dates -- */

const git = (args) => {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
};

/**
 * A shallow clone stamps HEAD on every path. Detect it up front so the
 * fallback (previous sitemap dates) stays honest.
 */
const HISTORY_OK = (() => {
  if (process.env.SITEMAP_NO_HISTORY) return false; // test hook: behave like a shallow clone
  if (!git(['rev-parse', '--git-dir'])) return false;
  if (existsSync(resolve(ROOT, '.git/shallow'))) return false;
  return Number(git(['rev-list', '--count', 'HEAD']) || 0) > 1;
})();

/**
 * Vercel, GitHub Actions and most clones are shallow, so git cannot answer
 * "when did these files last change". The answers are therefore kept in a small
 * committed file, data/sitemap-lastmod.json, and used whenever there is no
 * usable history. Whenever the script runs with full history (a developer
 * machine, `git fetch --unshallow`) it refreshes that file from git, so the dates
 * only go stale if nobody ever runs `npm run sitemap` with full history after a
 * content change. A stale date is older than the truth, never newer.
 */
const SNAPSHOT_FILE = 'data/sitemap-lastmod.json';
const snapshot = (() => {
  try {
    return JSON.parse(read(SNAPSHOT_FILE) || '{}');
  } catch {
    return {};
  }
})();
const snapshotOut = {};

const dateCache = new Map();
const lastChanged = (relPaths) => {
  const key = relPaths.join('|');
  if (!HISTORY_OK) return snapshot[key] || '';
  if (dateCache.has(key)) return dateCache.get(key);
  const dates = relPaths
    .filter((p) => existsSync(resolve(ROOT, p)))
    .map((p) => git(['log', '-1', '--format=%cs', '--', p]))
    .filter(Boolean);
  const newest = dates.sort().pop() || '';
  dateCache.set(key, newest);
  if (newest) snapshotOut[key] = newest;
  return newest;
};

/* ------------------------------------------------- what the previous run -- */

const previous = new Map();
{
  const xml = read('public/sitemap.xml');
  const re = /<url>\s*<loc>([^<]+)<\/loc>\s*(?:<lastmod>([^<]*)<\/lastmod>)?/g;
  let m;
  while ((m = re.exec(xml))) {
    const loc = m[1].replace(SITE, '');
    previous.set(loc, m[2] || '');
  }
}

/** Collect every value of `key` in a data file, de-duplicated, order preserved. */
const pluck = (source, key) => {
  const out = new Set();
  const re = new RegExp(`["']?${key}["']?\\s*:\\s*["']([^"']+)["']`, 'g');
  let m;
  while ((m = re.exec(source))) out.add(m[1]);
  return [...out];
};

const toolIds = pluck(read('data/tools.ts'), 'id');
const categoryIds = pluck(read('data/categories.ts'), 'id');
const earnCategoryIds = pluck(read('data/earn.ts'), 'id');

/**
 * Drop name-duplicate tools so the sitemap advertises only ONE canonical URL
 * per product — the exact 640 ids prerender.mjs bakes static pages for. Some
 * tools ship under two ids (e.g. `manychat` + `manychat-automation`,
 * `gemini` + `google-gemini`); listing both hands Google duplicate content and
 * wastes crawl budget on pages that only get the SPA fallback (homepage meta).
 * Falls back to the full id list on any parse error rather than break the build.
 */
const canonicalToolIds = (() => {
  try {
    const src = read('data/tools.ts');
    const start = src.indexOf('Tool[] = [') + 'Tool[] = ['.length - 1;
    const arr = eval(src.slice(start, src.indexOf('\n];', start) + 2)).filter(Boolean);
    const seenId = new Set();
    const byId = arr.filter((t) => t.id && !seenId.has(t.id) && seenId.add(t.id));
    const canon = new Map();
    for (const t of byId) {
      const k = (t.name || '').trim().toLowerCase();
      const prev = canon.get(k);
      if (!prev || t.id.length < prev.id.length) canon.set(k, t);
    }
    const keep = new Set(
      byId.filter((t) => canon.get((t.name || '').trim().toLowerCase()) === t).map((t) => t.id),
    );
    const ids = toolIds.filter((id) => keep.has(id));
    return ids.length ? ids : toolIds;
  } catch {
    return toolIds;
  }
})();

/** Mirrors utils/slug.ts — category URLs are slugs, not encoded names. */
const slugify = (v) =>
  v
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' plus ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
const collectionSlugs = pluck(read('data/collections.ts'), 'slug');
const blogSlugs = pluck(read('data/blog.ts') || read('data/blogs.ts'), 'slug');
/**
 * pluck() matches every "id" in the file, and each workflow's steps carry their
 * own — so s1..s4 were being published as workflow URLs that have never
 * existed. Only ids at the top level of a workflow object are real routes, and
 * those all start with "wf-".
 */
const workflowIds = pluck(read('data/workflows.ts'), 'id').filter((id) => /^wf-/.test(id));

/**
 * Comparison and alternatives pages. Both were previously unreachable:
 * comparisons only existed behind a query string that robots.txt blocks, and
 * the /alternatives/:slug route was linked from nowhere at all — the pages
 * rendered fine but no crawler could ever discover them. These are the two
 * highest-intent page types a directory can own, so they go in the sitemap.
 *
 * Mirrors utils/pairs.ts: top four tools per category, paired.
 */
/**
 * Parsed the same way prerender.mjs parses it.
 *
 * This used to scan the file with a regex over fixed-size windows, which reads
 * a slightly different set of tools than the prerender does — different set,
 * different top four per category, and three comparison URLs published here
 * that no page was ever written for. One parser, one answer.
 */
/** Mirrors utils/editorial.ts and prerender.mjs; keep the three in step. */
const isEditorialTool = (t) => {
  const text = (t && t.longDescription) || '';
  return text.length >= 150 && !/AI Master Tools/.test(text);
};

/** Alternatives pages with a hand-written entry; mirrors prerender.mjs. */
const curatedAlternativeIds = Object.keys(JSON.parse(read('data/curatedAlternatives.json'))).filter((id) =>
  canonicalToolIds.includes(id),
);

const toolRecords = (() => {
  const src = read('data/tools.ts');
  const start = src.indexOf('Tool[] = [') + 'Tool[] = ['.length - 1;
  return eval(src.slice(start, src.indexOf('\n];', start) + 2))
    .filter(Boolean)
    .map((t) => ({
      id: t.id,
      category: t.category,
      rating: t.rating,
      pricing: t.pricing,
      editorial: isEditorialTool(t),
    }));
})();

/**
 * Tool pages that are indexed: only those with a researched write-up. The
 * rest stay up for visitors but are noindex (prerender.mjs, ToolDetail), so
 * listing them here would contradict their own robots tag.
 */
const editorialToolIds = new Set(toolRecords.filter((t) => t.editorial).map((t) => t.id));

// Pair from canonical tools only — the same list the tool URLs below use.
//
// Deduping by id alone let name-duplicates back in, and a pair naming one of
// them is a URL the app cannot render: ComparePair resolves slugs through
// MOCK_TOOLS, which drops exactly those tools. 57 such pairs were listed here
// and prerendered as shells that hydrated into the not-found state.
const canonicalSet = new Set(canonicalToolIds);
const seenTool = new Set();
const tools = toolRecords.filter(
  (t) => canonicalSet.has(t.id) && !seenTool.has(t.id) && seenTool.add(t.id),
);

const byCategory = new Map();
for (const t of tools) {
  if (!byCategory.has(t.category)) byCategory.set(t.category, []);
  byCategory.get(t.category).push(t);
}

const comparisonSlugs = [];
const seenPair = new Set();
for (const list of byCategory.values()) {
  const top = [...list].sort((p, q) => q.rating - p.rating).slice(0, 4);
  for (let i = 0; i < top.length; i++) {
    for (let j = i + 1; j < top.length; j++) {
      const [x, y] = top[i].id.localeCompare(top[j].id) <= 0 ? [top[i], top[j]] : [top[j], top[i]];
      const slug = `${slugify(x.id)}-vs-${slugify(y.id)}`;
      if (seenPair.has(slug)) continue;
      seenPair.add(slug);
      comparisonSlugs.push(slug);
    }
  }
}

if (toolIds.length === 0) {
  console.error('\n  Sitemap aborted: no tool ids found in data/tools.ts.');
  console.error('  The data format has probably changed — fix the regex above');
  console.error('  rather than shipping a sitemap that omits every tool page.\n');
  process.exit(1);
}

/** priority/changefreq are hints only, but a flat 1.0 across 1300 URLs is noise. */

/**
 * Free-tools pages. Mirrors utils/freeTools.ts and prerender.mjs: a category
 * earns a page once it has four free or freemium tools, below which it has
 * nothing to say that the category page does not already say.
 */
const freeCategorySlugs = (() => {
  const known = new Set(pluck(read('data/categories.ts'), 'id'));
  // Count only canonical tools. Some products appear under two ids, and
  // counting both pushes a category over the four-tool threshold here while the
  // prerender — which dedupes by name — leaves it below and writes no page.
  const canonical = new Set(canonicalToolIds);
  const counts = new Map();
  for (const t of tools) {
    if (!canonical.has(t.id)) continue;
    if (!/^(free|freemium|open source)$/i.test(t.pricing || '')) continue;
    if (!known.has(t.category)) continue;
    counts.set(t.category, (counts.get(t.category) || 0) + 1);
  }
  return [...counts.entries()].filter(([, n]) => n >= 4).map(([id]) => slugify(id));
})();


// Source-file sets used to derive lastmod for each URL group.
const SRC_APP   = ['index.html', 'App.tsx', 'prerender.mjs'];
const SRC_TOOLS = ['data/tools.ts', 'prerender.mjs'];
const SRC_CATS  = ['data/categories.ts', 'data/tools.ts'];
const SRC_EARN  = ['data/earn.ts'];
const SRC_COLL  = ['data/collections.ts'];
const SRC_BLOG  = ['data/blog.ts', 'data/blogs.ts'];
const SRC_WF    = ['data/workflows.ts'];
const SRC_FREE  = ['data/categories.ts', 'data/tools.ts'];

const urls = [
  { loc: '/', changefreq: 'daily', priority: '1.0', from: SRC_APP },
  { loc: '/categories', changefreq: 'weekly', priority: '0.9', from: SRC_CATS },
  { loc: '/collections', changefreq: 'weekly', priority: '0.8', from: SRC_COLL },
  { loc: '/compare', changefreq: 'monthly', priority: '0.8', from: SRC_TOOLS },
  { loc: '/find', changefreq: 'monthly', priority: '0.8', from: SRC_TOOLS },
  { loc: '/blog', changefreq: 'weekly', priority: '0.8', from: SRC_BLOG },
  { loc: '/prompts', changefreq: 'weekly', priority: '0.7', from: SRC_APP },
  { loc: '/earn', changefreq: 'weekly', priority: '0.8', from: SRC_EARN },
  { loc: '/free', changefreq: 'weekly', priority: '0.85', from: SRC_FREE },
  { loc: '/workflows', changefreq: 'weekly', priority: '0.7', from: SRC_WF },
  { loc: '/discover', changefreq: 'weekly', priority: '0.6', from: SRC_TOOLS },
  { loc: '/about', changefreq: 'monthly', priority: '0.5', from: ['pages/About.tsx'] },
  { loc: '/contact', changefreq: 'yearly', priority: '0.4', from: ['pages/Contact.tsx'] },
  { loc: '/affiliate-disclosure', changefreq: 'yearly', priority: '0.2', from: SRC_APP },
  { loc: '/careers', changefreq: 'monthly', priority: '0.3', from: SRC_APP },
  { loc: '/submit-tool', changefreq: 'monthly', priority: '0.4', from: ['pages/SubmitTool.tsx'] },
  { loc: '/privacy', changefreq: 'yearly', priority: '0.2', from: SRC_APP },
  { loc: '/terms', changefreq: 'yearly', priority: '0.2', from: SRC_APP },

  // Static "Best AI ___" landing pages (served from public/, so not in the data).
  ...[
    'best-google-ai-tools',
    'best-ai-image-generators',
    'best-ai-writing-tools',
    'best-ai-chatbots',
    'best-ai-coding-tools',
    'best-ai-video-generators',
    'best-free-ai-tools',
    'best-ai-logo-makers',
    'best-ai-voice-generators',
  ].map((slug) => ({ loc: `/${slug}.html`, changefreq: 'weekly', priority: '0.85', from: [`public/${slug}.html`] })),

  ...canonicalToolIds.filter((id) => editorialToolIds.has(id)).map((id) => ({
    loc: `/tool/${encodeURIComponent(id)}`,
    changefreq: 'weekly',
    priority: '0.7',
    from: SRC_TOOLS,
  })),
  ...categoryIds.map((id) => ({
    loc: `/category/${slugify(id)}`,
    changefreq: 'weekly',
    priority: '0.8',
    from: SRC_CATS,
  })),
  ...earnCategoryIds.map((id) => ({
    loc: `/earn/${id}`,
    changefreq: 'weekly',
    priority: '0.75',
    from: SRC_EARN,
  })),
  ...collectionSlugs.map((slug) => ({
    loc: `/collections/${slug}`,
    changefreq: 'monthly',
    priority: '0.7',
    from: SRC_COLL,
  })),
  ...blogSlugs.map((slug) => ({
    loc: `/blog/${slug}`,
    changefreq: 'monthly',
    priority: '0.6',
    from: SRC_BLOG,
  })),
  // /workflows/wf-* are noindex (see WORKFLOW_ROUTES in prerender.mjs), so they
  // are not advertised here. workflowIds is still read for the summary line.
  // /compare/<a>-vs-<b> and /alternatives/<tool>-alternatives are left out on
  // purpose. All ~940 of them are assembled from the same one-line tool records,
  // and AdSense rejected the site for "low-value content". They stay reachable
  // for visitors but are noindex (prerender.mjs, components/SEO.tsx), so they
  // must not be advertised here either.
  //
  // The exception is an alternatives page with a hand-written entry in
  // data/curatedAlternatives.json: it has a curated list and its own guidance,
  // is indexed (prerender.mjs, AlternativesPage), and so is listed here.
  ...curatedAlternativeIds.map((id) => ({
    loc: `/alternatives/${slugify(id)}-alternatives`,
    changefreq: 'monthly',
    priority: '0.6',
    from: ['data/curatedAlternatives.json'],
  })),
  ...freeCategorySlugs.map((slug) => ({
    loc: `/free/${slug}`,
    changefreq: 'weekly',
    priority: '0.8',
    from: SRC_FREE,
  })),
];

const seen = new Set();
const unique = urls.filter((u) => (seen.has(u.loc) ? false : seen.add(u.loc)));

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const entries = unique.map((u) => {
  const lastmod = lastChanged(u.from || []) || previous.get(u.loc) || '';
  return { ...u, lastmod };
});

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries
  .map(
    (u) => `  <url>
    <loc>${esc(SITE + u.loc)}</loc>${u.lastmod ? `\n    <lastmod>${u.lastmod}</lastmod>` : ''}
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;

writeFileSync(resolve(ROOT, 'public/sitemap.xml'), xml, 'utf8');

if (HISTORY_OK && Object.keys(snapshotOut).length) {
  const sorted = Object.fromEntries(Object.entries(snapshotOut).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(resolve(ROOT, SNAPSHOT_FILE), JSON.stringify(sorted, null, 2) + '\n', 'utf8');
}

const dated = entries.filter((e) => e.lastmod).length;
console.log(`sitemap.xml written — ${entries.length} URLs`);
console.log(
  `  tools ${canonicalToolIds.filter((id) => editorialToolIds.has(id)).length} indexed of ${canonicalToolIds.length} (${toolIds.length} raw) · categories ${categoryIds.length} · ` +
    `collections ${collectionSlugs.length} · blog ${blogSlugs.length} · workflows ${workflowIds.length}`,
);
console.log(
  `  excluded (noindex): comparisons ${comparisonSlugs.length} · alternatives ${canonicalToolIds.length - curatedAlternativeIds.length} (${curatedAlternativeIds.length} curated and indexed) · tool pages without a write-up ${canonicalToolIds.filter((id) => !editorialToolIds.has(id)).length}`,
);
console.log(
  `  ${dated} with lastmod, git history ${HISTORY_OK ? 'used (snapshot refreshed)' : 'unavailable — dates taken from ' + SNAPSHOT_FILE}`,
);
