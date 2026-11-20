import { useState, type FormEvent } from 'react';
import { AlertCircle, Eye, EyeOff, Lock, Unlock } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  ALINMA_GOLD_HEADER_LOGO_SRC,
  VIRTUAL_CARD_DEMO_NOTICE,
} from '../data/virtualCard';

interface PasswordGateProps {
  onUnlock: () => void;
}

const EXPECTED_PASSCODE_LENGTH = 6;
const EXPECTED_FNV_HASH = '189276ac';
const EXPECTED_DJB2_HASH = '7019bd2a';

function verifyPasscode(rawValue: string): boolean {
  const candidate = rawValue.trim();
  if (candidate.length !== EXPECTED_PASSCODE_LENGTH) {
    return false;
  }

  let fnv = 2166136261;
  let djb2 = 5381;

  for (let i = 0; i < candidate.length; i += 1) {
    const code = candidate.charCodeAt(i);
    fnv ^= code;
    fnv = Math.imul(fnv, 16777619);
    djb2 = Math.imul(djb2, 33) ^ code;
  }

  return (
    (fnv >>> 0).toString(16) === EXPECTED_FNV_HASH &&
    (djb2 >>> 0).toString(16) === EXPECTED_DJB2_HASH
  );
}

export function PasswordGate({ onUnlock }: PasswordGateProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);
  const [logoFailed, setLogoFailed] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (verifyPasscode(password)) {
      setErrorMessage(null);
      onUnlock();
      return;
    }

    setErrorMessage(
      password.trim().length === 0
        ? 'يرجى إدخال كلمة المرور أولاً.'
        : 'كلمة المرور غير صحيحة، يرجى المحاولة مرة أخرى.'
    );
    setShakeCount((prev) => prev + 1);
  }

  return (
    <section
      aria-label="بوابة كلمة المرور"
      className="w-full flex flex-col items-center animate-wallet-enter"
    >
      <div className="w-full flex items-center justify-between gap-3 mb-5 px-1">
        {!logoFailed ? (
          <img
            src={ALINMA_GOLD_HEADER_LOGO_SRC}
            alt={VIRTUAL_CARD_DEMO_NOTICE}
            referrerPolicy="no-referrer"
            loading="eager"
            decoding="async"
            onError={() => setLogoFailed(true)}
            className="w-[260px] sm:w-[310px] max-w-[82%] h-auto object-contain shrink-0 select-none brightness-[1.22] drop-shadow-[0_4px_12px_rgba(6,2,14,0.6)]"
          />
        ) : (
          <span className="text-xs font-medium text-[#CFC9DC] tracking-wide shrink-0">
            {VIRTUAL_CARD_DEMO_NOTICE}
          </span>
        )}
        <span
          aria-hidden="true"
          className="h-px flex-1 bg-gradient-to-l from-[#D9AD50]/45 via-[#D9AD50]/15 to-transparent"
        />
      </div>

      <motion.div
        key={shakeCount}
        animate={
          !prefersReducedMotion && shakeCount > 0
            ? { x: [0, -7, 7, -5, 5, 0] }
            : { x: 0 }
        }
        transition={{ duration: 0.34, ease: 'easeOut' }}
        className="w-full rounded-2xl bg-[#301044]/45 backdrop-blur-md border border-[#D9AD50]/25 p-5 sm:p-6 shadow-[0_24px_56px_-14px_rgba(6,2,14,0.88)]"
      >
        <div className="flex flex-col items-center text-center mb-5">
          <div className="w-12 h-12 rounded-xl bg-[#D9AD50]/12 border border-[#D9AD50]/35 flex items-center justify-center mb-3.5 shadow-[0_8px_20px_rgba(217,173,80,0.12)]">
            <Lock className="w-5 h-5 text-[#E5C478]" aria-hidden="true" />
          </div>

          <p className="text-xs sm:text-sm font-medium text-[#CFC9DC] leading-relaxed">
            يرجى إدخال كلمة المرور لعرض تفاصيل البطاقة
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="wallet-passcode-input"
              className="text-xs font-medium text-[#CFC9DC] px-0.5"
            >
              كلمة المرور
            </label>

            <div className="relative flex items-center">
              <input
                id="wallet-passcode-input"
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (errorMessage) {
                    setErrorMessage(null);
                  }
                }}
                placeholder="••••••"
                autoFocus
                autoComplete="current-password"
                spellCheck={false}
                aria-invalid={errorMessage ? 'true' : 'false'}
                aria-describedby={errorMessage ? 'password-gate-error' : undefined}
                className={`w-full h-12 rounded-xl bg-[#160B2B]/80 border pl-11 pr-3.5 text-left font-card-digits text-base tracking-[0.08em] text-[#E5C478] placeholder:text-[#CFC9DC]/35 transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#D9AD50]/60 ${
                  errorMessage
                    ? 'border-red-400/70 focus:border-red-400'
                    : 'border-white/15 focus:border-[#D9AD50]/75'
                }`}
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'
                }
                className="absolute left-1.5 h-9 w-9 rounded-lg flex items-center justify-center text-[#CFC9DC] hover:text-[#E5C478] hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9AD50] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Eye className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorMessage && (
            <div
              id="password-gate-error"
              role="alert"
              className="rounded-xl bg-red-500/10 border border-red-400/35 px-3 py-2 flex items-center gap-2 text-xs text-red-200"
            >
              <AlertCircle
                className="w-4 h-4 text-red-300 shrink-0"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </div>
          )}

          <button
            type="submit"
            className="mt-1 w-full h-12 rounded-xl bg-gradient-to-l from-[#D9AD50] via-[#E5C478] to-[#C89B3C] text-[#160B2B] font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_10px_28px_-6px_rgba(217,173,80,0.45)] hover:brightness-105 active:scale-[0.99] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5C478] focus-visible:ring-offset-2 focus-visible:ring-offset-[#160B2B] cursor-pointer"
          >
            <Unlock className="w-4 h-4" aria-hidden="true" />
            <span>فتح الصفحة</span>
          </button>
        </form>
      </motion.div>
    </section>
  );
}
