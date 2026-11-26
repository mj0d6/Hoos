import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, Copy } from 'lucide-react';
import {
  VIRTUAL_CARD_FIELDS,
  type CardDetailField,
  type CardFieldId,
} from '../data/virtualCard';
import {
  copyTextWithFallback,
  formatCopiedBannerText,
} from '../utils/clipboard';

export function CardDetailsSection() {
  const [copiedFieldId, setCopiedFieldId] = useState<CardFieldId | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copyError, setCopyError] = useState<string | null>(null);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  async function handleCopyField(field: CardDetailField) {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    const result = await copyTextWithFallback(field.copyValue);

    if (result.ok) {
      setCopyError(null);
      setCopiedFieldId(field.id);
      setToastMessage(formatCopiedBannerText(field.label));

      resetTimerRef.current = window.setTimeout(() => {
        setCopiedFieldId(null);
        setToastMessage(null);
      }, 2400);
      return;
    }

    setCopiedFieldId(null);
    setToastMessage(null);
    setCopyError(
      'تعذر النسخ التلقائي إلى الحافظة في هذا المتصفح. يمكنك تحديد القيمة ونسخها يدوياً.'
    );

    resetTimerRef.current = window.setTimeout(() => {
      setCopyError(null);
    }, 4500);
  }

  return (
    <section
      aria-labelledby="card-details-heading"
      className="w-full animate-wallet-enter-delay-1"
    >
      <div className="flex items-center justify-between gap-3 mb-2.5 px-1">
        <h1
          id="card-details-heading"
          className="text-base sm:text-lg font-semibold text-white tracking-tight"
        >
          تفاصيل البطاقة
        </h1>

        <div
          aria-live="polite"
          role="status"
          className="min-h-[20px] flex items-center"
        >
          {toastMessage && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5C478] transition-opacity duration-150">
              <Check className="w-3.5 h-3.5 text-[#D9AD50]" aria-hidden="true" />
              <span>{toastMessage}</span>
            </span>
          )}
        </div>
      </div>

      {copyError && (
        <div
          role="alert"
          className="mb-2.5 rounded-xl bg-[#1E0020]/90 border border-[#D9AD50]/40 px-3.5 py-2.5 flex items-start gap-2 text-xs leading-relaxed text-[#F5EFE0]"
        >
          <AlertCircle
            className="w-4 h-4 text-[#D9AD50] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>{copyError}</span>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {VIRTUAL_CARD_FIELDS.map((field) => {
          const isCopied = copiedFieldId === field.id;
          const spanClass = field.isFullWidth ? 'col-span-2' : 'col-span-1';
          const valueTypographyClass =
            field.id === 'cardNumber'
              ? 'font-card-digits text-[0.9rem] sm:text-[1rem] tracking-[0.03em]'
              : 'font-numeric text-sm sm:text-base tracking-wide';

          return (
            <div
              key={field.id}
              data-testid={`card-field-${field.id}`}
              className={`${spanClass} rounded-xl bg-[#1E0020]/85 bg-gradient-to-b from-white/[0.045] to-white/[0.015] backdrop-blur-md border transition-colors duration-150 px-3 py-2 flex items-center justify-between gap-2 ${
                isCopied
                  ? 'border-[#D9AD50]/60 from-white/[0.07] to-white/[0.025]'
                  : 'border-white/10 hover:border-[#D9AD50]/30'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-[#CFC9DC] mb-0.5">
                  {field.label}
                </div>
                <div
                  dir="ltr"
                  className={`${valueTypographyClass} font-semibold text-[#E5C478] text-right select-all whitespace-nowrap overflow-hidden text-ellipsis`}
                >
                  {field.displayValue}
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleCopyField(field)}
                aria-label={field.copyButtonAriaLabel}
                data-copied={isCopied ? 'true' : 'false'}
                className={`h-9 w-9 shrink-0 rounded-lg flex items-center justify-center border transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9AD50] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E0020] cursor-pointer ${
                  isCopied
                    ? 'bg-[#D9AD50]/20 border-[#D9AD50]/65 text-[#E5C478]'
                    : 'bg-white/[0.04] border-white/10 hover:bg-[#D9AD50]/15 hover:border-[#D9AD50]/45 text-[#D9AD50]'
                }`}
              >
                {isCopied ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Copy className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
