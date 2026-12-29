import { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { buildQuickWhatsAppUrl, FAQS } from '../data/menu';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      className="relative bg-ivory px-5 py-20 sm:px-8 lg:px-14"
    >
      <div className="relative z-20 mx-auto max-w-4xl">
        <div className="text-center">
          <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
            Got Questions?
          </p>
          <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-espresso sm:text-5xl">
            Quick Answers
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-espresso/70 sm:text-base">
            Everything new customers in Pune ask before booking their first FitBox bowl.
          </p>
        </div>

        <div className="mt-10 space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className={`overflow-hidden rounded-2xl border transition-colors ${
                  isOpen
                    ? 'border-terracotta/50 bg-white shadow-ticket'
                    : 'border-gold/30 bg-ivory-deep/60 hover:border-gold/70'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                >
                  <span className="font-display text-sm font-bold text-espresso sm:text-base">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-terracotta transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-espresso/5 px-5 pb-5 pt-3 text-sm leading-relaxed text-espresso/75 sm:px-6">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 rounded-3xl border border-gold/35 bg-ivory-deep px-6 py-6 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <p className="font-display text-base font-extrabold text-espresso">
              Still have a question or want bulk office bowls?
            </p>
            <p className="mt-0.5 text-sm text-espresso/70">
              Chat directly with our Pune kitchen team on WhatsApp.
            </p>
          </div>
          <a
            href={buildQuickWhatsAppUrl('Hi FitBox Pune! I have a quick question about meal bowls / bulk orders.')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-espresso px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.12em] text-ivory transition hover:bg-terracotta"
          >
            <MessageCircle className="h-4 w-4 text-gold" />
            Ask on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
