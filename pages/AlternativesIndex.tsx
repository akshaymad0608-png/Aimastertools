import React from 'react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import PageHeader from '../components/PageHeader';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { MOCK_TOOLS } from '../data/tools';
import { slugify } from '../utils/slug';
import { breadcrumbSchema } from '../utils/seo';
import curatedAlternatives from '../data/curatedAlternatives.json';

const GROUPS = (() => {
  const curated = curatedAlternatives as Record<string, { description: string }>;
  const byCategory = new Map<string, { id: string; name: string; description: string }[]>();
  for (const [id, entry] of Object.entries(curated)) {
    const tool = MOCK_TOOLS.find((t) => t.id === id);
    if (!tool) continue;
    if (!byCategory.has(tool.category)) byCategory.set(tool.category, []);
    byCategory.get(tool.category)!.push({ id, name: tool.name, description: entry.description });
  }
  return [...byCategory.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
})();
const COUNT = GROUPS.reduce((n, [, items]) => n + items.length, 0);

/** The list of hand-written alternatives guides. prerender.mjs bakes the same list. */
const AlternativesIndex: React.FC = () => (
  <main className="page-top min-h-screen bg-[var(--color-background)] pb-24">
    <SEO
      title="AI Tool Alternatives: Guides Written by Hand"
      description={`${COUNT} guides to replacing a tool you already use: what each alternative does better, what you give up, and when it makes sense to stay.`}
      url="/alternatives"
      schema={breadcrumbSchema([{ label: 'Alternatives' }])}
    />
    <div className="container-custom">
      <Breadcrumbs items={[{ label: 'Alternatives' }]} />
      <PageHeader
        eyebrow="Alternatives"
        title={
          <>
            Replace a tool, <em>or keep it</em>
          </>
        }
        lede="Each guide says what the alternatives do better, what you give up, and when it makes sense to stay where you are."
        meta={<span className="label-mono tabular-nums">{COUNT} guides</span>}
      />
      {GROUPS.map(([category, items]) => (
        <section key={category} className="mt-12">
          <h2 className="rule-label mb-5">{category}</h2>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  to={`/alternatives/${slugify(item.id)}-alternatives`}
                  className="block h-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-cardBg)] p-5 transition-colors hover:border-[var(--color-primary)]"
                >
                  <span className="title-sm block text-[16px] text-[var(--color-text-primary)]">
                    {item.name} alternatives
                  </span>
                  <span className="mt-2 block text-[14px] leading-relaxed text-[var(--color-text-secondary)]">
                    {item.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-12 text-[14px] text-[var(--color-text-secondary)]">
        Looking for a tool that is not here? Open its page from the{' '}
        <Link to="/categories" className="text-[var(--color-primary)] underline">
          category list
        </Link>{' '}
        to see similar tools, or put two side by side in the{' '}
        <Link to="/compare" className="text-[var(--color-primary)] underline">
          comparison tool
        </Link>
        .
      </p>
    </div>
  </main>
);

export default AlternativesIndex;
