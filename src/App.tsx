import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Flame,
  Instagram,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
} from 'lucide-react';
import {
  BOWL_LAYERS_BY_ID,
  BRAND_USPS,
  buildQuickWhatsAppUrl,
  buildWhatsAppOrderUrl,
  DELIVERY_WINDOW,
  EXTRA_PROTEIN_PRICE,
  FSSAI_NUMBER,
  getTodayBowlInfo,
  INSTAGRAM_URL,
  ORDER_CUTOFF,
  PUNE_LOCALITIES,
  TRUST_GALLERY,
  WEEKLY_MENU,
  WEEKLY_TOTAL_PRICE,
  type PuneLocality,
} from './data/menu';
import { useCutoffCountdown } from './hooks/useCutoffCountdown';
import { FitBoxLogo } from './components/FitBoxLogo';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { TrialOrderModal } from './components/TrialOrderModal';
import { FaqSection } from './components/FaqSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { CanvasErrorBoundary } from './components/CanvasErrorBoundary';
import { FitBoxScene, type SceneScrollState } from './scene/FitBoxScene';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [todayInfo] = useState(() => getTodayBowlInfo());
  const cutoff = useCutoffCountdown();
  const [selectedBowlIndex, setSelectedBowlIndex] = useState(() => todayInfo.index);
  const [activeLayerIndex, setActiveLayerIndex] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [modalOpen, setModalOpen] = useState(false);
  const [modalPlan, setModalPlan] = useState<
    'Single Trial Bowl' | 'Weekly Subscription (Mon–Sat)'
  >('Single Trial Bowl');

  // Inline Order / Packing section form state
  const [orderName, setOrderName] = useState('');
  const [orderLocality, setOrderLocality] = useState<PuneLocality>(PUNE_LOCALITIES[0]);
  const [orderPlan, setOrderPlan] = useState<
    'Single Trial Bowl' | 'Weekly Subscription (Mon–Sat)'
  >('Weekly Subscription (Mon–Sat)');
  const [orderExtraProtein, setOrderExtraProtein] = useState(false);
  const [orderJainPrep, setOrderJainPrep] = useState(false);
  const [packedConfirm, setPackedConfirm] = useState(false);

  const scrollStateRef = useRef<SceneScrollState>({
    progress: 0,
    explode: 0,
    lidClose: 0,
    visibility: 1,
  });

  const activeBowl = WEEKLY_MENU[selectedBowlIndex];
  const activeBowlLayers =
    BOWL_LAYERS_BY_ID[activeBowl.id] ?? BOWL_LAYERS_BY_ID['monday-chana-paneer'];

  const openBooking = (
    plan: 'Single Trial Bowl' | 'Weekly Subscription (Mon–Sat)',
    bowlIdx?: number
  ) => {
    if (typeof bowlIdx === 'number') setSelectedBowlIndex(bowlIdx);
    setModalPlan(plan);
    setModalOpen(true);
  };

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      touchMultiplier: 1.4,
    });

    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
        },
      });

      ScrollTrigger.create({
        trigger: '#layers',
        start: 'top 75%',
        end: 'bottom 35%',
        scrub: 0.3,
        onUpdate: (self) => {
          const p = self.progress;
          const explodeAmount =
            p < 0.2 ? p / 0.2 : p > 0.85 ? (1 - p) / 0.15 : 1;
          scrollStateRef.current.explode = Math.max(0, Math.min(1, explodeAmount));

          const idx = Math.min(
            7,
            Math.floor(p * 8)
          );
          setActiveLayerIndex(idx);
        },
      });

      // Keep 3D bowl cleanly hidden across Menu / Plans / Trust / Promise / FAQ
      ScrollTrigger.create({
        trigger: '#menu',
        endTrigger: '#faq',
        start: 'top 80%',
        end: 'bottom 35%',
        onEnter: () => {
          scrollStateRef.current.visibility = 0;
        },
        onLeave: () => {
          scrollStateRef.current.visibility = 1;
        },
        onEnterBack: () => {
          scrollStateRef.current.visibility = 0;
        },
        onLeaveBack: () => {
          scrollStateRef.current.visibility = 1;
        },
      });

      // Packing finale: glide snap lid shut when reaching Order on WhatsApp
      ScrollTrigger.create({
        trigger: '#order',
        start: 'top 70%',
        end: 'center center',
        scrub: 0.4,
        onEnter: () => {
          scrollStateRef.current.visibility = 1;
        },
        onEnterBack: () => {
          scrollStateRef.current.visibility = 1;
        },
        onUpdate: (self) => {
          scrollStateRef.current.lidClose = self.progress;
        },
      });

      ['hero', 'layers', 'menu', 'plans', 'promise', 'faq', 'order'].forEach((id) => {
        ScrollTrigger.create({
          trigger: `#${id}`,
          start: 'top 50%',
          end: 'bottom 50%',
          onEnter: () => setActiveSection(id),
          onEnterBack: () => setActiveSection(id),
        });
      });

      gsap.utils.toArray<HTMLElement>('.reveal-card').forEach((card) => {
        gsap.from(card, {
          y: 34,
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 88%',
            once: true,
          },
        });
      });
    });

    let resizeTimer = 0;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => ScrollTrigger.refresh(), 160);
    };
    window.addEventListener('resize', handleResize);
    window.visualViewport?.addEventListener('resize', handleResize);

    return () => {
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.visualViewport?.removeEventListener('resize', handleResize);
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  const cycleBowl = (dir: -1 | 1) => {
    setSelectedBowlIndex(
      (prev) => (prev + dir + WEEKLY_MENU.length) % WEEKLY_MENU.length
    );
  };

  const isOrderWeekly = orderPlan === 'Weekly Subscription (Mon–Sat)';
  const orderAddOnCost = orderExtraProtein
    ? isOrderWeekly
      ? EXTRA_PROTEIN_PRICE * 6
      : EXTRA_PROTEIN_PRICE
    : 0;
  const orderComputedTotal =
    (isOrderWeekly ? WEEKLY_TOTAL_PRICE : activeBowl.price) + orderAddOnCost;

  const handleInlineWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    setPackedConfirm(true);
    const url = buildWhatsAppOrderUrl({
      name: orderName,
      locality: orderLocality,
      planType: orderPlan,
      bowlName: isOrderWeekly
        ? `Full Mon–Sat Weekly Plan (₹${WEEKLY_TOTAL_PRICE})`
        : `${activeBowl.day} — ${activeBowl.name} (₹${activeBowl.price})`,
      slot: `Morning Batch (${DELIVERY_WINDOW})`,
      extraProtein: orderExtraProtein,
      jainPrep: orderJainPrep,
      totalPrice: orderComputedTotal,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => setPackedConfirm(false), 3500);
  };

  return (
    <div className="relative min-h-screen bg-ivory text-espresso">
      <Preloader onComplete={() => ScrollTrigger.refresh()} />

      <Navbar
        activeSection={activeSection}
        onBookTrial={() => openBooking('Single Trial Bowl')}
      />

      {/* Persistent 3D 8-layer FitBox Bowl Canvas */}
      <CanvasErrorBoundary>
        <FitBoxScene
          bowlId={activeBowl.id}
          palette={activeBowl.palette}
          scrollStateRef={scrollStateRef}
        />
      </CanvasErrorBoundary>

      <main className="relative">
        {/* ---------------------------------------------------------------- */}
        {/* SECTION 1 — HERO SHOWCASE + Direct Above-the-Fold WhatsApp CTA    */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="hero"
          className="studio-hero-bg relative flex min-h-screen flex-col justify-between overflow-hidden px-5 pb-10 pt-24 text-ivory sm:px-8 lg:px-14"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[16%] z-0 flex select-none justify-center overflow-hidden sm:top-[12%]"
          >
            <span
              key={activeBowl.id}
              className="font-display text-[24vw] font-extrabold uppercase leading-none tracking-[-0.05em] text-ivory/20 transition-all duration-500 sm:text-[21vw]"
            >
              {activeBowl.heroWord}
            </span>
          </div>

          <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 pt-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-espresso/20 px-4 py-1.5 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-gold" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-ivory">
                Pune Ka Healthy Scene
              </span>
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-ivory/25 bg-espresso/25 px-3.5 py-1.5 text-[11px] font-medium text-ivory/95 backdrop-blur-sm">
              <Truck className="h-3.5 w-3.5 text-gold" />
              <span>Free Delivery on Weekly Plans</span>
            </div>
          </div>

          <div className="relative z-20 mx-auto mt-auto grid w-full max-w-7xl gap-8 pt-[34vh] md:grid-cols-12 md:items-end md:pt-0">
            <div className="md:col-span-6 lg:col-span-5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-gold-soft">
                  {activeBowl.day} Signature Bowl
                </p>
                {selectedBowlIndex === todayInfo.index && (
                  <span className="rounded-full border border-gold/60 bg-espresso/35 px-2.5 py-0.5 font-display text-[10px] font-bold uppercase tracking-[0.12em] text-gold-soft backdrop-blur-sm">
                    {todayInfo.badgeText}
                  </span>
                )}
                <span className="rounded-full bg-ivory px-3 py-0.5 font-display text-sm font-extrabold text-terracotta shadow-sm">
                  ₹{activeBowl.price}
                </span>
              </div>

              <h1 className="mt-2 font-display text-4xl font-extrabold leading-[0.98] tracking-[-0.03em] text-ivory sm:text-5xl lg:text-6xl">
                {activeBowl.name}
              </h1>
              <p className="mt-3 max-w-md text-base leading-relaxed text-ivory/90">
                {activeBowl.description}
              </p>

              {/* Approx Macros Pill Strip */}
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-espresso/30 px-3.5 py-1.5 text-xs font-bold text-gold-soft backdrop-blur-sm">
                  <Flame className="h-3.5 w-3.5" />
                  ~{activeBowl.proteinGrams}g Protein
                </span>
                <span className="rounded-full border border-ivory/25 bg-espresso/20 px-3.5 py-1.5 text-xs font-medium text-ivory backdrop-blur-sm">
                  ~{activeBowl.calories} kcal
                </span>
                <span className="rounded-full border border-ivory/25 bg-espresso/20 px-3.5 py-1.5 text-xs font-medium text-ivory backdrop-blur-sm">
                  100% Pure Veg
                </span>
              </div>

              {/* Above-the-fold Direct WhatsApp CTA */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={buildQuickWhatsAppUrl(
                    `Hi FitBox Pune! I want to book the ${activeBowl.day} ${activeBowl.name} (₹${activeBowl.price}) or start the weekly plan.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-2xl bg-ivory px-6 py-4 font-display text-sm font-extrabold uppercase tracking-[0.08em] text-espresso shadow-tactile transition hover:-translate-y-0.5 hover:bg-gold-soft"
                >
                  <MessageCircle className="h-4 w-4 text-terracotta" />
                  Order on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => openBooking('Single Trial Bowl')}
                  className="inline-flex items-center gap-2 rounded-2xl border border-ivory/35 bg-espresso/25 px-5 py-4 font-display text-xs font-bold uppercase tracking-[0.12em] text-ivory backdrop-blur-sm transition hover:bg-espresso/45"
                >
                  Book Trial Bowl
                  <ArrowUpRight className="h-4 w-4 text-gold" />
                </button>
              </div>
              <p className="mt-3 flex min-h-[1.25rem] flex-wrap items-center gap-x-2 text-xs text-ivory/85">
                <span>{DELIVERY_WINDOW} Morning Batch</span>
                <span className="text-gold">•</span>
                <span className="font-semibold text-gold-soft">{cutoff.label}</span>
              </p>
            </div>

            <div className="flex flex-col items-start gap-4 md:col-span-6 md:items-end lg:col-span-7">
              <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-ivory/20 bg-espresso/25 p-1.5 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => cycleBowl(-1)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ivory transition hover:bg-ivory/15"
                  aria-label="Previous day bowl"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                {WEEKLY_MENU.map((bowl, index) => {
                  const isActive = index === selectedBowlIndex;
                  return (
                    <button
                      key={bowl.id}
                      type="button"
                      onClick={() => setSelectedBowlIndex(index)}
                      className={`rounded-xl px-3 py-2 font-display text-[11px] font-bold uppercase tracking-[0.1em] transition ${
                        isActive
                          ? 'bg-ivory text-espresso shadow-sm'
                          : 'text-ivory/80 hover:text-ivory'
                      }`}
                    >
                      {bowl.shortDay}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => cycleBowl(1)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-ivory transition hover:bg-ivory/15"
                  aria-label="Next day bowl"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* SECTION 2 — LAYER BY LAYER (Scroll-Exploded 8-Layer 3D Bowl)      */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="layers"
          className="studio-ivory-bg warm-grain relative min-h-[160vh] px-5 py-24 sm:px-8 lg:px-14"
        >
          <div className="sticky top-20 z-20 mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-between">
            <div className="relative z-20 grid flex-1 items-center gap-10 md:grid-cols-12">
              <div className="md:col-span-4">
                <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
                  Eight Detailed Layers
                </p>
                <h2 className="mt-3 font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-espresso sm:text-5xl">
                  Crafted from the base up.
                </h2>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-espresso/75 sm:text-base">
                  {activeBowl.layerCaption}
                </p>
                <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-gold/50 bg-ivory-deep px-4 py-2 text-xs font-semibold text-espresso">
                  <Sparkles className="h-3.5 w-3.5 text-terracotta" />
                  Scroll to explore every layer
                </div>
              </div>

              <div className="hidden h-[46vh] md:col-span-4 md:block" />

              <div className="md:col-span-4">
                <div className="rounded-3xl border border-gold/35 bg-ivory/92 p-2.5 shadow-card backdrop-blur-sm">
                  {activeBowlLayers.map((layer, index) => {
                    const isActive = index === activeLayerIndex;
                    return (
                      <button
                        key={layer.id}
                        type="button"
                        onClick={() => {
                          setActiveLayerIndex(index);
                          scrollStateRef.current.explode = 1;
                        }}
                        className={`flex w-full items-start justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left transition-all ${
                          isActive
                            ? 'bg-terracotta text-ivory shadow-sm'
                            : 'text-espresso/75 hover:bg-ivory-deep hover:text-espresso'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-display text-xs font-bold ${
                                isActive ? 'text-gold-soft' : 'text-terracotta'
                              }`}
                            >
                              {layer.indexLabel}
                            </span>
                            <span className="font-display text-xs font-bold sm:text-sm">
                              {layer.name}
                            </span>
                          </div>
                          {isActive && (
                            <p className="mt-1 text-[11px] leading-relaxed text-ivory/90">
                              {layer.copy}
                            </p>
                          )}
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                            isActive
                              ? 'bg-espresso/25 text-gold-soft'
                              : 'bg-ivory-deep text-espresso/60'
                          }`}
                        >
                          {layer.tag}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* SECTION 3 — WEEKLY MENU (Mon–Sat + Prices + Approx Macros)        */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="menu"
          className="relative bg-ivory-deep px-5 py-24 sm:px-8 lg:px-14"
        >
          <div className="relative z-20 mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 border-b border-espresso/10 pb-8 md:flex-row md:items-end">
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
                  Monday to Saturday · ₹89 – ₹129
                </p>
                <h2 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.03em] text-espresso sm:text-5xl">
                  Weekly Healthy Menu
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-espresso/70 sm:text-base">
                Fresh morning batch delivery across Pune. Macros shown below are approximate home-kitchen estimates per bowl.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {WEEKLY_MENU.map((bowl, index) => {
                const isSelected = index === selectedBowlIndex;
                return (
                  <article
                    key={bowl.id}
                    className={`reveal-card group flex flex-col justify-between overflow-hidden rounded-3xl border bg-ivory transition-all duration-300 ${
                      isSelected
                        ? 'border-terracotta shadow-card ring-1 ring-terracotta/30'
                        : 'border-gold/30 shadow-ticket hover:-translate-y-1 hover:border-terracotta/50'
                    }`}
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-ivory">
                      <img
                        src={bowl.image}
                        alt={`${bowl.day} — ${bowl.name}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <span
                        className={`absolute left-4 top-4 rounded-full px-3 py-1 font-display text-[11px] font-bold uppercase tracking-[0.14em] ${
                          isSelected
                            ? 'bg-terracotta text-ivory'
                            : 'bg-espresso text-ivory'
                        }`}
                      >
                        {bowl.day}
                      </span>
                      {index === todayInfo.index && (
                        <span className="absolute right-4 top-4 rounded-full border border-gold/60 bg-ivory/95 px-2.5 py-1 font-display text-[10px] font-bold uppercase tracking-[0.12em] text-terracotta shadow-sm backdrop-blur-sm">
                          {todayInfo.badgeText}
                        </span>
                      )}
                      <span className="absolute bottom-3 right-3 rounded-2xl border border-gold/50 bg-ivory/95 px-3.5 py-1.5 font-display text-xl font-extrabold text-terracotta shadow-sm backdrop-blur-sm">
                        ₹{bowl.price}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <h3 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-espresso">
                          {bowl.name}
                        </h3>
                        <p className="mt-2 text-sm leading-relaxed text-espresso/75">
                          {bowl.description}
                        </p>

                        {/* Approx Macros Row */}
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-terracotta/10 px-3 py-1 font-display text-xs font-bold text-terracotta">
                            <Flame className="h-3 w-3" />
                            ~{bowl.proteinGrams}g Protein
                          </span>
                          <span className="rounded-full bg-ivory-deep px-3 py-1 text-xs font-semibold text-espresso/80">
                            ~{bowl.calories} kcal
                          </span>
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-espresso/10 pt-4">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBowlIndex(index);
                            document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="font-display text-xs font-bold uppercase tracking-[0.12em] text-espresso/75 transition hover:text-terracotta"
                        >
                          {isSelected ? 'Showing in 3D' : 'Preview 3D'}
                        </button>
                        <button
                          type="button"
                          onClick={() => openBooking('Single Trial Bowl', index)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-espresso px-3.5 py-2 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ivory transition hover:bg-terracotta"
                        >
                          Order · ₹{bowl.price}
                          <ArrowUpRight className="h-3.5 w-3.5 text-gold" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
            {/* Subscription vs Single Bowl Highlight Strip directly below menu grid */}
            <div className="reveal-card mt-12 flex flex-col items-center justify-between gap-5 rounded-3xl border-2 border-terracotta bg-ivory p-6 text-center shadow-card sm:p-8 lg:flex-row lg:text-left">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-terracotta px-4 py-1.5 font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-ivory">
                  <Truck className="h-3.5 w-3.5 text-gold-soft" />
                  Free Delivery on Weekly Subscriptions
                </span>
                <p className="mt-3 font-display text-base font-bold text-espresso sm:text-lg">
                  Mon–Sat Morning Batch Delivery • Single Bowl Delivery Extra
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => openBooking('Weekly Subscription (Mon–Sat)')}
                  className="inline-flex items-center gap-2 rounded-2xl bg-terracotta px-6 py-3.5 font-display text-xs font-extrabold uppercase tracking-[0.1em] text-ivory shadow-tactile transition hover:bg-terracotta-dark"
                >
                  <MessageCircle className="h-4 w-4" />
                  Book Weekly Plan (₹{WEEKLY_TOTAL_PRICE}/week)
                </button>
                <button
                  type="button"
                  onClick={() => openBooking('Single Trial Bowl')}
                  className="inline-flex items-center gap-2 rounded-2xl border border-espresso/20 bg-white px-5 py-3.5 font-display text-xs font-bold uppercase tracking-[0.1em] text-espresso transition hover:border-terracotta hover:text-terracotta"
                >
                  Single Trial Bowl
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* SECTION 4 — WEEKLY PLAN vs SINGLE BOWL + DELIVERY WINDOW          */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="plans"
          className="relative bg-ivory px-5 py-24 sm:px-8 lg:px-14"
        >
          <div className="relative z-20 mx-auto max-w-6xl">
            <div className="text-center">
              <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
                Simple, Honest Pricing
              </p>
              <h2 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.03em] text-espresso sm:text-5xl">
                Weekly Plan vs. Single Bowl
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-espresso/70 sm:text-base">
                Start with a single trial bowl or switch to the Mon–Sat morning subscription and save delivery fees every single day.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              {/* Weekly Subscription Card */}
              <div className="reveal-card relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-terracotta bg-espresso p-7 text-ivory shadow-card sm:p-9">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-terracotta px-3.5 py-1 font-display text-[10px] font-bold uppercase tracking-[0.16em] text-ivory">
                      Most Popular · Best Value
                    </span>
                    <span className="font-display text-xs font-bold uppercase tracking-[0.14em] text-gold">
                      Free Delivery
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-3xl font-extrabold">
                    Weekly Subscription
                  </h3>
                  <p className="mt-2 text-sm text-ivory/75">
                    Mon–Sat Morning Batch (all 6 different bowls rotated daily)
                  </p>

                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="font-display text-5xl font-extrabold text-ivory">
                      ₹{WEEKLY_TOTAL_PRICE}
                    </span>
                    <span className="text-sm text-ivory/65">/ 6 bowls (week)</span>
                  </div>

                  <ul className="mt-6 space-y-3 text-sm text-ivory/90">
                    {[
                      'FREE delivery across covered Pune localities',
                      'Dedicated morning batch: 7:30 AM – 9:30 AM',
                      'Easy skip / pause via WhatsApp before 9 PM',
                      'Dressings packed separately for max crunch',
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => openBooking('Weekly Subscription (Mon–Sat)')}
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-terracotta px-6 py-4 font-display text-sm font-extrabold uppercase tracking-[0.1em] text-ivory shadow-tactile transition hover:bg-terracotta-dark"
                >
                  <MessageCircle className="h-4 w-4" />
                  Start Weekly Plan on WhatsApp
                </button>
              </div>

              {/* Single Trial Bowl Card */}
              <div className="reveal-card flex flex-col justify-between rounded-3xl border border-gold/40 bg-ivory-deep p-7 text-espresso shadow-ticket sm:p-9">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full border border-espresso/15 bg-white px-3.5 py-1 font-display text-[10px] font-bold uppercase tracking-[0.16em] text-espresso">
                      Try First
                    </span>
                    <span className="font-display text-xs font-bold uppercase tracking-[0.12em] text-terracotta">
                      Delivery Extra
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-3xl font-extrabold">
                    Single Trial Bowl
                  </h3>
                  <p className="mt-2 text-sm text-espresso/70">
                    Pick any day&apos;s bowl to taste FitBox before subscribing
                  </p>

                  <div className="mt-6 flex items-baseline gap-2">
                    <span className="font-display text-5xl font-extrabold text-espresso">
                      ₹89 – ₹129
                    </span>
                    <span className="text-sm text-espresso/60">/ bowl</span>
                  </div>

                  <ul className="mt-6 space-y-3 text-sm text-espresso/85">
                    {[
                      'Single bowl delivery fee charged extra as per area',
                      'Freshly prepared same morning (zero preservatives)',
                      'No lock-in — pay easily via UPI / GPay',
                      'Bulk office / gym team orders available on request',
                    ].map((line) => (
                      <li key={line} className="flex items-start gap-2.5">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-terracotta" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => openBooking('Single Trial Bowl')}
                  className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-espresso px-6 py-4 font-display text-sm font-extrabold uppercase tracking-[0.1em] text-ivory transition hover:bg-terracotta"
                >
                  <MessageCircle className="h-4 w-4 text-gold" />
                  Book Single Trial Bowl
                </button>
              </div>
            </div>

            {/* Gym Buddy / Hostel Group Offer Banner */}
            <div className="reveal-card mt-8 flex flex-col items-start justify-between gap-5 rounded-3xl border border-gold/50 bg-espresso p-6 text-ivory shadow-card sm:flex-row sm:items-center sm:p-8">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold/20 px-3.5 py-1 font-display text-[10px] font-bold uppercase tracking-[0.16em] text-gold-soft">
                  <Users className="h-3.5 w-3.5 text-gold" />
                  Group &amp; Hostel Special
                </span>
                <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-ivory sm:text-3xl">
                  Order with 3+ Friends / Hostel Group — Extra 10% Off
                </h3>
                <p className="mt-1.5 text-sm text-ivory/75">
                  Same-building or gym batch drop across Pune. Zero delivery hassle.
                </p>
              </div>
              <a
                href={buildQuickWhatsAppUrl(
                  'Hi FitBox Pune! We want to book a group order (3+ friends/hostel) for the 10% off offer. Area: '
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-terracotta px-6 py-4 font-display text-xs font-extrabold uppercase tracking-[0.1em] text-ivory shadow-tactile transition hover:bg-terracotta-dark"
              >
                <MessageCircle className="h-4 w-4" />
                Book Group Order on WhatsApp
              </a>
            </div>

            {/* Delivery Window, Cutoff & Pune Localities Strip */}
            <div className="mt-8 grid gap-4 rounded-3xl border border-gold/40 bg-ivory-deep/80 p-6 sm:grid-cols-3 sm:p-7">
              <div className="flex items-start gap-3">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
                <div>
                  <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-espresso/65">
                    Delivery Window
                  </p>
                  <p className="mt-0.5 font-display text-base font-extrabold text-espresso">
                    {DELIVERY_WINDOW}
                  </p>
                  <p className="text-xs text-espresso/65">Mon–Sat Morning Batch</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
                <div>
                  <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-espresso/65">
                    Order Cutoff
                  </p>
                  <p className="mt-0.5 font-display text-base font-extrabold text-espresso">
                    Before 9:00 PM IST
                  </p>
                  <p className="min-h-[1rem] text-xs font-semibold text-terracotta">
                    {cutoff.label}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-terracotta" />
                <div>
                  <p className="font-display text-xs font-bold uppercase tracking-[0.14em] text-espresso/65">
                    Pune Areas Covered
                  </p>
                  <p className="mt-0.5 text-xs font-semibold leading-relaxed text-espresso">
                    {PUNE_LOCALITIES.join(' · ')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* SECTION 5 — TRUST, HYGIENE & PACKAGING PROOF                      */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="trust"
          className="relative bg-ivory-deep px-5 py-20 sm:px-8 lg:px-14"
        >
          <div className="relative z-20 mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
                  Kitchen & Hygiene Proof
                </p>
                <h2 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.03em] text-espresso sm:text-4xl">
                  Fresh bowls. Clean kraft packaging.
                </h2>
              </div>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-display text-xs font-bold uppercase tracking-[0.12em] text-terracotta hover:text-espresso"
              >
                <Instagram className="h-4 w-4" />
                Tag us with your FitBox
              </a>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {TRUST_GALLERY.map((card) => (
                <div
                  key={card.title}
                  className="reveal-card overflow-hidden rounded-3xl border border-gold/35 bg-ivory shadow-ticket"
                >
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <img
                      src={card.image}
                      alt={card.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-espresso/90 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.14em] text-gold-soft">
                      {card.badge}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="font-display text-lg font-extrabold text-espresso">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-espresso/70">
                      {card.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* SECTION 6 — BRAND PROMISE / USPs (Deep Espresso Contrast Band)    */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="promise"
          className="studio-espresso-bg relative overflow-hidden px-5 py-24 text-ivory sm:px-8 lg:px-14"
        >
          <div className="relative z-20 mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-gold">
                The FitBox Standard
              </p>
              <h2 className="mt-3 font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em] text-ivory sm:text-5xl">
                Built for daily discipline, without sacrificing flavor.
              </h2>

              <div className="mt-10 grid gap-5 sm:grid-cols-2">
                {BRAND_USPS.map((usp) => (
                  <div
                    key={usp.number}
                    className="reveal-card rounded-3xl border border-gold/25 bg-ivory/[0.04] p-6 backdrop-blur-sm transition hover:border-gold/60 hover:bg-ivory/[0.07]"
                  >
                    <span className="font-display text-xs font-bold tracking-[0.18em] text-terracotta">
                      {usp.number}
                    </span>
                    <h3 className="mt-2 font-display text-xl font-extrabold text-ivory">
                      {usp.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ivory/72">
                      {usp.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center lg:col-span-5">
              <div className="relative flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80">
                <div className="absolute inset-0 rounded-full border border-gold/30" />
                <img
                  src="/fitbox-seal.png"
                  alt="FitBox Pune 100% Pure Veg Seal — Fresh, High Protein, Homemade"
                  className="animate-slow-spin h-56 w-56 rounded-full object-contain shadow-card sm:h-72 sm:w-72"
                />
              </div>
              <p className="mt-6 text-center font-display text-xs font-bold uppercase tracking-[0.2em] text-gold-soft">
                100% Pure Veg • Protein Rich • Zero Maida • Homemade with Love
              </p>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* SECTION 7 — FAQ ACCORDION                                         */}
        {/* ---------------------------------------------------------------- */}
        <FaqSection />

        {/* ---------------------------------------------------------------- */}
        {/* SECTION 8 — ORDER ON WHATSAPP & LOCALITY PACKING FINALE           */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="order"
          className="studio-hero-bg relative overflow-hidden px-5 py-24 text-ivory sm:px-8 lg:px-14"
        >
          <div className="relative z-20 mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-gold-soft">
                  {DELIVERY_WINDOW} · {ORDER_CUTOFF}
                </p>
                <h2 className="mt-3 font-display text-4xl font-extrabold leading-[1.0] tracking-[-0.03em] text-ivory sm:text-5xl">
                  Ready for your first FitBox?
                </h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-ivory/90">
                  Choose weekly subscription (free delivery) or a single trial bowl — WhatsApp confirmation opens in one tap.
                </p>
              </div>

              <div className="hidden h-48 lg:block" />

              <div className="flex flex-wrap gap-2">
                {PUNE_LOCALITIES.map((area) => (
                  <span
                    key={area}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ivory/25 bg-espresso/25 px-3.5 py-1.5 text-xs font-medium text-ivory"
                  >
                    <MapPin className="h-3 w-3 text-gold" />
                    {area}
                  </span>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 lg:pl-8">
              <form
                onSubmit={handleInlineWhatsApp}
                className="relative mx-auto max-w-xl rounded-3xl border border-gold/40 bg-ivory p-7 text-espresso shadow-card sm:p-9"
              >
                <div className="flex items-center justify-between border-b border-dashed border-espresso/20 pb-5">
                  <FitBoxLogo variant="dark" size="sm" />
                  <span className="rounded-full bg-ivory-deep px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.16em] text-terracotta">
                    Order Slip
                  </span>
                </div>

                <div className="mt-6 space-y-5">
                  {/* Plan toggle */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setOrderPlan('Weekly Subscription (Mon–Sat)')}
                      className={`rounded-2xl border p-3 text-left transition ${
                        orderPlan === 'Weekly Subscription (Mon–Sat)'
                          ? 'border-terracotta bg-terracotta text-ivory'
                          : 'border-espresso/15 bg-white text-espresso hover:border-gold'
                      }`}
                    >
                      <span
                        className={`block font-display text-[10px] font-bold uppercase tracking-wider ${
                          orderPlan === 'Weekly Subscription (Mon–Sat)'
                            ? 'text-gold-soft'
                            : 'text-terracotta'
                        }`}
                      >
                        Free Delivery
                      </span>
                      <span className="block font-display text-sm font-extrabold">
                        Weekly Plan · ₹{WEEKLY_TOTAL_PRICE}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderPlan('Single Trial Bowl')}
                      className={`rounded-2xl border p-3 text-left transition ${
                        orderPlan === 'Single Trial Bowl'
                          ? 'border-terracotta bg-terracotta text-ivory'
                          : 'border-espresso/15 bg-white text-espresso hover:border-gold'
                      }`}
                    >
                      <span className="block font-display text-[10px] font-bold uppercase tracking-wider opacity-75">
                        Delivery Extra
                      </span>
                      <span className="block font-display text-sm font-extrabold">
                        Single Bowl · ₹{activeBowl.price}
                      </span>
                    </button>
                  </div>

                  <div>
                    <label
                      htmlFor="inline-name"
                      className="mb-1.5 block font-display text-xs font-bold uppercase tracking-[0.12em] text-espresso/80"
                    >
                      Your Name
                    </label>
                    <input
                      id="inline-name"
                      type="text"
                      required
                      value={orderName}
                      onChange={(e) => setOrderName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm text-espresso placeholder:text-espresso/35 focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
                    />
                  </div>

                  <div>
                    <p className="mb-2 font-display text-xs font-bold uppercase tracking-[0.12em] text-espresso/80">
                      Select Pune Locality
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {PUNE_LOCALITIES.map((area) => {
                        const active = orderLocality === area;
                        return (
                          <button
                            key={area}
                            type="button"
                            onClick={() => setOrderLocality(area)}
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

                  {orderPlan === 'Single Trial Bowl' && (
                    <div>
                      <label
                        htmlFor="inline-bowl"
                        className="mb-1.5 block font-display text-xs font-bold uppercase tracking-[0.12em] text-espresso/80"
                      >
                        Preferred Bowl
                      </label>
                      <select
                        id="inline-bowl"
                        value={activeBowl.id}
                        onChange={(e) => {
                          const idx = WEEKLY_MENU.findIndex(
                            (b) => b.id === e.target.value
                          );
                          if (idx !== -1) setSelectedBowlIndex(idx);
                        }}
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
                  <div className="space-y-2.5 rounded-2xl border border-gold/35 bg-ivory-deep/70 p-4">
                    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={orderExtraProtein}
                          onChange={(e) => setOrderExtraProtein(e.target.checked)}
                          className="h-4 w-4 rounded border-espresso/30 accent-terracotta"
                        />
                        <span className="font-medium text-espresso">
                          Extra Paneer / Boiled Chana
                        </span>
                      </span>
                      <span className="shrink-0 font-display text-xs font-bold text-terracotta">
                        +₹{isOrderWeekly ? `${EXTRA_PROTEIN_PRICE * 6}/wk` : `${EXTRA_PROTEIN_PRICE}`}
                      </span>
                    </label>

                    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
                      <span className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={orderJainPrep}
                          onChange={(e) => setOrderJainPrep(e.target.checked)}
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

                  <div className="flex items-center justify-between rounded-xl bg-ivory-deep px-4 py-2.5 text-sm">
                    <span className="font-medium text-espresso/75">
                      Estimated Total
                    </span>
                    <span className="font-display text-lg font-extrabold text-terracotta">
                      ₹{orderComputedTotal}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-7 inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-espresso px-6 py-4 font-display text-sm font-extrabold uppercase tracking-[0.1em] text-ivory shadow-tactile transition hover:bg-terracotta"
                >
                  {packedConfirm ? (
                    <>
                      <Check className="h-4 w-4 text-gold" />
                      Opening WhatsApp...
                    </>
                  ) : (
                    <>
                      <MessageCircle className="h-4 w-4 text-gold" />
                      Order on WhatsApp
                    </>
                  )}
                </button>
                <p className="mt-3 text-center text-xs text-espresso/60">
                  Pay easily via UPI / GPay after confirmation · Morning Batch {DELIVERY_WINDOW}
                </p>
              </form>
            </div>
          </div>
        </section>

      </main>

      {/* ------------------------------------------------------------------ */}
      {/* FOOTER — Monumental FitBox Wordmark + FSSAI Compliance Line         */}
      {/* ------------------------------------------------------------------ */}
      <footer className="relative z-20 overflow-hidden border-t border-gold/30 bg-ivory px-5 pb-24 pt-16 sm:px-8 sm:pb-12 lg:px-14">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div>
              <FitBoxLogo variant="dark" size="md" showTagline />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-espresso/70">
                100% pure veg, protein-rich meal bowls prepared fresh every morning in Pune with zero maida and homemade house dressings.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <p className="inline-flex items-center gap-2 rounded-lg border border-gold/40 bg-ivory-deep px-3 py-1.5 font-mono text-[11px] font-semibold text-espresso/80">
                  <ShieldCheck className="h-3.5 w-3.5 text-terracotta" />
                  FSSAI Reg. No.: {FSSAI_NUMBER}
                </p>
                <a
                  href={INSTAGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-espresso/15 bg-white px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.08em] text-espresso transition hover:border-terracotta hover:text-terracotta"
                >
                  <Instagram className="h-3.5 w-3.5 text-terracotta" />
                  Instagram
                </a>
                <a
                  href={buildQuickWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-espresso/15 bg-white px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.08em] text-espresso transition hover:border-terracotta hover:text-terracotta"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-terracotta" />
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-8 text-sm">
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-terracotta">
                  Explore
                </p>
                <ul className="mt-3 space-y-2 text-espresso/75">
                  <li>
                    <a href="#menu" className="hover:text-terracotta">
                      Weekly Menu
                    </a>
                  </li>
                  <li>
                    <a href="#plans" className="hover:text-terracotta">
                      Plans & Delivery
                    </a>
                  </li>
                  <li>
                    <a href="#trust" className="hover:text-terracotta">
                      Hygiene & Packaging
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="hover:text-terracotta">
                      FAQ
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-terracotta">
                  Delivering In
                </p>
                <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-espresso/75">
                  {PUNE_LOCALITIES.map((area) => (
                    <li key={area}>{area}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div
            aria-hidden="true"
            className="mt-12 select-none overflow-hidden text-center"
          >
            <p className="font-display text-[21vw] font-extrabold leading-[0.82] tracking-[-0.05em]">
              <span className="text-espresso">FIT</span>
              <span className="text-terracotta">BOX</span>
            </p>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-espresso/10 pt-6 text-xs text-espresso/60 sm:flex-row">
            <p>© {new Date().getFullYear()} FitBox Pune — Pune Ka Healthy Scene.</p>
            <button
              type="button"
              onClick={() => openBooking('Weekly Subscription (Mon–Sat)')}
              className="inline-flex items-center gap-1.5 font-display font-bold uppercase tracking-[0.12em] text-terracotta transition hover:text-espresso"
            >
              Start Weekly Plan (Free Delivery)
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </footer>

      <FloatingWhatsApp />

      <TrialOrderModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultBowlId={activeBowl.id}
        defaultPlan={modalPlan}
      />
    </div>
  );
}

export default App;
