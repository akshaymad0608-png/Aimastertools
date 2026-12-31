import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/** Links to guides in data/curatedAlternatives.json. Written out here so the
 *  homepage does not have to load the text of every guide. */
const GUIDES = [
  { id: 'chatgpt', name: 'ChatGPT', why: 'Better sources, longer documents or a different free plan' },
  { id: 'duolingo-max', name: 'Duolingo Max', why: 'Speaking practice without the Max price' },
  { id: 'coursera', name: 'Coursera', why: 'Free study now that the free audit is gone' },
  { id: 'cursor', name: 'Cursor', why: 'Other AI editors, and tools for the terminal' },
  { id: 'google-colab', name: 'Google Colab', why: 'Free GPU time and notebooks that keep running' },
  { id: 'windmill', name: 'Windmill', why: 'Workflow tools by licence and by who maintains them' },
  { id: 'midjourney', name: 'Midjourney', why: 'Image tools with a free tier or simpler controls' },
  { id: 'google-vids', name: 'Google Vids', why: 'Social clips, training videos and avatars' },
];

export const AlternativesSection: React.FC = () => (
  <section className="section" aria-labelledby="alternatives-heading">
    <div className="container-custom">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow">Alternatives</p>
          <h2 id="alternatives-heading" className="display-md mt-4 text-[var(--color-text-primary)]">
            Thinking of switching? Read what you give up first.
          </h2>
        </div>
        <Link to="/alternatives" className="btn-secondary h-10 shrink-0 self-start whitespace-nowrap px-4 text-[13px] md:self-auto">
          All alternatives guides <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {GUIDES.map((g) => (
          <li key={g.id}>
            <Link
              to={`/alternatives/${g.id}-alternatives`}
              className="block h-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-cardBg)] p-5 transition-colors hover:border-[var(--color-primary)]"
            >
              <span className="title-sm block text-[16px] text-[var(--color-text-primary)]">{g.name} alternatives</span>
              <span className="mt-2 block text-[14px] leading-relaxed text-[var(--color-text-secondary)]">{g.why}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default AlternativesSection;
