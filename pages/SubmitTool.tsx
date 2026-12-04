import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';

/**
 * The hosted Razorpay Payment Page for a standard listing (USD 39).
 * Payment happens on Razorpay, so no card data touches this site and no
 * server code or API key is needed here. Change the price on the Razorpay
 * page itself and update PRICE_LABEL to match.
 */
const PAYMENT_URL = 'https://rzp.io/rzp/Wg5V3lZr';
const PRICE_LABEL = '$39';

const INCLUDED = [
  'Your own tool page with a description, pricing and a link to your website',
  'A place in the category you choose',
  'A hand review of your submission before anything goes live',
];

const STEPS = [
  'Pay the listing fee on the secure Razorpay page. Enter your tool name and website there.',
  'We review the tool, usually within a few working days.',
  'If it is approved, we add it to the directory and email you the link. If not, you are refunded.',
];

const SubmitTool: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="page-top container-custom pb-16 md:pb-24"
    >
      <SEO
        title="List Your AI Tool | AI Master Tools"
        description="Add your AI tool to the AI Master Tools directory for a one-time fee. Every submission is reviewed by hand and refunded if declined."
      />

      <div className="max-w-3xl mx-auto text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-[var(--color-text-primary)] mb-6">
          List your AI tool
        </h1>
        <p className="text-xl text-[var(--color-text-secondary)]">
          Get your tool in front of people who are comparing AI tools. One payment of {PRICE_LABEL} (USD),
          reviewed by hand.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-8">
        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] p-8">
          <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">What you get</h2>
          <ul className="list-disc pl-5 space-y-2 text-[var(--color-text-secondary)]">
            {INCLUDED.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p className="mt-4 text-[var(--color-text-secondary)]">
            Payment buys a review and a listing. It does not buy a rating or a positive write-up, and a listing
            does not guarantee search ranking or traffic.
          </p>
        </section>

        <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-md)] p-8">
          <h2 className="text-2xl font-bold text-[var(--color-text-primary)] mb-4">How it works</h2>
          <ol className="list-decimal pl-5 space-y-2 text-[var(--color-text-secondary)]">
            {STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="mt-4 text-[var(--color-text-secondary)]">
            We may decline a tool that is misleading, unsafe or low quality. Payments are processed by Razorpay.
          </p>
        </section>

        <div className="text-center">
          <a
            href={PAYMENT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center px-8 py-3 bg-[var(--color-primary-fill)] text-white font-medium rounded-lg hover:bg-[var(--color-primary-dark)] transition-colors"
          >
            Pay {PRICE_LABEL} and submit your tool
          </a>
          <p className="mt-4 text-sm text-[var(--color-text-secondary)]">
            Questions first? <Link to="/contact" className="underline">Contact us</Link>.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default SubmitTool;
