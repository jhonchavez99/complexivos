import { useMemo } from 'react';

export function WhiteBowIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      className={`white-bow-hover text-white shrink-0 pointer-events-none ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d="M12 10c-3.5-4.5-8.5-2.5-7 2 1 2.8 4.5 1.5 7-2z"
        fill="currentColor"
        fillOpacity="0.25"
      />
      <path
        d="M12 10c3.5-4.5 8.5-2.5 7 2-1 2.8-4.5 1.5-7-2z"
        fill="currentColor"
        fillOpacity="0.25"
      />
      <circle cx="12" cy="10.5" r="2" fill="currentColor" />
      <path d="M10.5 12.5L8 19M13.5 12.5L16 19" />
    </svg>
  );
}

export function GiftBoxIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg
      className={`shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 7c-2.5-3-6-1.5-5 1.5C7.7 10.5 10.5 9.5 12 7z" />
      <path d="M12 7c2.5-3 6-1.5 5 1.5-.7 2-3.5 1-5-1.5z" />
      <rect x="4" y="10" width="16" height="10" rx="2" />
      <path d="M12 10v10M4 14h16" />
    </svg>
  );
}

export function NordicRibbonOverlay({ compact = false }: { compact?: boolean }) {
  return (
    <span className="nordic-ribbon pointer-events-none absolute inset-0" aria-hidden="true">
      <span
        className={`absolute top-0 bottom-0 bg-light-surface-container-lowest ${
          compact ? 'right-6 w-2' : 'right-8 w-2.5'
        }`}
      />
      <span
        className={`absolute top-1/2 -translate-y-1/2 right-0 bg-light-surface-container-lowest ${
          compact ? 'w-10 h-1.5' : 'w-16 h-2'
        }`}
      />
    </span>
  );
}

export function SnowLayer() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        left: `${(i * 37) % 98}%`,
        size: 8 + (i % 4) * 3,
        duration: `${9 + (i % 6) * 2.2}s`,
        delay: `${-1 * (i * 1.1)}s`,
        isStar: i % 2 === 0,
      })),
    []
  );

  return (
    <div
      id="snow-layer"
      className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0 no-print"
      aria-hidden="true"
    >
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        >
          {flake.isStar ? (
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="#B8C9DC"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <path d="M8 1v14M1 8h14M3 3l10 10M13 3L3 13" />
            </svg>
          ) : (
            <svg viewBox="0 0 12 12">
              <circle
                cx="6"
                cy="6"
                r="3.5"
                fill="#DCE6F2"
                stroke="#B8C9DC"
                strokeWidth="1"
              />
            </svg>
          )}
        </span>
      ))}
    </div>
  );
}

