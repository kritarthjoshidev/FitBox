import { useEffect, useState } from 'react';

export interface CutoffStatus {
  isClosed: boolean;
  label: string;
}

/**
 * Computes remaining time until 9:00 PM IST (Asia/Kolkata) regardless of visitor's local TZ.
 * Returns a clean status string with zero layout shift.
 */
function computeIstCutoff(): CutoffStatus {
  const now = new Date();
  const istParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const hour = Number(istParts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const minute = Number(istParts.find((p) => p.type === 'minute')?.value ?? 0);

  const nowMinutes = hour * 60 + minute;
  const cutoffMinutes = 21 * 60; // 9:00 PM IST

  if (nowMinutes >= cutoffMinutes) {
    return {
      isClosed: true,
      label: 'Pre-ordering open for the next morning batch',
    };
  }

  const remaining = cutoffMinutes - nowMinutes;
  const hrs = Math.floor(remaining / 60);
  const mins = remaining % 60;

  return {
    isClosed: false,
    label: `Tomorrow's morning batch closes in ${hrs}h ${mins}m`,
  };
}

export function useCutoffCountdown(): CutoffStatus {
  const [status, setStatus] = useState<CutoffStatus>(() => computeIstCutoff());

  useEffect(() => {
    const id = window.setInterval(() => {
      setStatus(computeIstCutoff());
    }, 60_000);
    return () => window.clearInterval(id);
  }, []);

  return status;
}
