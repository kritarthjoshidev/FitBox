import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  MapPin,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import {
  BOWL_LAYERS,
  BRAND_USPS,
  buildWhatsAppOrderUrl,
  PUNE_LOCALITIES,
  WEEKLY_MENU,
  type PuneLocality,
} from './data/menu';
import { FitBoxLogo } from './components/FitBoxLogo';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { TrialOrderModal } from './components/TrialOrderModal';
import { CanvasErrorBoundary } from './components/CanvasErrorBoundary';
import { FitBoxScene, type SceneScrollState } from './scene/FitBoxScene';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [selectedBowlIndex, setSelectedBowlIndex] = useState(0);
  const [activeLayerIndex, setActiveLayerIndex] = useState(0);
  const [activeSection, setActiveSection] = useState('hero');
  const [modalOpen, setModalOpen] = useState(false);

  // Inline Order / Packing section form state
  const [orderName, setOrderName] = useState('');
  const [orderLocality, setOrderLocality] = useState<PuneLocality>(PUNE_LOCALITIES[0]);
  const [orderSlot, setOrderSlot] = useState('Morning (7:30 – 9:30 AM)');
  const [packedConfirm, setPackedConfirm] = useState(false);

  const scrollStateRef = useRef<SceneScrollState>({
    progress: 0,
    explode: 0,
    lidClose: 0,
    visibility: 1,
  });

  const activeBowl = WEEKLY_MENU[selectedBowlIndex];
  const activeLayer = BOWL_LAYERS[activeLayerIndex];

  // Lenis smooth scrolling + GSAP ScrollTrigger synchronization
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
      // Global scroll progress driving the 3D bowl stage
      ScrollTrigger.create({
        trigger: document.body,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.4,
        onUpdate: (self) => {
          scrollStateRef.current.progress = self.progress;
        },
      });

      // Layer-by-layer exploded 8-layer bowl trigger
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
            BOWL_LAYERS.length - 1,
            Math.floor(p * BOWL_LAYERS.length)
          );
          setActiveLayerIndex(idx);
        },
      });

      // Packing finale: glide the snap lid shut as the user reaches Order on WhatsApp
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

      // Smoothly hide 3D bowl during Menu & Promise cards so photos & copy stay spotless
      ScrollTrigger.create({
        trigger: '#menu',
        start: 'top 80%',
        end: 'bottom 25%',
        onEnter: () => {
          scrollStateRef.current.visibility = 0;
        },
        onLeaveBack: () => {
          scrollStateRef.current.visibility = 1;
        },
      });
      ScrollTrigger.create({
        trigger: '#promise',
        start: 'top 85%',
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
      });

      // Active navigation section highlights
      ['hero', 'layers', 'menu', 'promise', 'order'].forEach((id) => {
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
          y: 36,
          opacity: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 86%',
            once: true,
          },
        });
      });
    });

    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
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

  const handleInlineWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    setPackedConfirm(true);
    const url = buildWhatsAppOrderUrl({
      name: orderName,
      locality: orderLocality,
      bowlName: `${activeBowl.day} — ${activeBowl.name}`,
      slot: orderSlot,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => setPackedConfirm(false), 3500);
  };

  return (
    <div className="relative min-h-screen bg-ivory text-espresso">
      <Preloader onComplete={() => ScrollTrigger.refresh()} />

      <Navbar
        activeSection={activeSection}
        onBookTrial={() => setModalOpen(true)}
      />

      {/* Persistent 1st-draft 3D Bowl Canvas upgraded with photo-exact 8-layer craft */}
      <CanvasErrorBoundary>
        <FitBoxScene
          palette={activeBowl.palette}
          scrollStateRef={scrollStateRef}
        />
      </CanvasErrorBoundary>

      <main className="relative">
        {/* ---------------------------------------------------------------- */}
        {/* SECTION 1 — HERO SHOWCASE (Full-bleed Terracotta Studio Room)     */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="hero"
          className="studio-hero-bg relative flex min-h-screen flex-col justify-between overflow-hidden px-5 pb-10 pt-24 text-ivory sm:px-8 lg:px-14"
        >
          {/* Giant Background Editorial Display Word (behind z-10 3D bowl) */}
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

          <div className="relative z-20 mx-auto flex w-full max-w-7xl items-center justify-between pt-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-espresso/20 px-4 py-1.5 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-gold" />
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.2em] text-ivory">
                Pune Ka Healthy Scene
              </span>
            </div>

            <div className="hidden items-center gap-3 text-xs font-medium text-ivory/85 sm:flex">
              <span>100% Pure Veg</span>
              <span className="text-gold">•</span>
              <span>Protein Rich</span>
              <span className="text-gold">•</span>
              <span>Zero Maida</span>
            </div>
          </div>

          <div className="relative z-20 mx-auto mt-auto grid w-full max-w-7xl gap-8 pt-[38vh] md:grid-cols-12 md:items-end md:pt-0">
            <div className="md:col-span-6 lg:col-span-5">
              <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-gold-soft">
                {activeBowl.day} Signature Bowl
              </p>
              <h1 className="mt-2 font-display text-4xl font-extrabold leading-[0.98] tracking-[-0.03em] text-ivory sm:text-5xl lg:text-6xl">
                {activeBowl.name}
              </h1>
              <p className="mt-4 max-w-md text-base leading-relaxed text-ivory/90">
                {activeBowl.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {activeBowl.highlights.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-ivory/25 bg-espresso/20 px-3.5 py-1.5 text-xs font-medium text-ivory backdrop-blur-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-start gap-5 md:col-span-6 md:items-end lg:col-span-7">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(true)}
                  className="inline-flex items-center gap-2.5 rounded-2xl bg-ivory px-7 py-4 font-display text-sm font-extrabold uppercase tracking-[0.08em] text-espresso shadow-tactile transition hover:-translate-y-0.5 hover:bg-gold-soft"
                >
                  <MessageCircle className="h-4 w-4 text-terracotta" />
                  Book Your Trial Bowl
                </button>
                <a
                  href="#menu"
                  className="inline-flex items-center gap-2 rounded-2xl border border-ivory/35 bg-espresso/25 px-5 py-4 font-display text-xs font-bold uppercase tracking-[0.12em] text-ivory backdrop-blur-sm transition hover:bg-espresso/45"
                >
                  Weekly Menu
                  <ArrowUpRight className="h-4 w-4 text-gold" />
                </a>
              </div>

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
          <div className="sticky top-20 mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-between">
            {/* Giant Background Layer Index (behind exploded 3D bowl) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-2 z-0 flex select-none justify-center overflow-hidden"
            >
              <span className="font-display text-[22vw] font-extrabold leading-none tracking-[-0.05em] text-terracotta/10 sm:text-[18vw]">
                {activeLayer.indexLabel}/08
              </span>
            </div>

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

              {/* Center space showcases the exploded 8-layer 3D bowl */}
              <div className="hidden h-[46vh] md:col-span-4 md:block" />

              {/* Right Active Layer Stack List */}
              <div className="md:col-span-4">
                <div className="rounded-3xl border border-gold/35 bg-ivory/92 p-2.5 shadow-card backdrop-blur-sm">
                  {BOWL_LAYERS.map((layer, index) => {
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
        {/* SECTION 3 — WEEKLY MENU (Monday – Saturday, Photoreal Photos)     */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="menu"
          className="relative bg-ivory-deep px-5 py-24 sm:px-8 lg:px-14"
        >
          <div className="relative z-20 mx-auto max-w-7xl">
            <div className="flex flex-col justify-between gap-6 border-b border-espresso/10 pb-8 md:flex-row md:items-end">
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-terracotta">
                  Monday to Saturday
                </p>
                <h2 className="mt-2 font-display text-4xl font-extrabold tracking-[-0.03em] text-espresso sm:text-5xl">
                  The Weekly Menu
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-espresso/70 sm:text-base">
                Six thoughtfully balanced bowls rotated across the week. Tap any day to preview it in 3D and book your trial bowl on WhatsApp.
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
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <h3 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-espresso">
                          {bowl.name}
                        </h3>
                        <p className="mt-3 text-sm leading-relaxed text-espresso/75">
                          {bowl.description}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {bowl.highlights.map((item) => (
                            <span
                              key={item}
                              className="rounded-full border border-gold/40 bg-ivory-deep px-3 py-1 text-[11px] font-medium text-espresso/80"
                            >
                              {item}
                            </span>
                          ))}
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
                          {isSelected ? 'Showing in 3D' : 'Preview in 3D'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedBowlIndex(index);
                            setModalOpen(true);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-espresso px-3.5 py-2 font-display text-[11px] font-bold uppercase tracking-[0.1em] text-ivory transition hover:bg-terracotta"
                        >
                          Book Bowl
                          <ArrowUpRight className="h-3.5 w-3.5 text-gold" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* SECTION 4 — BRAND PROMISE / USPs (Deep Espresso Contrast Band)    */}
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
        {/* SECTION 5 — ORDER ON WHATSAPP & LOCALITY PACKING FINALE           */}
        {/* ---------------------------------------------------------------- */}
        <section
          id="order"
          className="studio-hero-bg relative overflow-hidden px-5 py-24 text-ivory sm:px-8 lg:px-14"
        >
          <div className="relative z-20 mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-6 lg:col-span-5">
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-[0.22em] text-gold-soft">
                  Delivering Fresh Across Pune
                </p>
                <h2 className="mt-3 font-display text-4xl font-extrabold leading-[1.0] tracking-[-0.03em] text-ivory sm:text-5xl">
                  Ready for your first FitBox?
                </h2>
                <p className="mt-4 max-w-md text-base leading-relaxed text-ivory/90">
                  Choose your locality and preferred bowl. Your fresh-seal lid drops, and your WhatsApp request is ready in one tap.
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
                    Trial Slip
                  </span>
                </div>

                <div className="mt-6 space-y-5">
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

                  <div className="grid gap-4 sm:grid-cols-2">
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
                            {bowl.day} — {bowl.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="inline-slot"
                        className="mb-1.5 block font-display text-xs font-bold uppercase tracking-[0.12em] text-espresso/80"
                      >
                        Delivery Slot
                      </label>
                      <select
                        id="inline-slot"
                        value={orderSlot}
                        onChange={(e) => setOrderSlot(e.target.value)}
                        className="w-full rounded-xl border border-espresso/15 bg-white px-3.5 py-3 text-sm text-espresso focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20"
                      >
                        <option value="Morning (7:30 – 9:30 AM)">
                          Morning (7:30 – 9:30 AM)
                        </option>
                        <option value="Lunch (12:00 – 2:00 PM)">
                          Lunch (12:00 – 2:00 PM)
                        </option>
                      </select>
                    </div>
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
              </form>
            </div>
          </div>
        </section>
      </main>

      {/* ------------------------------------------------------------------ */}
      {/* FOOTER — Monumental FitBox Wordmark                                 */}
      {/* ------------------------------------------------------------------ */}
      <footer className="relative z-20 overflow-hidden border-t border-gold/30 bg-ivory px-5 pb-10 pt-16 sm:px-8 lg:px-14">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-end">
            <div>
              <FitBoxLogo variant="dark" size="md" showTagline />
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-espresso/70">
                100% pure veg, protein-rich meal bowls prepared fresh every morning in Pune with zero maida and homemade house dressings.
              </p>
            </div>

            <div className="flex flex-wrap gap-8 text-sm">
              <div>
                <p className="font-display text-xs font-bold uppercase tracking-[0.16em] text-terracotta">
                  Explore
                </p>
                <ul className="mt-3 space-y-2 text-espresso/75">
                  <li>
                    <a href="#hero" className="hover:text-terracotta">
                      Signature Bowls
                    </a>
                  </li>
                  <li>
                    <a href="#layers" className="hover:text-terracotta">
                      Eight Layers
                    </a>
                  </li>
                  <li>
                    <a href="#menu" className="hover:text-terracotta">
                      Weekly Menu
                    </a>
                  </li>
                  <li>
                    <a href="#order" className="hover:text-terracotta">
                      Book Trial Bowl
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
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 font-display font-bold uppercase tracking-[0.12em] text-terracotta transition hover:text-espresso"
            >
              Book Your Trial Bowl
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </footer>

      <TrialOrderModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        defaultBowlId={activeBowl.id}
      />
    </div>
  );
}

export default App;
