import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import {
  formatCurrencyAmount,
  type ComputedTransaction,
} from '../utils/ledger';

interface CardStatusSectionProps {
  totalBalance: number;
  transactionsNewestFirst: readonly ComputedTransaction[];
  onOpenPurchaseLimit: () => void;
  variant?: 'status' | 'wallet_add';
}

function CardStopIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className="w-7 h-7 text-[#E5C478]"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="6"
        width="19"
        height="14"
        rx="2.6"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M3.5 10.5H21.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M6.5 15.5H10.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle
        cx="20.5"
        cy="19.5"
        r="5"
        fill="#1E0020"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M17.4 22.6L23.6 16.4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CardEditIcon() {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      className="w-7 h-7 text-[#E5C478]"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="6"
        width="19"
        height="14"
        rx="2.6"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M3.5 10.5H21.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M6.5 15.5H10.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle
        cx="20.5"
        cy="19.5"
        r="5"
        fill="#1E0020"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M18.3 21.7L18.8 19.6L21.9 16.5C22.2 16.2 22.7 16.2 23 16.5L23.5 17C23.8 17.3 23.8 17.8 23.5 18.1L20.4 21.2L18.3 21.7Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CardStatusSection({
  totalBalance,
  onOpenPurchaseLimit,
  variant = 'status',
}: CardStatusSectionProps) {
  const isWalletAddVariant = variant === 'wallet_add';
  const [showDetails, setShowDetails] = useState(false);
  const [showFreezeDemoNotice, setShowFreezeDemoNotice] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  function handleToggleDetails() {
    setShowDetails((prev) => !prev);
  }

  return (
    <section
      aria-label="حالة إضافة البطاقة والرصيد والتحكم"
      className="w-full rounded-2xl bg-[#1E0020]/85 bg-gradient-to-b from-white/[0.045] to-white/[0.015] backdrop-blur-md border border-[#D9AD50]/20 px-4 py-4 sm:px-5 sm:py-5 shadow-[0_20px_50px_-14px_rgba(14,0,16,0.85)] animate-wallet-enter-delay-2"
    >
      {/* 1. Apple Pay Simulation Status & Toggle */}
      <div className="flex flex-col items-center text-center gap-2">
        {!isWalletAddVariant && (
          <p className="text-xs sm:text-[13px] leading-relaxed text-[#CFC9DC] max-w-[44ch]">
            تم تفعيل حالة إضافة بطاقتك المنتهية بـ{' '}
            <span
              dir="ltr"
              className="inline-block font-numeric font-semibold text-white"
            >
              *1246
            </span>{' '}
            إلى محفظة{' '}
            <span dir="ltr" className="inline-block font-medium text-white">
              Apple Pay
            </span>{' '}
            <span className="text-[#E5C478]/90 font-medium">(محاكاة تجريبية)</span>.
            لعرض الرصيد الحالي، اضغط على كلمة إظهار التفاصيل
          </p>
        )}

        <button
          type="button"
          onClick={handleToggleDetails}
          aria-expanded={showDetails}
          aria-controls="total-balance-amount"
          className={`relative overflow-hidden inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9AD50] cursor-pointer ${
            showDetails
              ? 'text-[#E5C478] hover:text-[#F3D999] border border-transparent hover:bg-[#D9AD50]/10'
              : `text-[#F7E5AA] hover:text-white border border-[#D9AD50]/45 bg-gradient-to-r from-[#D9AD50]/15 via-[#F3D999]/22 to-[#D9AD50]/15 ${
                  !prefersReducedMotion ? 'animate-details-glimmer' : ''
                }`
          }`}
        >
          {!showDetails && !prefersReducedMotion && (
            <span
              aria-hidden="true"
              dir="ltr"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
            >
              <span className="animate-details-sweep absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-[#FFF7DA]/65 to-transparent" />
            </span>
          )}

          <span className="relative z-10 inline-flex items-center justify-center gap-1.5">
            {showDetails ? (
              <EyeOff className="w-4 h-4 text-[#D9AD50]" aria-hidden="true" />
            ) : (
              <Eye
                className={`w-4 h-4 text-[#F3D999] ${
                  !prefersReducedMotion ? 'animate-details-icon-twinkle' : ''
                }`}
                aria-hidden="true"
              />
            )}
            <span className={!showDetails ? 'drop-shadow-[0_0_8px_rgba(247,229,170,0.4)]' : ''}>
              {showDetails ? 'إخفاء التفاصيل' : 'إظهار التفاصيل'}
            </span>
          </span>
        </button>
      </div>

      {!isWalletAddVariant && (
        <div
          aria-hidden="true"
          className="h-px w-full bg-gradient-to-r from-transparent via-[#D9AD50]/25 to-transparent my-3.5"
        />
      )}

      {/* 2. Total Demo Balance (Masked as ***** until إظهار التفاصيل is clicked) */}
      <div
        className={`flex flex-col items-center text-center ${
          isWalletAddVariant ? 'mt-4' : ''
        }`}
      >
        <div className="inline-flex items-center gap-1.5 mb-1">
          <h2
            className={
              isWalletAddVariant
                ? 'text-sm sm:text-[15px] font-medium text-[#CFC9DC]'
                : 'text-xs sm:text-[13px] font-medium text-[#CFC9DC]'
            }
          >
            الرصيد الإجمالي
          </h2>
          {!isWalletAddVariant && (
            <span className="rounded px-1.5 py-0.5 text-[10px] font-medium text-[#E5C478]/90 bg-[#D9AD50]/10 border border-[#D9AD50]/25">
              تجريبي
            </span>
          )}
        </div>

        <div
          id="total-balance-amount"
          dir="ltr"
          data-testid="total-balance-amount"
          aria-live="polite"
          className="inline-flex items-baseline justify-center gap-2 font-numeric tabular-nums"
        >
          <span className="text-sm sm:text-base font-semibold text-[#D9AD50] tracking-wider">
            SAR
          </span>
          <span className="text-[1.75rem] sm:text-[2rem] font-bold text-white tracking-tight leading-tight">
            {showDetails ? formatCurrencyAmount(totalBalance) : '*****'}
          </span>
        </div>

        {isWalletAddVariant && (
          <p className="mt-1.5 text-xs sm:text-[13.5px] font-medium text-[#CFC9DC]">
            الحساب الجاري <span className="font-numeric">1000</span>{' '}
            <span aria-hidden="true">•••</span>
          </p>
        )}
      </div>

      {/* 4. Bottom Action Buttons */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => setShowFreezeDemoNotice((prev) => !prev)}
          aria-pressed={showFreezeDemoNotice}
          className="min-h-[76px] rounded-xl bg-[#160019]/75 hover:bg-[#2A042E]/75 border border-[#D9AD50]/25 hover:border-[#D9AD50]/55 px-3 py-3 flex flex-col items-center justify-center gap-2 text-center transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9AD50] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E0020] cursor-pointer"
        >
          <CardStopIcon />
          <span className="text-xs sm:text-[13px] font-semibold text-white leading-snug">
            إيقاف أو تجميد
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenPurchaseLimit}
          className="min-h-[76px] rounded-xl bg-[#160019]/75 hover:bg-[#2A042E]/75 border border-[#D9AD50]/25 hover:border-[#D9AD50]/55 px-3 py-3 flex flex-col items-center justify-center gap-2 text-center transition-all duration-150 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9AD50] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E0020] cursor-pointer"
        >
          <CardEditIcon />
          <span className="text-xs sm:text-[13px] font-semibold text-white leading-snug">
            حد الشراء
          </span>
        </button>
      </div>

      {showFreezeDemoNotice && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 rounded-xl bg-[#160019]/85 border border-[#D9AD50]/25 px-3 py-2 text-center text-[11px] sm:text-xs leading-relaxed text-[#CFC9DC]"
        >
          هذه محاكاة تجريبية فقط — لا يتم إيقاف أو تجميد البطاقة المصرفية الفعلية دون تكامل رسمي مع البنك المصدر.
        </p>
      )}
    </section>
  );
}
