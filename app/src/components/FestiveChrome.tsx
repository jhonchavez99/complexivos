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

export function SnowLayer() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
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

export function FestiveDoodles() {
  return (
    <div
      className="pointer-events-none select-none hidden xl:block z-10 no-print"
      aria-hidden="true"
    >
      {/* Top-Left Gift Box */}
      <div className="fixed top-24 left-6 flex flex-col items-center">
        <div className="pointer-events-auto doodle-item p-2">
          <svg
            className="w-16 h-16"
            viewBox="0 0 96 96"
            fill="none"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="20" y="40" width="56" height="40" rx="6" fill="#FFFFFF" stroke="#1C1917" />
            <rect x="16" y="30" width="64" height="12" rx="4" fill="#FDECEC" stroke="#A62626" />
            <path d="M48 30v50" stroke="#A62626" strokeWidth="4" />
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
      </div>

      {/* Top-Right Candy Cane */}
      <div className="fixed top-24 right-6 flex flex-col items-center">
        <div className="pointer-events-auto doodle-item-alt p-2">
          <svg
            className="w-16 h-16"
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
          </svg>
        </div>
      </div>

      {/* Bottom-Left Peppermint */}
      <div className="fixed bottom-10 left-6 flex flex-col items-center">
        <div className="pointer-events-auto doodle-item p-1">
          <svg
            className="w-16 h-10"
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
      </div>

      {/* Bottom-Right Ribbon Bow */}
      <div className="fixed bottom-10 right-6 flex flex-col items-center">
        <div className="pointer-events-auto doodle-item-alt p-1">
          <svg
            className="w-16 h-10"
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
      </div>
    </div>
  );
}
