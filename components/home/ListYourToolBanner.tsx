import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/**
 * Entry point to the paid listing page (/submit-tool).
 *
 * The page existed but was only linked from the footer, so nobody found it.
 * This is a slim strip rather than a hero-sized block: the homepage's job is
 * still finding a tool, and this is for the smaller group who build one.
 * It makes no claim about ranking or traffic — the page itself says the same.
 */
export const ListYourToolBanner: React.FC = () => (
  <section className="border-b border-[var(--color-border)]" aria-labelledby="list-tool-heading">
    <div className="container-custom py-6">
      <div className="flex flex-col gap-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 id="list-tool-heading" className="text-[17px] font-semibold text-[var(--color-text-primary)]">
            Built an AI tool? Get it listed here
          </h2>
          <p className="mt-1 text-[14px] text-[var(--color-text-secondary)]">
            One-time fee in USD. Your tool gets its own page in the directory.
          </p>
        </div>
        <Link
          to="/submit-tool"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-[var(--color-primary-fill)] px-5 py-2.5 text-[14px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          List your tool
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </div>
  </section>
);

export default ListYourToolBanner;
