import { useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { FitBoxLogo } from './FitBoxLogo';

interface NavbarProps {
  activeSection: string;
  onBookTrial: () => void;
}

const NAV_ITEMS = [
  { id: 'hero', label: 'Bowls' },
  { id: 'layers', label: 'Layers' },
  { id: 'menu', label: 'Menu' },
  { id: 'plans', label: 'Plans' },
  { id: 'faq', label: 'FAQ' },
  { id: 'order', label: 'Order' },
];

export function Navbar({ activeSection, onBookTrial }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-40 px-4 pt-3 sm:px-6 lg:px-10">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        {/* Logo Pill */}
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('hero');
          }}
          className="inline-flex items-center rounded-xl bg-ivory/95 px-3.5 py-2 shadow-ticket backdrop-blur-sm border border-gold/30 transition hover:bg-ivory"
          aria-label="FitBox Pune home"
        >
          <FitBoxLogo variant="dark" size="sm" />
        </a>

        {/* Tactile Serrated Ticket Nav Rail (Desktop) */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-0.5 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`ticket-edge px-5 py-2.5 font-display text-xs font-bold uppercase tracking-[0.12em] transition-all duration-200 ${
                  isActive
                    ? 'ticket-edge-accent -translate-y-0.5 bg-terracotta text-ivory shadow-ticket'
                    : 'ticket-edge-light bg-ivory/95 text-espresso hover:bg-ivory-deep hover:text-terracotta'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Primary CTA */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBookTrial}
            className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-espresso px-4 py-2.5 font-display text-xs font-bold uppercase tracking-[0.1em] text-ivory shadow-ticket border border-gold/30 transition hover:bg-terracotta"
          >
            <MessageCircle className="h-3.5 w-3.5 text-gold" />
            Book Your Trial Bowl
          </button>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-ivory/95 text-espresso shadow-ticket border border-gold/30 md:hidden"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="mt-3 rounded-2xl border border-gold/40 bg-ivory p-4 shadow-card md:hidden">
          <div className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`rounded-xl px-4 py-3 text-left font-display text-sm font-bold uppercase tracking-[0.1em] transition ${
                  activeSection === item.id
                    ? 'bg-terracotta text-ivory'
                    : 'text-espresso hover:bg-ivory-deep'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onBookTrial();
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-espresso px-4 py-3.5 font-display text-xs font-bold uppercase tracking-[0.12em] text-ivory"
            >
              <MessageCircle className="h-4 w-4 text-gold" />
              Order on WhatsApp
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
