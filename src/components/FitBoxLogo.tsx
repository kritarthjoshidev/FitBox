import { useState } from 'react';

interface FitBoxLogoProps {
  variant?: 'dark' | 'light' | 'auto';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

/**
 * Renders `/logo.png` if placed in `public/logo.png`; otherwise cleanly renders
 * the crisp inline SVG matching FitBox's terracotta-and-charcoal "FB" bowl monogram
 * and "FITBOX" wordmark with zero broken-image flash.
 */
export function FitBoxLogo({
  variant = 'dark',
  size = 'md',
  showTagline = false,
  className = '',
}: FitBoxLogoProps) {
  const [logoImgFailed, setLogoImgFailed] = useState(false);

  const heightClass =
    size === 'sm' ? 'h-8' : size === 'lg' ? 'h-14' : 'h-10';

  const primaryText = variant === 'light' ? '#FAF7F0' : '#1F1A17';
  const taglineColor = variant === 'light' ? '#E5C690' : '#6A5B50';
  const terracotta = '#C85A32';
  const gold = '#D4A359';

  if (!logoImgFailed) {
    // Only tries /logo.png when present; silently falls back to inline SVG
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
        <img
          src="/logo.png"
          alt="FitBox Pune"
          className={`${heightClass} w-auto object-contain hidden`}
          onLoad={(e) => {
            e.currentTarget.classList.remove('hidden');
            const fallback = e.currentTarget.nextElementSibling;
            if (fallback) fallback.classList.add('hidden');
          }}
          onError={() => setLogoImgFailed(true)}
        />
        <LogoSvg
          primaryText={primaryText}
          terracotta={terracotta}
          gold={gold}
          taglineColor={taglineColor}
          size={size}
          showTagline={showTagline}
        />
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <LogoSvg
        primaryText={primaryText}
        terracotta={terracotta}
        gold={gold}
        taglineColor={taglineColor}
        size={size}
        showTagline={showTagline}
      />
    </div>
  );
}

interface LogoSvgProps {
  primaryText: string;
  terracotta: string;
  gold: string;
  taglineColor: string;
  size: 'sm' | 'md' | 'lg';
  showTagline: boolean;
}

function LogoSvg({
  primaryText,
  terracotta,
  gold,
  taglineColor,
  size,
  showTagline,
}: LogoSvgProps) {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 52 : 38;
  const wordSize =
    size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-3xl sm:text-4xl' : 'text-2xl';

  return (
    <div className="inline-flex items-center gap-2.5">
      {/* Crisp FB Bowl Monogram */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Terracotta F */}
        <path
          d="M9 11H28V19H18V26H27V33H18V39H9V11Z"
          fill={terracotta}
        />
        {/* Charcoal / Ivory B */}
        <path
          d="M32 11H46.5C51.6 11 55 13.7 55 18.2C55 21.1 53.4 23.4 50.8 24.4C53.9 25.3 55.8 27.9 55.8 31.3C55.8 36.2 52.1 39 46.6 39H32V11ZM40.5 22H44.6C46.3 22 47.2 21.2 47.2 19.8C47.2 18.4 46.3 17.6 44.6 17.6H40.5V22ZM40.5 32.4H45.2C47.1 32.4 48.1 31.6 48.1 30C48.1 28.4 47.1 27.6 45.2 27.6H40.5V32.4Z"
          fill={primaryText}
        />
        {/* Iconic Terracotta Bowl Arc */}
        <path
          d="M8 43H56C54.6 52.2 44.6 58.5 32 58.5C19.4 58.5 9.4 52.2 8 43Z"
          fill={terracotta}
        />
        {/* Subtle Gold Rim Line */}
        <rect x="8" y="42" width="48" height="2" rx="1" fill={gold} opacity="0.85" />
      </svg>

      {/* Wordmark */}
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-tight ${wordSize}`}
          style={{ letterSpacing: '-0.03em' }}
        >
          <span style={{ color: primaryText }}>FIT</span>
          <span style={{ color: terracotta }}>BOX</span>
        </span>
        {showTagline && (
          <span
            className="mt-1 font-sans text-[10px] font-medium uppercase tracking-[0.2em]"
            style={{ color: taglineColor }}
          >
            Pune Ka Healthy Scene
          </span>
        )}
      </div>
    </div>
  );
}