/** Exact 8 Stitch Corner Christmas Candies & Gift Boxes */
export function FestiveDoodles() {
  return (
    <div
      className="pointer-events-none select-none hidden xl:block z-10 no-print"
      aria-hidden="true"
    >
      {/* Top-Left: Gift Box with Bow + Peppermint Candy */}
      <div className="fixed top-12 left-6 lg:left-10 flex flex-col items-center gap-4">
        <div className="pointer-events-auto doodle-item p-2">
          <svg
            className="w-24 h-24"
            viewBox="0 0 96 96"
            fill="none"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="20" y="40" width="56" height="40" rx="6" fill="#FFFFFF" stroke="#1C1917" />
            <rect x="16" y="30" width="64" height="12" rx="4" fill="#FDECEC" stroke="#A62626" />
            <path d="M48 30v50" stroke="#A62626" strokeWidth="4" />
            <path d="M20 58h56" stroke="#1F5E3B" strokeWidth="2" strokeDasharray="4 4" />
            <path
              d="M48 30c-10-12-22-6-18 4 3 7 12 4 18-4z"
              fill="#FDECEC"
              stroke="#A62626"
            />
            <path
              d="M48 30c10-12 22-6 18 4-3 7-12 4-18-4z"
              fill="#FDECEC"
              stroke="#A62626"
            />
            <circle cx="48" cy="30" r="3.5" fill="#A62626" stroke="#1C1917" />
          </svg>
        </div>
        <div className="pointer-events-auto doodle-item-alt p-1">
          <svg
            className="w-20 h-12"
            viewBox="0 0 80 48"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="40" cy="24" r="11" fill="#FFFFFF" stroke="#1F5E3B" />
            <path d="M33 17l14 14M40 13v22M29 24h22" stroke="#A62626" />
            <path d="M29 24l-8-5v10zM51 24l8-5v10z" fill="#E6F2EC" stroke="#1F5E3B" />
          </svg>
        </div>
      </div>

      {/* Top-Right: Striped Candy Cane + Small Gift Box */}
      <div className="fixed top-12 right-6 lg:right-10 flex flex-col items-center gap-4">
        <div className="pointer-events-auto doodle-item-alt p-2">
          <svg
            className="w-24 h-24"
            viewBox="0 0 96 96"
            fill="none"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M38 78V32a14 14 0 0 1 28 0v5" stroke="#A62626" strokeWidth="8" />
            <path
              d="M38 78V32a14 14 0 0 1 28 0v5"
              stroke="#FFFFFF"
              strokeWidth="3"
              strokeDasharray="6 8"
            />
            <path d="M38 78V32a14 14 0 0 1 28 0v5" stroke="#1C1917" strokeWidth="1.5" />
            <path
              d="M26 24c-6-4-8-10-2-14 5 2 8 7 6 12"
              fill="#E6F2EC"
              stroke="#1F5E3B"
              strokeWidth="1.8"
            />
            <circle cx="28" cy="24" r="2.5" fill="#A62626" stroke="#1C1917" strokeWidth="1.4" />
          </svg>
        </div>
        <div className="pointer-events-auto doodle-item p-1">
          <svg
            className="w-20 h-14"
            viewBox="0 0 80 56"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="22" y="20" width="36" height="26" rx="5" fill="#E6F2EC" stroke="#1F5E3B" />
            <path d="M40 20v26M22 33h36" stroke="#A62626" strokeWidth="2.5" />
            <path d="M40 20c-7-8-15-4-12 3 2 4 8 2 12-3z" fill="#FDECEC" stroke="#A62626" />
            <path d="M40 20c7-8 15-4 12 3-2 4-8 2-12-3z" fill="#FDECEC" stroke="#A62626" />
          </svg>
        </div>
      </div>

      {/* Bottom-Left: Wrapped Candy + Tall Christmas Gift */}
      <div className="fixed bottom-10 left-6 lg:left-10 flex flex-col items-center gap-4">
        <div className="pointer-events-auto doodle-item p-1">
          <svg
            className="w-20 h-12"
            viewBox="0 0 80 48"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="24" y="14" width="32" height="18" rx="9" fill="#FDECEC" stroke="#A62626" />
            <path d="M34 14v18M46 14v18" stroke="#A62626" />
            <path d="M24 23l-8-6v12zM56 23l8-6v12z" fill="#E6F2EC" stroke="#1F5E3B" />
          </svg>
        </div>
        <div className="pointer-events-auto doodle-item-alt p-2">
          <svg
            className="w-24 h-24"
            viewBox="0 0 96 96"
            fill="none"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="24" y="34" width="48" height="46" rx="6" fill="#E6F2EC" stroke="#1F5E3B" />
            <rect x="20" y="26" width="56" height="10" rx="4" fill="#FFFFFF" stroke="#1C1917" />
            <path d="M48 26v54" stroke="#A62626" strokeWidth="4" />
            <path d="M48 26c-9-10-18-5-15 3 2 5 10 3 15-3z" fill="#FDECEC" stroke="#A62626" />
            <path d="M48 26c9-10 18-5 15 3-2 5-10 3-15-3z" fill="#FDECEC" stroke="#A62626" />
            <circle cx="48" cy="26" r="3" fill="#A62626" />
          </svg>
        </div>
      </div>

      {/* Bottom-Right: Festive Bow + Double Gift & Lollipop */}
      <div className="fixed bottom-10 right-6 lg:right-10 flex flex-col items-center gap-4">
        <div className="pointer-events-auto doodle-item-alt p-1">
          <svg
            className="w-20 h-12"
            viewBox="0 0 80 48"
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M40 20c-9-9-18-4-15 5 2 6 11 4 15-5z" fill="#FDECEC" stroke="#A62626" />
            <path d="M40 20c9-9 18-4 15 5-2 6-11 4-15-5z" fill="#FDECEC" stroke="#A62626" />
            <circle cx="40" cy="20" r="3" fill="#1F5E3B" stroke="#1C1917" />
            <path d="M37 23l-5 13M43 23l5 13" stroke="#A62626" />
          </svg>
        </div>
        <div className="pointer-events-auto doodle-item p-2">
          <svg
            className="w-24 h-24"
            viewBox="0 0 96 96"
            fill="none"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="20" y="42" width="44" height="36" rx="6" fill="#FFFFFF" stroke="#1C1917" />
            <rect x="16" y="34" width="52" height="10" rx="4" fill="#FDECEC" stroke="#A62626" />
            <path d="M42 34v44" stroke="#1F5E3B" strokeWidth="4" />
            <path d="M42 34c-8-9-16-4-13 3 2 4 9 2 13-3z" fill="#E6F2EC" stroke="#1F5E3B" />
            <path d="M42 34c8-9 16-4 13 3-2 4-9 2-13-3z" fill="#E6F2EC" stroke="#1F5E3B" />
            <circle cx="74" cy="54" r="10" fill="#FDECEC" stroke="#A62626" />
            <path d="M74 64v14" stroke="#1C1917" strokeWidth="2" />
            <path d="M69 50l10 8M74 44v20" stroke="#A62626" strokeWidth="1.5" />
          </svg>
        </div>
      </div>
    </div>
  );
}
