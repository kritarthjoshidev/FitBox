import { useEffect, useState } from 'react';
import { MapPin, MessageCircle, X } from 'lucide-react';
import {
  buildWhatsAppOrderUrl,
  DELIVERY_WINDOW,
  EXTRA_PROTEIN_PRICE,
  ORDER_CUTOFF,
  PUNE_LOCALITIES,
  WEEKLY_MENU,
  WEEKLY_TOTAL_PRICE,
  type PuneLocality,
} from '../data/menu';
import { FitBoxLogo } from './FitBoxLogo';

interface TrialOrderModalProps {
  open: boolean;
  onClose: () => void;
  defaultBowlId: string;
  defaultPlan?: 'Single Trial Bowl' | 'Weekly Subscription (Mon–Sat)';
}

export function TrialOrderModal({
  open,
  onClose,
  defaultBowlId,
  defaultPlan = 'Single Trial Bowl',
}: TrialOrderModalProps) {
  const [name, setName] = useState('');
  const [locality, setLocality] = useState<PuneLocality>(PUNE_LOCALITIES[0]);
  const [bowlId, setBowlId] = useState(defaultBowlId);
  const [planType, setPlanType] = useState<
    'Single Trial Bowl' | 'Weekly Subscription (Mon–Sat)'
  >(defaultPlan);
  const [extraProtein, setExtraProtein] = useState(false);
  const [jainPrep, setJainPrep] = useState(false);
  const [note, setNote] = useState('');

  useEffect(() => {
    setBowlId(defaultBowlId);
  }, [defaultBowlId]);

  useEffect(() => {
    setPlanType(defaultPlan);
  }, [defaultPlan, open]);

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

  const isWeekly = planType === 'Weekly Subscription (Mon–Sat)';
  const addOnCost = extraProtein
    ? isWeekly
      ? EXTRA_PROTEIN_PRICE * 6
      : EXTRA_PROTEIN_PRICE
    : 0;
  const computedTotal =
    (isWeekly ? WEEKLY_TOTAL_PRICE : selectedBowl.price) + addOnCost;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const url = buildWhatsAppOrderUrl({
      name,
      locality,
      planType,
      bowlName: isWeekly
        ? `Full Mon–Sat Weekly Plan (₹${WEEKLY_TOTAL_PRICE})`
        : `${selectedBowl.day} — ${selectedBowl.name} (₹${selectedBowl.price})`,
      slot: `Morning Batch (${DELIVERY_WINDOW})`,
      extraProtein,
      jainPrep,
      totalPrice: computedTotal,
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
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-gold/40 bg-ivory shadow-card"
        onClick={(e) => e.stopPropagation()}
      >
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

        <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-7">
          <div>
            <p className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-terracotta">
              {ORDER_CUTOFF}
            </p>
            <h2
              id="trial-modal-title"
              className="mt-1 font-display text-2xl font-extrabold tracking-tight text-espresso"
            >
              Book Your FitBox
            </h2>
          </div>

          {/* Plan Selector */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setPlanType('Weekly Subscription (Mon–Sat)')}
              className={`rounded-2xl border p-3 text-left transition ${
                planType === 'Weekly Subscription (Mon–Sat)'
                  ? 'border-terracotta bg-terracotta text-ivory shadow-sm'
                  : 'border-espresso/15 bg-white text-espresso hover:border-gold'
              }`}
            >
              <span
                className={`block font-display text-[10px] font-bold uppercase tracking-wider ${
                  planType === 'Weekly Subscription (Mon–Sat)'
                    ? 'text-gold-soft'
                    : 'text-terracotta'
                }`}
              >
                Free Delivery
              </span>
              <span className="mt-0.5 block font-display text-sm font-extrabold">
                Weekly Plan
              </span>
              <span className="block text-[11px] opacity-85">
                Mon–Sat · ₹{WEEKLY_TOTAL_PRICE}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPlanType('Single Trial Bowl')}
              className={`rounded-2xl border p-3 text-left transition ${
                planType === 'Single Trial Bowl'
                  ? 'border-terracotta bg-terracotta text-ivory shadow-sm'
                  : 'border-espresso/15 bg-white text-espresso hover:border-gold'
              }`}
            >
              <span className="block font-display text-[10px] font-bold uppercase tracking-wider opacity-75">
                Delivery Extra
              </span>
              <span className="mt-0.5 block font-display text-sm font-extrabold">
                Single Bowl
              </span>
              <span className="block text-[11px] opacity-85">
                ₹{selectedBowl.price} · Trial
              </span>
            </button>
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
                required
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

            {planType === 'Single Trial Bowl' && (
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
                      {bowl.day} — {bowl.name} (₹{bowl.price} · ~{bowl.proteinGrams}g P)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* High-Margin Add-ons & Jain Prep */}
            <div className="space-y-2 rounded-2xl border border-gold/35 bg-ivory-deep/70 p-3.5">
              <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={extraProtein}
                    onChange={(e) => setExtraProtein(e.target.checked)}
                    className="h-4 w-4 rounded border-espresso/30 accent-terracotta"
                  />
                  <span className="font-medium text-espresso">
                    Extra Paneer / Boiled Chana
                  </span>
                </span>
                <span className="shrink-0 font-display text-xs font-bold text-terracotta">
                  +₹{isWeekly ? `${EXTRA_PROTEIN_PRICE * 6}/wk` : `${EXTRA_PROTEIN_PRICE}`}
                </span>
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={jainPrep}
                    onChange={(e) => setJainPrep(e.target.checked)}
                    className="h-4 w-4 rounded border-espresso/30 accent-terracotta"
                  />
                  <span className="font-medium text-espresso">
                    No Onion / No Garlic (Jain Prep)
                  </span>
                </span>
                <span className="shrink-0 text-[11px] font-semibold text-espresso/60">
                  Free
                </span>
              </label>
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

          <div className="flex items-center justify-between rounded-xl bg-ivory-deep px-4 py-2.5 text-xs text-espresso/80">
            <span>
              Morning batch: <strong>{DELIVERY_WINDOW}</strong> · UPI / GPay
            </span>
            <span className="font-display text-sm font-extrabold text-espresso">
              Total: ₹{computedTotal}
            </span>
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
