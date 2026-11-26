import { useId } from 'react';

interface AlinmaGoldBrandHeaderProps {
  className?: string;
}

export function AlinmaGoldBrandHeader({
  className = 'w-full max-w-[350px] sm:max-w-[375px] mb-5',
}: AlinmaGoldBrandHeaderProps) {
  const gradientId = useId();

  return (
    <div
      aria-label="مصرف الإنماء — الإنماء الذهبية"
      className={`flex items-center gap-2.5 select-none ${className}`}
    >
      {/* Right-aligned lockup in RTL */}
      <div className="flex flex-col items-center shrink-0">
        <div className="flex items-center gap-2">
          {/* Square Alinma gold emblem */}
          <svg
            viewBox="0 0 64 64"
            className="w-[44px] h-[44px] sm:w-[48px] sm:h-[48px] shrink-0 drop-shadow-[0_4px_12px_rgba(217,173,80,0.22)]"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={gradientId}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#F8E294" />
                <stop offset="48%" stopColor="#E1B24C" />
                <stop offset="100%" stopColor="#BD8524" />
              </linearGradient>
            </defs>
            <rect
              x="1"
              y="1"
              width="62"
              height="62"
              rx="3"
              fill={`url(#${gradientId})`}
            />
            {/* Slanted inner Alinma doorway */}
            <path d="M22 14L42 10V50L22 54V14Z" fill="#1E0020" />
          </svg>

          {/* Vertical gold divider */}
          <span
            aria-hidden="true"
            className="w-[1.5px] h-[42px] sm:h-[46px] bg-gradient-to-b from-[#F5DA82] via-[#DCAC46] to-[#B78122]"
          />

          {/* Stacked alinma / مصرف الإنماء text */}
          <div className="flex flex-col items-start justify-center leading-none">
            <span
              dir="ltr"
              className="font-numeric text-[22px] sm:text-[24px] font-bold tracking-[-0.02em] text-[#F1CF6F] leading-[0.95]"
            >
              alinma
            </span>
            <span className="mt-1 text-[14px] sm:text-[15px] font-bold text-[#ECC86B] leading-tight whitespace-nowrap">
              مصرف الإنماء
            </span>
          </div>
        </div>

        {/* Thin gold underline below lockup */}
        <span
          aria-hidden="true"
          className="mt-2 h-px w-full bg-gradient-to-l from-[#DFBA5C]/80 via-[#DFBA5C]/65 to-[#DFBA5C]/25"
        />

        <span className="mt-1 text-[13.5px] sm:text-[14.5px] font-semibold text-[#ECC86B] tracking-wide">
          الإنماء الذهبية
        </span>
      </div>

      {/* Left-extending glowing horizontal gold accent line */}
      <span
        aria-hidden="true"
        className="h-[1.5px] flex-1 mb-[24px] bg-gradient-to-l from-[#F2D379]/90 via-[#D9AD50]/45 to-transparent shadow-[0_0_8px_rgba(242,211,121,0.45)]"
      />
    </div>
  );
}
