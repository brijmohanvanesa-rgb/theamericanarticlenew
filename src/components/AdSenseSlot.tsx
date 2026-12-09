import { useEffect, useRef } from 'react';
import { getAdSlotSpec, type AdPlacementId } from '../utils/adsense';

interface AdSenseSlotProps {
  placement: AdPlacementId;
  className?: string;
}

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export function AdSenseSlot({ placement, className = '' }: AdSenseSlotProps) {
  const spec = getAdSlotSpec(placement);
  const pushedRef = useRef(false);

  const clientId = (import.meta.env.VITE_ADSENSE_CLIENT as string | undefined)?.trim() || '';
  const slotId =
    ((import.meta.env[spec.envSlotKey] as string | undefined) || '').trim();
  const isLiveConfigured =
    /^ca-pub-\d{10,20}$/.test(clientId) && /^\d{6,15}$/.test(slotId);

  useEffect(() => {
    if (!isLiveConfigured || pushedRef.current) return;

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[data-adsense-client="${clientId}"]`
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
        clientId
      )}`;
      script.setAttribute('data-adsense-client', clientId);
      document.head.appendChild(script);
    }

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedRef.current = true;
    } catch {
      // Ignore if blocker prevents adsbygoogle push
    }
  }, [clientId, isLiveConfigured]);

  return (
    <aside
      aria-label={`Advertisement: ${spec.title}`}
      data-ad-placement={spec.id}
      className={`my-2 flex flex-col items-center ${className}`}
    >
      <div className={`w-full mx-auto flex flex-col items-center ${spec.maxWidthClass}`}>
        <div className="w-full flex items-center justify-between mb-1.5 px-0.5">
          <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400">
            Advertisement
          </span>
          <span className="text-[10px] font-mono text-stone-400 dark:text-stone-500">
            {spec.desktopSize}
          </span>
        </div>

        <div
          className={`w-full rounded-lg border border-dashed border-stone-300 dark:border-stone-700 bg-stone-50/80 dark:bg-[#171815] flex items-center justify-center overflow-hidden px-4 py-3 text-center ${spec.minHeightClass}`}
        >
          {isLiveConfigured ? (
            <ins
              className={`adsbygoogle block w-full ${spec.minHeightClass}`}
              data-ad-client={clientId}
              data-ad-slot={slotId}
              data-ad-format={spec.adFormat === 'fluid' ? 'fluid' : 'auto'}
              data-ad-layout={spec.adFormat === 'fluid' ? 'in-article' : undefined}
              data-full-width-responsive="true"
            />
          ) : (
            <div className="space-y-1 max-w-md">
              <div className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                Google AdSense · {spec.title}
              </div>
              <p className="text-[11px] font-mono text-stone-500 dark:text-stone-400">
                Desktop {spec.desktopSize} · Mobile {spec.mobileSize} · Reserved {spec.minHeightPx}px min-height
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
