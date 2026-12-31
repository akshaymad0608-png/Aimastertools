import React, { useMemo } from 'react';
import { resolveToolLink } from '../lib/affiliate/outbound';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { MOCK_TOOLS } from '../data/tools';
import SEO from '../components/SEO';
import PageHeader from '../components/PageHeader';
import { Breadcrumbs } from '../components/Breadcrumbs';
import ToolLogo from '../components/ToolLogo';
import { slugify } from '../utils/slug';
import { pairsForTool, comparePath } from '../utils/pairs';
import { breadcrumbSchema, itemListSchema, faqSchema } from '../utils/seo';
import { Tool } from '../types';
import curatedAlternatives from '../data/curatedAlternatives.json';

/**
 * Hand-written alternatives guides (data/curatedAlternatives.json), keyed by
 * tool id. prerender.mjs and scripts/generate-sitemap.mjs read the same file.
 *
 * Only tools with an entry have a page. The other 640-odd used to get a list
 * assembled from their category; those pages said nothing the tool page does not
 * already say, so they were removed and their addresses go to the tool page
 * (vercel.json for a direct visit, the <Navigate> below inside the app).
 */
/** `id` points at a listing; a product we do not list carries its own details. */
type CuratedAlternative = { bestFor: string; note: string } & (
  | { id: string }
  | { name: string; url: string; pricing: string }
);
interface CuratedEntry {
  title: string;
  description: string;
  quickAnswer: string;
  alternatives: CuratedAlternative[];
  stayWith: string;
  faqs: { q: string; a: string }[];
}
const CURATED = curatedAlternatives as Record<string, CuratedEntry>;

interface Row {
  key: string;
  name: string;
  pricing: string;
  bestFor: string;
  note: string;
  tool?: Tool;
  url?: string;
}

const RowName: React.FC<{ row: Row; className?: string }> = ({ row, className }) =>
  row.tool ? (
    <Link to={`/tool/${row.tool.id}`} className={className}>
      {row.name}
    </Link>
  ) : (
    <a href={row.url} target="_blank" rel={resolveToolLink({ name: row.name, url: row.url ?? '' }).rel} className={className}>
      {row.name}
      <ExternalLink size={12} className="ml-1 inline" aria-label="(opens the vendor's site)" />
    </a>
  );

const AlternativesPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const tool = useMemo(() => {
    if (!slug) return undefined;
    const base = slugify(slug.replace(/-alternatives$/, ''));
    return (
      MOCK_TOOLS.find((t) => slugify(t.id) === base) ||
      MOCK_TOOLS.find((t) => slugify(t.name) === base)
    );
  }, [slug]);

  const curated = tool ? CURATED[tool.id] : undefined;

  const rows = useMemo<Row[]>(() => {
    if (!curated) return [];
    return curated.alternatives.flatMap((a): Row[] => {
      if ('id' in a) {
        const t = MOCK_TOOLS.find((x) => x.id === a.id);
        return t ? [{ key: t.id, name: t.name, pricing: t.pricing, bestFor: a.bestFor, note: a.note, tool: t }] : [];
      }
      return [{ key: a.name, name: a.name, pricing: a.pricing, bestFor: a.bestFor, note: a.note, url: a.url }];
    });
  }, [curated]);

  if (!tool) {
    return (
      <main className="page-top min-h-screen bg-[var(--color-background)] pb-24">
        <SEO
          title="Tool not found — AI Master Tools"
          description="No alternatives page exists for that tool."
          url={`/alternatives/${slug ?? ''}`}
          noindex
        />
        <div className="container-custom max-w-2xl text-center">
          <p className="eyebrow justify-center">404</p>
          <h1 className="display-lg mt-5 text-[var(--color-text-primary)]">
            No tool called <em>&ldquo;{slug?.replace(/-alternatives$/, '')}&rdquo;</em>
          </h1>
          <Link to="/" className="btn-primary mt-8 h-11 px-6">
            Search the directory <ArrowRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  if (!curated) return <Navigate to={`/tool/${tool.id}`} replace />;

  const free = rows.filter((r) => ['Free', 'Open Source', 'Freemium'].includes(r.pricing));
  const comparisons = pairsForTool(tool.id, 4);
  const faqs = curated.faqs.map((f) => ({ question: f.q, answer: f.a }));

  return (
    <main className="page-top min-h-screen bg-[var(--color-background)] pb-24">
      <SEO
        title={curated.title}
        description={curated.description}
        url={`/alternatives/${slugify(tool.id)}-alternatives`}
        keywords={[
          `${tool.name} alternatives`,
          `alternative to ${tool.name}`,
          `tools like ${tool.name}`,
          `${tool.name} competitors`,
          `free ${tool.name} alternative`,
          `best ${tool.category} AI tools`,
        ]}
        schema={[
          breadcrumbSchema([
            { label: 'Alternatives', path: '/alternatives' },
            { label: tool.name },
          ]),
          itemListSchema(
            rows.flatMap((row) => (row.tool ? [row.tool] : [])),
            `Alternatives to ${tool.name}`,
          ),
          faqSchema(faqs),
        ]}
      />

      <div className="container-custom">
        <Breadcrumbs
          items={[{ label: 'Alternatives', path: '/alternatives' }, { label: tool.name }]}
        />

        <PageHeader
          eyebrow={tool.category}
          title={
            <>
              Alternatives to <em>{tool.name}</em>
            </>
          }
          lede={`${rows.length} alternatives to ${tool.name}, chosen by hand for what each one does differently.`}
          action={
            <Link
              to={`/tool/${tool.id}`}
              className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-cardBg)] p-3 transition-colors hover:border-[var(--color-primary)]"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1">
                <ToolLogo domain={tool.domain} brandColor={tool.brandColor} name={tool.name} className="h-full w-full" />
              </span>
              <span className="min-w-0 text-left">
                <span className="label-mono block">Comparing against</span>
                <span className="title-sm block truncate text-[15px] text-[var(--color-text-primary)]">
                  {tool.name}
                </span>
              </span>
            </Link>
          }
          meta={
            <>
              <span className="label-mono tabular-nums">{rows.length} alternatives</span>
              <span className="label-mono tabular-nums">{free.length} free or freemium</span>
              <span className="label-mono">{tool.category}</span>
            </>
          }
        />

        <section className="mt-10 max-w-3xl" aria-labelledby="quick-answer">
            <h2 id="quick-answer" className="rule-label mb-4">
              Quick answer
            </h2>
            <p className="text-[16px] leading-relaxed text-[var(--color-text-primary)]">
              {curated.quickAnswer}
            </p>
            <div className="mt-8 overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-[14px]">
                <thead>
                  <tr className="border-b border-[var(--color-border)]">
                    <th className="py-2 pr-4 font-semibold text-[var(--color-text-primary)]">Tool</th>
                    <th className="py-2 pr-4 font-semibold text-[var(--color-text-primary)]">Pricing</th>
                    <th className="py-2 font-semibold text-[var(--color-text-primary)]">Best for</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.key} className="border-b border-[var(--color-border)]">
                      <td className="py-2 pr-4">
                        <RowName row={row} className="font-medium text-[var(--color-primary)]" />
                      </td>
                      <td className="py-2 pr-4 text-[var(--color-text-secondary)]">{row.pricing}</td>
                      <td className="py-2 text-[var(--color-text-secondary)]">{row.bestFor}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-10 space-y-8">
              {rows.map((row) => (
                <article key={row.key}>
                  <h3 className="title-sm text-[18px] text-[var(--color-text-primary)]">
                    <RowName row={row} />
                  </h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{row.note}</p>
                </article>
              ))}
            </div>
            <h2 className="rule-label mb-4 mt-12">When to stay with {tool.name}</h2>
            <p className="text-[15px] leading-relaxed text-[var(--color-text-secondary)]">{curated.stayWith}</p>
            <p className="mt-6 text-[13px] text-[var(--color-text-secondary)]">
              Plans, limits and prices change. Check each vendor&apos;s own site before you commit.
            </p>
          </section>

        {comparisons.length > 0 && (
          <section className="mt-14" aria-labelledby="head-to-head">
            <h2 id="head-to-head" className="rule-label mb-5">
              Head to head
            </h2>
            <ul className="flex flex-wrap gap-2">
              {comparisons.map((p) => (
                <li key={p.slug}>
                  <Link to={comparePath(p.a, p.b)} className="link-chip">
                    {p.a.name} vs {p.b.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-14" aria-labelledby="alt-faq">
          <h2 id="alt-faq" className="rule-label mb-5">
            Common questions
          </h2>
          <dl className="max-w-3xl">
            {faqs.map((f) => (
              <div key={f.question} className="accordion-item py-5">
                <dt className="title-sm text-[16px] text-[var(--color-text-primary)]">{f.question}</dt>
                <dd className="mt-2 text-[14.5px] leading-relaxed text-[var(--color-text-secondary)]">
                  {f.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-14 flex flex-wrap gap-3">
          <a
            href={resolveToolLink(tool).href}
            target="_blank"
            rel={resolveToolLink(tool).rel}
            className="btn-secondary h-10 px-4 text-[13px]"
          >
            Visit {tool.name} <ExternalLink size={12} />
          </a>
          <Link to={`/category/${slugify(tool.category)}`} className="btn-secondary h-10 px-4 text-[13px]">
            All {tool.category} tools
          </Link>
        </section>
      </div>
    </main>
  );
};

export default AlternativesPage;
