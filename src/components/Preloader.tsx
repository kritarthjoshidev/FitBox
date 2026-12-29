import { useEffect, useState } from 'react';
import { FitBoxLogo } from './FitBoxLogo';

interface PreloaderProps {
  onComplete: () => void;
}

/**
 * Inspired by the showcase's iconic stacking preloader:
 * starts on a warm ivory screen with the FitBox monogram pulsing into focus,
 * then lifts away cleanly once ready.
 */
export function Preloader({ onComplete }: PreloaderProps) {
  const [phase, setPhase] = useState<'stack' | 'exit' | 'done'>('stack');

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase('exit'), 950);
    const t2 = window.setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 1500);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onComplete]);

  if (phase === 'done') return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-ivory transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        phase === 'exit' ? '-translate-y-full opacity-95' : 'translate-y-0 opacity-100'
      }`}
    >
      <div className="relative flex flex-col items-center gap-5">
        <div
          className={`transition-transform duration-700 ease-out ${
            phase === 'stack' ? 'scale-100' : 'scale-90'
          }`}
        >
          <FitBoxLogo variant="dark" size="lg" showTagline />
        </div>

        {/* Minimal terracotta & gold loading bar */}
        <div className="h-[3px] w-40 overflow-hidden rounded-full bg-espresso/10">
          <div className="h-full w-full origin-left animate-[loaderFill_0.9s_ease-out_forwards] rounded-full bg-terracotta" />
        </div>
      </div>

      <style>{`
        @keyframes loaderFill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  );
}
