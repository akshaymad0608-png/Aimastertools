import { MOCK_TOOLS } from '../data/tools';
import { Tool } from '../types';
import { slugify } from './slug';

/**
 * Suggested pairs for the comparison tool, generated from the catalogue.
 *
 * Each pair used to have its own /compare/<a>-vs-<b> page: 286 pages that put
 * two one-line records next to each other. They were noindex, added nothing the
 * comparison tool does not show, and were removed. A pair is now just a link
 * that opens the tool with both columns filled; vercel.json redirects the old
 * addresses there.
 */

export interface ComparisonPair {
  slug: string;
  a: Tool;
  b: Tool;
  category: string;
}

/** Canonical ordering, so `a-vs-b` and `b-vs-a` never both exist. */
const orderPair = (x: Tool, y: Tool): [Tool, Tool] =>
  x.id.localeCompare(y.id) <= 0 ? [x, y] : [y, x];

export const pairSlug = (x: Tool, y: Tool): string => {
  const [first, second] = orderPair(x, y);
  return `${slugify(first.id)}-vs-${slugify(second.id)}`;
};

/**
 * Top-rated tools within each category, paired against each other. Capped at
 * four per category: past that the pages get thin and start competing with one
 * another for the same terms.
 */
export const COMPARISON_PAIRS: ComparisonPair[] = (() => {
  const byCategory = new Map<string, Tool[]>();
  for (const tool of MOCK_TOOLS) {
    if (!tool?.category) continue;
    if (!byCategory.has(tool.category)) byCategory.set(tool.category, []);
    byCategory.get(tool.category)!.push(tool);
  }

  const seen = new Set<string>();
  const out: ComparisonPair[] = [];

  for (const [category, tools] of byCategory) {
    const top = [...tools].sort((p, q) => q.rating - p.rating).slice(0, 4);
    for (let i = 0; i < top.length; i++) {
      for (let j = i + 1; j < top.length; j++) {
        const [a, b] = orderPair(top[i], top[j]);
        const slug = pairSlug(a, b);
        if (seen.has(slug)) continue;
        seen.add(slug);
        out.push({ slug, a, b, category });
      }
    }
  }

  return out;
})();

/** Opens the comparison tool with these two tools selected. */
export const comparePath = (x: Tool, y: Tool): string => {
  const [first, second] = orderPair(x, y);
  return `/compare?tools=${first.id},${second.id}`;
};

/** Comparisons involving a given tool — used for internal linking. */
export const pairsForTool = (toolId: string, limit = 4): ComparisonPair[] =>
  COMPARISON_PAIRS.filter((p) => p.a.id === toolId || p.b.id === toolId).slice(0, limit);
