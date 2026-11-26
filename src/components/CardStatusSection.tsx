import { useState } from 'react';
import { ChevronLeft, Eye, EyeOff } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  formatArabicTransactionDateTime,
  formatCurrencyAmount,
  type ComputedTransaction,
} from '../utils/ledger';

interface CardStatusSectionProps {
  totalBalance: number;
  transactionsNewestFirst: readonly ComputedTransaction[];
  onOpenPurchaseLimit: () => void;
}

function SaudiRiyalGlyph({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M14.5 3.5V16.2L19.5 14.8M9.5 5.2V18.2L4.5 19.6M4.5 13.8L19.5 9.6M4.5 10.1L19.5 5.9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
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
  transactionsNewestFirst,
  onOpenPurchaseLimit,
}: CardStatusSectionProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);
  const [showFreezeDemoNotice, setShowFreezeDemoNotice] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const visibleTransactions = showAllTransactions
    ? transactionsNewestFirst
    : transactionsNewestFirst.slice(0, 3);

  function handleToggleDetails() {
    setShowDetails((prev) => {
      if (prev) {
        setExpandedTxId(null);
      }
      return !prev;
    });
  }

  return (
    <section
      aria-label="حالة إضافة البطاقة والرصيد والتحكم"
      className="w-full rounded-2xl bg-[#1E0020]/85 bg-gradient-to-b from-white/[0.045] to-white/[0.015] backdrop-blur-md border border-[#D9AD50]/20 px-4 py-4 sm:px-5 sm:py-5 shadow-[0_20px_50px_-14px_rgba(14,0,16,0.85)] animate-wallet-enter-delay-2"
    >
      {/* 1. Apple Pay Simulation Status & Toggle */}
      <div className="flex flex-col items-center text-center gap-2">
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
          لعرض تفاصيل الحساب، اضغط على كلمة إظهار التفاصيل
        </p>

        <button
          type="button"
          onClick={handleToggleDetails}
          aria-expanded={showDetails}
          aria-controls="recent-transactions-curtain"
          className={`inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-lg text-xs sm:text-[13px] font-semibold text-[#E5C478] hover:text-[#F3D999] hover:bg-[#D9AD50]/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9AD50] cursor-pointer ${
            !showDetails && !prefersReducedMotion
              ? 'animate-details-glimmer'
              : ''
          }`}
        >
          {showDetails ? (
            <EyeOff className="w-4 h-4 text-[#D9AD50]" aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4 text-[#D9AD50]" aria-hidden="true" />
          )}
          <span>{showDetails ? 'إخفاء التفاصيل' : 'إظهار التفاصيل'}</span>
        </button>
      </div>

      <div
        aria-hidden="true"
        className="h-px w-full bg-gradient-to-r from-transparent via-[#D9AD50]/25 to-transparent my-3.5"
      />

      {/* 2. Total Demo Balance (Always visible in Status Mode) */}
      <div className="flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-1.5 mb-1">
          <h2 className="text-xs sm:text-[13px] font-medium text-[#CFC9DC]">
            الرصيد الإجمالي
          </h2>
          <span className="rounded px-1.5 py-0.5 text-[10px] font-medium text-[#E5C478]/90 bg-[#D9AD50]/10 border border-[#D9AD50]/25">
            تجريبي
          </span>
        </div>

        <div
          dir="ltr"
          data-testid="total-balance-amount"
          className="inline-flex items-baseline justify-center gap-2 font-numeric tabular-nums"
        >
          <span className="text-sm sm:text-base font-semibold text-[#D9AD50] tracking-wider">
            SAR
          </span>
          <span className="text-[1.75rem] sm:text-[2rem] font-bold text-white tracking-tight leading-tight">
            {formatCurrencyAmount(totalBalance)}
          </span>
        </div>
      </div>

      {/* 3. Recent Demo Transactions (Expanded by إظهار التفاصيل) */}
      <AnimatePresence initial={false}>
        {showDetails && (
          <motion.div
            id="recent-transactions-curtain"
            key="recent-transactions-curtain"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, height: 0, clipPath: 'inset(0 0 100% 0)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, height: 'auto', clipPath: 'inset(0 0 0% 0)' }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, height: 0, clipPath: 'inset(0 0 100% 0)' }
            }
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.32,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="overflow-hidden"
          >
            <div className="mt-4">
              <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs sm:text-[13.5px] font-bold text-white">
                    آخر العمليات
                  </h3>
                  <span className="rounded px-1.5 py-0.5 text-[10px] font-medium text-[#CFC9DC]/85 bg-white/[0.05] border border-white/10">
                    عمليات تجريبية
                  </span>
                </div>

                {transactionsNewestFirst.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowAllTransactions((prev) => !prev)}
                    className="text-xs sm:text-[13px] font-semibold text-[#E5C478] hover:text-[#F3D999] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9AD50] rounded px-1"
                  >
                    {showAllTransactions ? 'عرض أقل' : 'عرض الكل'}
                  </button>
                )}
              </div>

              {visibleTransactions.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#160019]/75 px-4 py-5 text-center text-xs text-[#CFC9DC]">
                  لا توجد عمليات تجريبية مسجلة حالياً.
                </div>
              ) : (
                <div
                  data-testid="transactions-list"
                  className="rounded-xl border border-white/10 bg-[#160019]/75 divide-y divide-white/10 overflow-hidden"
                >
                  {visibleTransactions.map((tx) => {
                    const isExpanded = expandedTxId === tx.id;
                    const isDeposit = tx.type === 'deposit';

                    return (
                      <div key={tx.id} className="transition-colors">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedTxId((prev) =>
                              prev === tx.id ? null : tx.id
                            )
                          }
                          aria-expanded={isExpanded}
                          className="w-full px-3.5 py-3 flex items-center justify-between gap-3 text-right hover:bg-white/[0.03] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D9AD50]"
                        >
                          {/* Right side: Store name + Arabic date/time & type badge */}
                          <div className="min-w-0 flex-1">
                            <div
                              dir="auto"
                              className="text-[12.5px] sm:text-[13.5px] font-bold text-white leading-snug break-words text-right"
                            >
                              {tx.merchant}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] sm:text-xs text-[#CFC9DC]/75">
                              <span>
                                {formatArabicTransactionDateTime(tx.date, tx.time)}
                              </span>
                              <span
                                className={`shrink-0 rounded px-1.5 py-0.5 text-[9.5px] font-semibold border leading-none ${
                                  isDeposit
                                    ? 'text-emerald-300 bg-emerald-500/10 border-emerald-400/30'
                                    : 'text-[#E5C478] bg-[#D9AD50]/10 border-[#D9AD50]/25'
                                }`}
                              >
                                {isDeposit ? 'إضافة' : 'شراء'}
                              </span>
                            </div>
                          </div>

                          {/* Left side: Amount + Running balance + Chevron */}
                          <div className="flex items-center gap-2 shrink-0">
                            <div
                              dir="ltr"
                              className="flex flex-col items-start font-numeric tabular-nums"
                            >
                              <div
                                className={`inline-flex items-center gap-1 text-[13px] sm:text-sm font-bold ${
                                  isDeposit ? 'text-emerald-300' : 'text-white'
                                }`}
                              >
                                <SaudiRiyalGlyph className="w-3.5 h-3.5 text-[#D9AD50]" />
                                <span>
                                  {isDeposit ? '+' : ''}
                                  {formatCurrencyAmount(tx.amount)}
                                </span>
                              </div>
                              <div className="mt-0.5 inline-flex items-center gap-1 text-[11.5px] sm:text-xs font-semibold text-[#22C55E]">
                                <SaudiRiyalGlyph className="w-3 h-3 text-[#22C55E]" />
                                <span>{formatCurrencyAmount(tx.balanceAfter)}</span>
                              </div>
                            </div>

                            <ChevronLeft
                              className={`w-4 h-4 text-[#CFC9DC]/70 transition-transform duration-150 ${
                                isExpanded ? '-rotate-90 text-[#E5C478]' : ''
                              }`}
                              aria-hidden="true"
                            />
                          </div>
                        </button>

                        {isExpanded && (
                          <div className="px-3.5 pb-3 pt-1 bg-[#1E0020]/70 border-t border-white/5 text-[11px] sm:text-xs text-[#CFC9DC] flex flex-col gap-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[#CFC9DC]/75">نوع العملية:</span>
                              <span className="font-semibold text-white">
                                {isDeposit
                                  ? 'عملية إضافة تجريبية'
                                  : 'عملية شراء تجريبية'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[#CFC9DC]/75">
                                الرصيد التجريبي بعد العملية:
                              </span>
                              <span dir="ltr" className="font-numeric font-semibold text-[#22C55E]">
                                {formatCurrencyAmount(tx.balanceAfter)} SAR
                              </span>
                            </div>
                            <p className="mt-1 text-[10.5px] text-[#E5C478]/85">
                              ملاحظة: عملية تجريبية مدخلة يدويًا وليست معاملة مصرفية حقيقية.
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
