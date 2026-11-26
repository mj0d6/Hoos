import { useState, type FormEvent } from 'react';
import { AlertCircle, Eye, EyeOff, Lock } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { verifyPasscode } from '../utils/passcode';

interface PasswordGateProps {
  onUnlock: () => void;
}

function LoginBackdropWaves() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#1E0020]"
    >
      <svg
        viewBox="0 0 430 932"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        fill="none"
      >
        <defs>
          <radialGradient id="loginGlowTopLeft" cx="18%" cy="6%" r="55%">
            <stop offset="0%" stopColor="#6D0A78" stopOpacity="0.68" />
            <stop offset="55%" stopColor="#38023E" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#1E0020" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="loginWave1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#580662" stopOpacity="0.48" />
            <stop offset="50%" stopColor="#320238" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1E0020" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="loginWave2" x1="15%" y1="65%" x2="95%" y2="100%">
            <stop offset="0%" stopColor="#1E0020" stopOpacity="0" />
            <stop offset="50%" stopColor="#4C0454" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#26012A" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="loginWave3" x1="0%" y1="80%" x2="100%" y2="95%">
            <stop offset="0%" stopColor="#4F0558" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#310237" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#1E0020" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="430" height="932" fill="#1E0020" />
        <rect width="430" height="932" fill="url(#loginGlowTopLeft)" />

        {/* Upper sweeping silk ribbon */}
        <path
          d="M-50 -10C55 110 215 152 465 36V195C210 295 45 225 -50 92Z"
          fill="url(#loginWave1)"
          opacity="0.92"
        />
        <path
          d="M-60 95C82 210 268 230 475 108V260C265 370 88 315 -60 194Z"
          fill="url(#loginWave1)"
          opacity="0.72"
        />

        {/* Lower sweeping silk waves */}
        <path
          d="M-40 755C110 812 295 782 480 638V950H-40Z"
          fill="url(#loginWave2)"
        />
        <path
          d="M-40 828C130 875 315 840 480 726V950H-40Z"
          fill="url(#loginWave3)"
        />
      </svg>
    </div>
  );
}

function AlinmaGoldBrandHeader() {
  return (
    <div
      aria-label="مصرف الإنماء — الإنماء الذهبية"
      className="w-full max-w-[350px] sm:max-w-[375px] flex items-center gap-2.5 mb-5 select-none"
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
                id="alinmaSquareGold"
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
              fill="url(#alinmaSquareGold)"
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

export function PasswordGate({ onUnlock }: PasswordGateProps) {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);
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
    <>
      <LoginBackdropWaves />

      <section
        aria-label="بوابة كلمة المرور"
        className="relative z-10 w-full flex flex-col items-center animate-wallet-enter"
      >
        <AlinmaGoldBrandHeader />

        <motion.div
          key={shakeCount}
          animate={
            !prefersReducedMotion && shakeCount > 0
              ? { x: [0, -7, 7, -5, 5, 0] }
              : { x: 0 }
          }
          transition={{ duration: 0.34, ease: 'easeOut' }}
          className="w-full max-w-[350px] sm:max-w-[375px] rounded-[18px] bg-gradient-to-b from-[#3A0742]/68 via-[#26022C]/82 to-[#1E0020]/90 backdrop-blur-md border border-[#DFC07C]/55 px-4 py-5 sm:px-5 sm:py-6 shadow-[0_24px_56px_-14px_rgba(12,0,14,0.92)]"
        >
          <div className="flex flex-col items-center text-center mb-4">
            <div className="w-[44px] h-[44px] rounded-[12px] bg-[#3C0844]/75 border border-[#DFC07C]/45 flex items-center justify-center mb-3.5 shadow-[0_0_20px_rgba(223,192,124,0.2)]">
              <Lock
                className="w-5 h-5 text-[#F0CF77]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </div>

            <p className="text-[12.5px] sm:text-[13px] font-medium text-white/95 leading-relaxed">
              يرجى إدخال كلمة المرور لعرض تفاصيل البطاقة
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="wallet-passcode-input"
                className="text-[12px] font-medium text-[#D6CEDF] px-0.5 text-right"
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
                  placeholder="••••••••••"
                  autoFocus
                  autoComplete="current-password"
                  spellCheck={false}
                  aria-invalid={errorMessage ? 'true' : 'false'}
                  aria-describedby={errorMessage ? 'password-gate-error' : undefined}
                  className={`w-full h-[42px] rounded-[11px] bg-[#160019]/85 border pl-10 pr-3.5 text-left font-card-digits text-[#F0CF77] placeholder:text-[#F0CF77]/35 transition-colors duration-150 focus:outline-none focus:ring-1 focus:ring-[#DFC07C]/45 ${
                    showPassword
                      ? 'text-sm tracking-[0.06em]'
                      : 'text-[20px] tracking-[0.06em]'
                  } ${
                    errorMessage
                      ? 'border-red-400/75 focus:border-red-400'
                      : 'border-white/20 focus:border-[#DFC07C]/75'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'
                  }
                  className="absolute left-1.5 h-8 w-8 rounded-lg flex items-center justify-center text-white/85 hover:text-[#F0CF77] hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DFC07C] cursor-pointer"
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
              className="mt-0.5 w-full h-[42px] rounded-[11px] bg-gradient-to-b from-[#F5D985] via-[#E5BE5C] to-[#CE9D35] text-[#1E0020] font-bold text-[14px] sm:text-[15px] flex items-center justify-center gap-1.5 shadow-[0_8px_22px_-4px_rgba(229,190,92,0.42)] hover:brightness-105 active:scale-[0.99] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D985] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E0020] cursor-pointer"
            >
              <Lock className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
              <span>فتح الصفحة</span>
            </button>
          </form>
        </motion.div>
      </section>
    </>
  );
}
