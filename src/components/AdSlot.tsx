import React, { useEffect, useRef, useState } from 'react';

export type AdProviderType = 'adsense' | 'none';

// Only allow placements inside substantial study-notes articles (maximum 2 visible ads per page)
export type AdPlacementType = 'notes_inline' | 'notes_end';

interface AdSlotProps {
  placement: AdPlacementType;
  unitId?: string;
  className?: string;
  darkMode?: boolean;
  onNavigateRoute?: (route: string) => void;
  cookieConsent?: 'accepted' | 'declined' | null;
  isPremium?: boolean;
  hasSubstantialContent?: boolean;
}

export const AdSlot: React.FC<AdSlotProps> = ({
  placement,
  unitId,
  className = '',
  darkMode = false,
  cookieConsent,
  isPremium = false,
  hasSubstantialContent = false,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [adBlocked, setAdBlocked] = useState(false);
  const [adsensePushed, setAdsensePushed] = useState(false);

  const envProvider = (
    (import.meta.env.VITE_AD_PROVIDER as string) || 'adsense'
  ).toLowerCase() as AdProviderType;

  const adsensePubId =
    (import.meta.env.VITE_ADSENSE_PUB_ID as string) || 'ca-pub-2767233334595775';

  // Read placement slot ID from prop or env variable (e.g. VITE_ADSENSE_SLOT_NOTES_INLINE)
  const slotEnvKey = `VITE_ADSENSE_SLOT_${placement.toUpperCase()}`;
  const slotUnitId = (unitId || (import.meta.env[slotEnvKey] as string) || '').trim();

  // All React hooks MUST execute unconditionally on every render before any early return.
  useEffect(() => {
    if (
      isPremium ||
      !hasSubstantialContent ||
      envProvider !== 'adsense' ||
      !slotUnitId ||
      adsensePushed ||
      adBlocked
    ) {
      return;
    }

    // Do not push AdSense requests inside hidden or zero-width containers
    const el = containerRef.current;
    if (!el || el.offsetWidth <= 0) {
      return;
    }

    try {
      const win = window as any;
      win.adsbygoogle = win.adsbygoogle || [];

      if (cookieConsent === 'declined') {
        win.adsbygoogle.requestNonPersonalizedAds = 1;
      }

      win.adsbygoogle.push({});
      setAdsensePushed(true);
    } catch {
      setAdBlocked(true);
    }
  }, [
    isPremium,
    hasSubstantialContent,
    envProvider,
    slotUnitId,
    adsensePushed,
    adBlocked,
    cookieConsent,
  ]);

  // Strict AdSense Policy Safeguard:
  // Collapse completely (render null) if:
  // - User has Premium
  // - Current screen lacks substantial original publisher content
  // - Provider is 'none'
  // - No real AdSense slot ID is configured (never render fake house-ad boxes)
  if (
    isPremium ||
    !hasSubstantialContent ||
    envProvider !== 'adsense' ||
    !slotUnitId ||
    adBlocked
  ) {
    return null;
  }

  return (
    <aside
      ref={containerRef}
      aria-label="Advertisement"
      data-ad-placement={placement}
      className={`no-print my-6 rounded-xl border p-3 text-center overflow-hidden transition-colors ${
        darkMode
          ? 'border-slate-800 bg-slate-900/60'
          : 'border-slate-200 bg-slate-50/70'
      } ${className}`}
    >
      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center justify-between px-1">
        <span>Advertisement</span>
        <span className="text-[9px] font-normal text-slate-400">Sponsored</span>
      </div>
      <div className="min-h-[90px] w-full flex items-center justify-center overflow-hidden">
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', textAlign: 'center' }}
          data-ad-client={adsensePubId}
          data-ad-slot={slotUnitId}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
};
