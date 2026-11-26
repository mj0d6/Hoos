import { useState } from 'react';
import { APPLE_WALLET_SECTION_COPY } from '../data/virtualCard';

function AppleWalletGlyph() {
  return (
    <svg
      viewBox="0 0 38 30"
      fill="none"
      className="w-[36px] h-[28px] shrink-0"
      aria-hidden="true"
    >
      {/* Wallet outer case */}
      <rect x="0.5" y="0.5" width="37" height="29" rx="5.5" fill="#E6E4DE" />

      {/* Stacked card layers */}
      <path
        d="M3 6.2C3 4.43 4.43 3 6.2 3H31.8C33.57 3 35 4.43 35 6.2V9.5H3V6.2Z"
        fill="#49AEEB"
      />
      <rect x="3" y="6.8" width="32" height="5.5" rx="2.2" fill="#F5BC38" />
      <rect x="3" y="10.2" width="32" height="5.5" rx="2.2" fill="#47C95E" />
      <rect x="3" y="13.6" width="32" height="6.2" rx="2.2" fill="#EA543B" />

      {/* Front wallet pocket with centered notch */}
      <path
        d="M1 15.2H13.5C14.5 18.2 16.5 19.6 19 19.6C21.5 19.6 23.5 18.2 24.5 15.2H37V24.5C37 26.98 34.98 29 32.5 29H5.5C3.02 29 1 26.98 1 24.5V15.2Z"
        fill="#DFDDD7"
      />
      <path
        d="M1 15.2H13.5C14.5 18.2 16.5 19.6 19 19.6C21.5 19.6 23.5 18.2 24.5 15.2H37"
        stroke="#CAC7BF"
        strokeWidth="0.6"
      />
    </svg>
  );
}

export function AppleWalletSection() {
  const [showWalletHint, setShowWalletHint] = useState(false);

  return (
    <section
      aria-label={APPLE_WALLET_SECTION_COPY.heading}
      className="w-full rounded-2xl bg-[#1E0020]/85 bg-gradient-to-b from-white/[0.045] to-white/[0.015] backdrop-blur-md border border-[#D9AD50]/20 px-5 py-6 sm:px-6 sm:py-7 shadow-[0_20px_50px_-14px_rgba(14,0,16,0.85)] animate-wallet-enter-delay-2"
    >
      <div className="flex flex-col items-center text-center">
        <button
          type="button"
          onClick={() => setShowWalletHint((prev) => !prev)}
          aria-expanded={showWalletHint}
          aria-label={APPLE_WALLET_SECTION_COPY.buttonAriaLabel}
          dir="ltr"
          className="inline-flex items-center justify-center gap-3 min-w-[262px] sm:min-w-[290px] px-6 py-2.5 rounded-[14px] bg-[#0D0D0F] hover:bg-[#161619] border-[1.5px] border-[#DFC07C] shadow-[0_10px_26px_-8px_rgba(0,0,0,0.85)] transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9AD50] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E0020] cursor-pointer"
        >
          <AppleWalletGlyph />
          <span className="font-numeric text-[17px] sm:text-[18px] font-medium tracking-[-0.01em] text-white">
            {APPLE_WALLET_SECTION_COPY.buttonText}
          </span>
        </button>

        <h2 className="mt-6 text-[15px] sm:text-[17px] font-bold text-white leading-snug">
          {APPLE_WALLET_SECTION_COPY.heading}
        </h2>

        <p className="mt-3 text-xs sm:text-[13.5px] leading-[1.85] text-[#CFC9DC] max-w-[44ch]">
          {APPLE_WALLET_SECTION_COPY.descriptionPrefix}
          <span dir="ltr" className="inline-block font-medium text-[#E4DFEF]">
            {APPLE_WALLET_SECTION_COPY.applePayName}
          </span>
          {APPLE_WALLET_SECTION_COPY.descriptionMiddle}
          <span dir="ltr" className="inline-block font-medium text-[#E4DFEF]">
            {APPLE_WALLET_SECTION_COPY.appleWalletName}
          </span>
          {APPLE_WALLET_SECTION_COPY.descriptionSuffix}
        </p>

        {showWalletHint && (
          <p
            role="status"
            aria-live="polite"
            className="mt-4 rounded-xl bg-[#1E0020]/90 border border-[#D9AD50]/25 px-3.5 py-2.5 text-center text-[11.5px] sm:text-xs leading-relaxed text-[#E5C478]"
          >
            {APPLE_WALLET_SECTION_COPY.clickedHint}
          </p>
        )}
      </div>
    </section>
  );
}
