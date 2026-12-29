import { MessageCircle } from 'lucide-react';
import { buildQuickWhatsAppUrl } from '../data/menu';

export function FloatingWhatsApp() {
  return (
    <a
      href={buildQuickWhatsAppUrl()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order FitBox Pune on WhatsApp"
      className="group fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 rounded-full border border-gold/60 bg-espresso px-4 py-3.5 text-ivory shadow-[0_14px_34px_-10px_rgba(31,26,23,0.55)] transition-all duration-300 hover:-translate-y-1 hover:bg-terracotta sm:px-5"
    >
      <span className="relative flex h-3 w-3 shrink-0">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold opacity-75" />
        <span className="relative inline-flex h-3 w-3 rounded-full bg-gold" />
      </span>
      <MessageCircle className="h-5 w-5 text-ivory" />
      <span className="font-display text-xs font-bold uppercase tracking-[0.1em]">
        <span className="sm:hidden">Order</span>
        <span className="hidden sm:inline">Order on WhatsApp</span>
      </span>
    </a>
  );
}
