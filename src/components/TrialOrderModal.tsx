import { useEffect, useState } from 'react';
import { MapPin, MessageCircle, X } from 'lucide-react';
import {
  buildWhatsAppOrderUrl,
  PUNE_LOCALITIES,
  WEEKLY_MENU,
  type PuneLocality,
} from '../data/menu';
import { FitBoxLogo } from './FitBoxLogo';

interface TrialOrderModalProps {
  open: boolean;
  onClose: () => void;
  defaultBowlId: string;
}

const SLOTS = ['Morning (7:30 – 9:30 AM)', 'Lunch (12:00 – 2:00 PM)'];

export function TrialOrderModal({
  open,
  onClose,
  defaultBowlId,
}: TrialOrderModalProps) {
  const [name, setName] = useState('');
  const [locality, setLocality] = useState<PuneLocality>(PUNE_LOCALITIES[0]);
  const [bowlId, setBowlId] = useState(defaultBowlId);
  const [slot, setSlot] = useState(SLOTS[0]);
  const [note, setNote] = useState('');

  useEffect(() => {
    setBowlId(defaultBowlId);
  }, [defaultBowlId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const selectedBowl =
    WEEKLY_MENU.find((b) => b.id === bowlId) ?? WEEKLY_MENU[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = buildWhatsAppOrderUrl({
      name,
      locality,
      bowlName: `${selectedBowl.day} — ${selectedBowl.name}`,
      slot,
      note,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="trial-modal-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-gold/40 bg-ivory shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div className="flex items-center justify-between border-b border-gold/25 bg-ivory-deep px-6 py-4">
          <FitBoxLogo variant="dark" size="sm" />
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-espresso/10 bg-ivory text-espresso transition hover:bg-terracotta hover:text-ivory"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-7">
          <div>
            <p className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta">
              Pune Ka Healthy Scene
            </p>
            <h2
              id="trial-modal-title"
              className="mt-1 font-display text-2xl font-extrabold tracking-tight text-espresso"
            >
              Book Your Trial Bowl
            </h2>
            <p className="mt-1 text-sm text-espresso/70">
              Pick your preferred bowl and Pune locality. We will open WhatsApp with your request pre-filled.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="modal-name"
                className="mb-1.5 block font-display text-xs font-bold uppercase tracking-[0.1em] text-espresso/80"
              >
                Your Name
              </label>
              <input
                id="modal-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Aarav Kulkarni"
                className="w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm text-espresso placeholder:text-espresso/35 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              />
            </div>

            <div>
              <label className="mb-2 flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-[0.1em] text-espresso/80">
                <MapPin className="h-3.5 w-3.5 text-terracotta" />
                Pune Locality
              </label>
              <div className="flex flex-wrap gap-2">
                {PUNE_LOCALITIES.map((area) => {
                  const active = locality === area;
                  return (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setLocality(area)}
                      className={`rounded-full px-3.5 py-2 text-xs font-medium transition ${
                        active
                          ? 'bg-terracotta text-ivory shadow-sm'
                          : 'border border-espresso/15 bg-white text-espresso hover:border-gold'
                      }`}
                    >
                      {area}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="modal-bowl"
                  className="mb-1.5 block font-display text-xs font-bold uppercase tracking-[0.1em] text-espresso/80"
                >
                  Preferred Bowl
                </label>
                <select
                  id="modal-bowl"
                  value={bowlId}
                  onChange={(e) => setBowlId(e.target.value)}
                  className="w-full rounded-xl border border-espresso/15 bg-white px-3.5 py-3 text-sm text-espresso focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
                >
                  {WEEKLY_MENU.map((bowl) => (
                    <option key={bowl.id} value={bowl.id}>
                      {bowl.day} — {bowl.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="modal-slot"
                  className="mb-1.5 block font-display text-xs font-bold uppercase tracking-[0.1em] text-espresso/80"
                >
                  Delivery Slot
                </label>
                <select
                  id="modal-slot"
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  className="w-full rounded-xl border border-espresso/15 bg-white px-3.5 py-3 text-sm text-espresso focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
                >
                  {SLOTS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="modal-note"
                className="mb-1.5 block font-display text-xs font-bold uppercase tracking-[0.1em] text-espresso/80"
              >
                Preference Note (Optional)
              </label>
              <input
                id="modal-note"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g., Less spice, extra dressing on side"
                className="w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm text-espresso placeholder:text-espresso/35 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-terracotta px-6 py-4 font-display text-sm font-bold uppercase tracking-[0.1em] text-ivory shadow-tactile transition hover:bg-terracotta-dark"
          >
            <MessageCircle className="h-4 w-4" />
            Order on WhatsApp
          </button>
        </form>
      </div>
    </div>
  );
}
