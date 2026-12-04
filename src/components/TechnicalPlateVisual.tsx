import type { TechnicalPlateKind } from '../types/editorial';

interface TechnicalPlateVisualProps {
  kind?: TechnicalPlateKind;
  title: string;
  compact?: boolean;
}

export function TechnicalPlateVisual({
  kind = 'axial-flux-cross-section',
  title,
  compact = false,
}: TechnicalPlateVisualProps) {
  const labelSize = compact ? 'text-[10px]' : 'text-xs';

  return (
    <div className="relative w-full h-full bg-[#F7F7F4] dark:bg-[#171815] border border-stone-200 dark:border-stone-800 flex flex-col justify-between p-4 sm:p-6 overflow-hidden select-none">
      <div className="flex items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-2">
        <span className={`${labelSize} font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400 truncate`}>
          {title}
        </span>
        <span className={`${labelSize} font-mono tabular-nums text-[#52601D] dark:text-[#D4DC7A] shrink-0`}>
          CAD / TELEMETRY
        </span>
      </div>

      <div className="flex-1 flex items-center justify-center py-3">
        {kind === 'axial-flux-cross-section' && (
          <svg viewBox="0 0 420 200" className="w-full h-full max-h-56 text-stone-800 dark:text-stone-200" aria-hidden="true">
            <defs>
              <pattern id="grid-axial" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="0.7" />
              </pattern>
            </defs>
            <rect width="420" height="200" fill="url(#grid-axial)" />
            <line x1="24" y1="100" x2="396" y2="100" stroke="currentColor" strokeOpacity="0.35" strokeDasharray="6 4" strokeWidth="1" />
            <rect x="92" y="34" width="28" height="132" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <rect x="300" y="34" width="28" height="132" rx="3" fill="none" stroke="currentColor" strokeWidth="1.5" />
            <rect x="148" y="24" width="124" height="152" rx="4" fill="#DDE48E" fillOpacity="0.22" stroke="#6B7D26" strokeWidth="1.8" />
            {[46, 74, 102, 130].map((y) => (
              <rect key={y} x="164" y={y} width="92" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="1.2" />
            ))}
            <path d="M 120 60 C 145 60, 145 80, 164 80 M 256 80 C 275 80, 275 60, 300 60" fill="none" stroke="#85972B" strokeWidth="1.6" />
            <path d="M 120 140 C 145 140, 145 120, 164 120 M 256 120 C 275 120, 275 140, 300 140" fill="none" stroke="#85972B" strokeWidth="1.6" />
            <text x="84" y="186" fontSize="10" fontFamily="monospace" fill="currentColor">ROTOR A</text>
            <text x="172" y="186" fontSize="10" fontFamily="monospace" fill="currentColor">YOKELESS STATOR</text>
            <text x="292" y="186" fontSize="10" fontFamily="monospace" fill="currentColor">ROTOR B</text>
          </svg>
        )}

        {(kind === 'bifacial-irradiance-curve' ||
          kind === 'extraction-thermal-profile' ||
          kind === 'waveguide-dispersion-plot') && (
          <svg viewBox="0 0 420 200" className="w-full h-full max-h-56 text-stone-800 dark:text-stone-200" aria-hidden="true">
            <line x1="44" y1="24" x2="44" y2="168" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
            <line x1="44" y1="168" x2="394" y2="168" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.2" />
            {[56, 92, 128].map((y) => (
              <line key={y} x1="44" y1={y} x2="394" y2={y} stroke="currentColor" strokeOpacity="0.1" strokeDasharray="4 4" />
            ))}
            <path
              d="M 44 148 C 110 132, 165 62, 224 44 C 282 28, 330 58, 390 112"
              fill="none"
              stroke="#6E7F26"
              strokeWidth="2.5"
            />
            <path
              d="M 44 156 C 110 148, 175 104, 224 88 C 280 72, 335 96, 390 136"
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.45"
              strokeDasharray="5 4"
              strokeWidth="1.5"
            />
            <circle cx="224" cy="44" r="4.5" fill="#DDE48E" stroke="#3F4D1B" strokeWidth="1.5" />
            <text x="234" y="42" fontSize="10" fontFamily="monospace" fill="currentColor">PEAK EFFICIENCY</text>
            <text x="54" y="186" fontSize="10" fontFamily="monospace" fill="currentColor">BASELINE</text>
            <text x="310" y="186" fontSize="10" fontFamily="monospace" fill="currentColor">MEASURED (+18.4%)</text>
          </svg>
        )}

        {(kind === 'impeller-aero-mesh' ||
          kind === 'gantry-throughput-diagram' ||
          kind === 'clt-load-distribution' ||
          kind === 'clearing-latency-topology') && (
          <svg viewBox="0 0 420 200" className="w-full h-full max-h-56 text-stone-800 dark:text-stone-200" aria-hidden="true">
            <circle cx="145" cy="100" r="66" fill="none" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.2" />
            <circle cx="145" cy="100" r="42" fill="#DDE48E" fillOpacity="0.18" stroke="#6B7D26" strokeWidth="1.4" />
            <circle cx="145" cy="100" r="14" fill="none" stroke="currentColor" strokeWidth="1.4" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              const x1 = 145 + Math.cos(rad) * 14;
              const y1 = 100 + Math.sin(rad) * 14;
              const x2 = 145 + Math.cos(rad + 0.35) * 64;
              const y2 = 100 + Math.sin(rad + 0.35) * 64;
              return (
                <line key={deg} x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="1.3" />
              );
            })}
            <rect x="242" y="42" width="146" height="116" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
            <line x1="256" y1="74" x2="372" y2="74" stroke="#6B7D26" strokeWidth="4" />
            <line x1="256" y1="102" x2="340" y2="102" stroke="currentColor" strokeOpacity="0.5" strokeWidth="4" />
            <line x1="256" y1="130" x2="356" y2="130" stroke="currentColor" strokeOpacity="0.3" strokeWidth="4" />
            <text x="256" y="64" fontSize="9.5" fontFamily="monospace" fill="currentColor">TOLERANCE ENVELOPE</text>
            <text x="256" y="94" fontSize="9.5" fontFamily="monospace" fill="currentColor">STRESS MARGIN</text>
            <text x="256" y="122" fontSize="9.5" fontFamily="monospace" fill="currentColor">CYCLE DELTA</text>
          </svg>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-stone-200 dark:border-stone-800 pt-2 text-[11px] font-mono tabular-nums text-stone-500 dark:text-stone-400">
        <span>ISO CAL · VERIFIED</span>
        {!compact && <span>0.01 MM / 99.1% CONFIDENCE</span>}
      </div>
    </div>
  );
}
