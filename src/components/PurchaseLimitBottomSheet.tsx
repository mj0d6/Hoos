import { useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  formatCurrencyAmount,
  type PurchaseLimitConfig,
  type PurchaseLimitTierId,
} from '../utils/ledger';

interface PurchaseLimitBottomSheetProps {
  isOpen: boolean;
  purchaseLimits: readonly PurchaseLimitConfig[];
  activeLimitId: PurchaseLimitTierId;
  onSelectLimit: (limitId: PurchaseLimitTierId) => void;
  onClose: () => void;
}

export function PurchaseLimitBottomSheet({
  isOpen,
  purchaseLimits,
  activeLimitId,
  onSelectLimit,
  onClose,
}: PurchaseLimitBottomSheetProps) {
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="purchase-limit-modal-title"
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:p-4"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReducedMotion ? 0.01 : 0.2 }}
            onClick={onClose}
            aria-hidden="true"
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 48 }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0 }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 48 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.01 : 0.28,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10 w-full max-w-[460px] rounded-t-[24px] sm:rounded-[24px] bg-[#1E0020] bg-gradient-to-b from-[#330638]/90 via-[#1E0020] to-[#150017] border border-[#D9AD50]/30 shadow-[0_-20px_60px_-10px_rgba(0,0,0,0.85)] flex flex-col max-h-[88dvh]"
          >
            {/* Top drag handle & title */}
            <div className="pt-3 pb-3.5 px-5 border-b border-[#D9AD50]/15 shrink-0">
              <div
                aria-hidden="true"
                className="w-10 h-1 rounded-full bg-[#D9AD50]/45 mx-auto mb-3.5"
              />
              <h2
                id="purchase-limit-modal-title"
                className="text-base sm:text-lg font-bold text-white text-center"
              >
                تغيير حد شراء البطاقة
              </h2>
            </div>

            {/* Scrollable 5 Limits List */}
            <div className="px-4 sm:px-5 py-4 overflow-y-auto space-y-2.5">
              {purchaseLimits.map((option) => {
                const isCurrent =
                  option.id === activeLimitId && option.isAllowed;
                const isAllowed = option.isAllowed;

                if (isCurrent) {
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onSelectLimit(option.id)}
                      aria-pressed="true"
                      className="w-full rounded-2xl border border-[#DFC07C] bg-[#36083B]/75 px-4 py-3.5 flex items-center justify-between gap-3 text-right shadow-[0_0_24px_rgba(223,192,124,0.18)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC07C]"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-[#E5C478]">
                        الحد اليومي المسموح الحالي
                      </span>

                      <span
                        dir="ltr"
                        className="inline-flex items-baseline gap-1.5 font-numeric tabular-nums shrink-0"
                      >
                        <span className="text-lg sm:text-xl font-bold text-white">
                          {formatCurrencyAmount(option.amount)}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-[#E5C478]">
                          ريال
                        </span>
                      </span>
                    </button>
                  );
                }

                if (isAllowed) {
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => onSelectLimit(option.id)}
                      aria-pressed="false"
                      className="w-full rounded-2xl border border-white/20 hover:border-[#DFC07C]/70 bg-[#160019]/75 hover:bg-[#2A052E]/80 px-4 py-3.5 flex items-center justify-between gap-3 text-right transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC07C]"
                    >
                      <span className="text-xs sm:text-sm font-semibold text-white/90">
                        مسموح
                      </span>

                      <span
                        dir="ltr"
                        className="inline-flex items-baseline gap-1.5 font-numeric tabular-nums shrink-0"
                      >
                        <span className="text-lg sm:text-xl font-bold text-white">
                          {formatCurrencyAmount(option.amount)}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold text-[#E5C478]">
                          ريال
                        </span>
                      </span>
                    </button>
                  );
                }

                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="w-full rounded-2xl border border-white/10 bg-[#160019]/45 px-4 py-3.5 flex items-center justify-between gap-3 text-right opacity-45 cursor-not-allowed"
                  >
                    <span className="text-xs sm:text-sm font-medium text-[#CFC9DC]">
                      غير مسموح في الوقت الحالي
                    </span>

                    <span
                      dir="ltr"
                      className="relative inline-flex items-baseline gap-1.5 font-numeric tabular-nums shrink-0 px-1"
                    >
                      <span className="text-lg sm:text-xl font-semibold text-[#CFC9DC]">
                        {formatCurrencyAmount(option.amount)}
                      </span>
                      <span className="text-xs sm:text-sm font-medium text-[#CFC9DC]">
                        ريال
                      </span>
                      {/* Diagonal strike line matching reference image */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-1/2 h-[1.75px] -rotate-[12deg] bg-[#CFC9DC]"
                      />
                    </span>
                  </button>
                );
              })}

              <p className="pt-2 text-center text-[11.5px] sm:text-xs leading-relaxed text-[#CFC9DC]/85">
                يتعلق هذا الحد بمحاكاة عمليات نقاط البيع وعمليات الشراء عبر الإنترنت داخل النظام التجريبي فقط، ولا يغيّر الحدود المصرفية الفعلية دون تكامل رسمي مع البنك المصدر.
              </p>
            </div>

            {/* Footer Divider + Close Button */}
            <div className="px-4 sm:px-5 pb-5 pt-3 border-t border-[#D9AD50]/20 shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="w-full h-12 rounded-2xl border border-[#DFC07C]/70 hover:bg-[#D9AD50]/10 text-[#E5C478] font-bold text-sm sm:text-base transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC07C]"
              >
                إغلاق
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
