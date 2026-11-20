import { useState } from 'react';
import { Wallet } from 'lucide-react';
import {
  APPLE_PAY_BADGE_ALT,
  APPLE_PAY_BADGE_SRC,
  APPLE_PAY_COPY,
} from '../data/virtualCard';

export function ApplePaySection() {
  const [badgeFailed, setBadgeFailed] = useState(false);

  return (
    <section
      aria-labelledby="apple-pay-heading"
      className="w-full rounded-2xl bg-[#301044]/38 backdrop-blur-md border border-white/10 px-4 py-4 sm:px-5 sm:py-5 animate-wallet-enter-delay-2"
    >
      <div className="flex flex-col items-center text-center gap-3">
        {!badgeFailed ? (
          <img
            src={APPLE_PAY_BADGE_SRC}
            alt={APPLE_PAY_BADGE_ALT}
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="async"
            onError={() => setBadgeFailed(true)}
            className="block w-full max-w-[280px] sm:max-w-[300px] h-auto object-contain select-none drop-shadow-[0_12px_24px_rgba(6,2,14,0.82)]"
          />
        ) : (
          <div className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-black border border-[#D9AD50] text-white text-sm font-medium">
            <Wallet className="w-5 h-5 text-[#D9AD50]" aria-hidden="true" />
            <span>{APPLE_PAY_BADGE_ALT}</span>
          </div>
        )}

        <div className="flex flex-col items-center gap-1.5">
          <h2
            id="apple-pay-heading"
            className="text-sm sm:text-[15px] font-semibold text-white leading-snug"
          >
            {APPLE_PAY_COPY.title}
          </h2>

          <p className="text-xs sm:text-[13px] leading-relaxed text-[#CFC9DC] max-w-[44ch]">
            {APPLE_PAY_COPY.description}
          </p>
        </div>
      </div>
    </section>
  );
}
