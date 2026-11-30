import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  LogOut,
  Plus,
  Save,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import { auth, googleProvider, PRIMARY_ADMIN_EMAIL } from '../lib/firebase';
import { verifyAdminGateCredentials } from '../utils/adminCredentials';
import { copyTextWithFallback } from '../utils/clipboard';
import {
  createTransactionInFirestore,
  deleteTransactionInFirestore,
  saveCardConfigToFirestore,
  updateTransactionInFirestore,
} from '../services/cardAdminService';
import {
  formatArabicTransactionDateTime,
  formatCurrencyAmount,
  LIMIT_TIER_LABELS,
  roundCurrency,
  validateCardConfigDraft,
  validateTransactionDraft,
  type BottomDisplayMode,
  type CardConfigState,
  type ComputedTransaction,
  type DemoTransactionInput,
  type PurchaseLimitConfig,
  type PurchaseLimitTierId,
  type TransactionType,
} from '../utils/ledger';

interface AdminPanelProps {
  user: User | null;
  isAdmin: boolean;
  isAuthLoading: boolean;
  liveConfig: CardConfigState;
  totalBalance: number;
  transactionsNewestFirst: readonly ComputedTransaction[];
  onExitAdmin: () => void;
}

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCurrentTimeString(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function AdminPanel({
  user,
  isAdmin,
  isAuthLoading,
  liveConfig,
  totalBalance,
  transactionsNewestFirst,
  onExitAdmin,
}: AdminPanelProps) {
  const [draftConfig, setDraftConfig] = useState<CardConfigState>(liveConfig);
  const [initialBalanceInput, setInitialBalanceInput] = useState<string>(
    String(liveConfig.initialBalance)
  );
  const [limitAmountInputs, setLimitAmountInputs] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        liveConfig.purchaseLimits.map((item) => [item.id, String(item.amount)])
      )
  );

  // Sync draft when Firestore snapshot arrives
  useEffect(() => {
    setDraftConfig(liveConfig);
    setInitialBalanceInput(String(liveConfig.initialBalance));
    setLimitAmountInputs(
      Object.fromEntries(
        liveConfig.purchaseLimits.map((item) => [item.id, String(item.amount)])
      )
    );
  }, [liveConfig]);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSavingConfig, setIsSavingConfig] = useState(false);

  // Transaction form state
  const [isTxFormOpen, setIsTxFormOpen] = useState(false);
  const [editingTxId, setEditingTxId] = useState<string | null>(null);
  const [txAmount, setTxAmount] = useState('');
  const [txMerchant, setTxMerchant] = useState('');
  const [txDate, setTxDate] = useState(getTodayDateString);
  const [txTime, setTxTime] = useState(getCurrentTimeString);
  const [txType, setTxType] = useState<TransactionType>('purchase');
  const [isSavingTx, setIsSavingTx] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isUnauthorizedDomainError, setIsUnauthorizedDomainError] =
    useState(false);
  const [copiedDomain, setCopiedDomain] = useState(false);

  // Admin username/password gate state (held strictly in React memory)
  const [isCredentialsUnlocked, setIsCredentialsUnlocked] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [credentialError, setCredentialError] = useState<string | null>(null);
  const [isCheckingCredentials, setIsCheckingCredentials] = useState(false);

  function notifySuccess(message: string) {
    setErrorMessage(null);
    setStatusMessage(message);
  }

  function notifyError(message: string) {
    setStatusMessage(null);
    setErrorMessage(message);
  }

  async function handleCredentialsSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCredentialError(null);

    if (!adminUsername.trim() || !adminPassword.trim()) {
      setCredentialError('يرجى إدخال اسم المستخدم وكلمة المرور.');
      return;
    }

    setIsCheckingCredentials(true);
    try {
      const isValid = await verifyAdminGateCredentials(
        adminUsername,
        adminPassword
      );
      if (!isValid) {
        setCredentialError('اسم المستخدم أو كلمة المرور غير صحيحة.');
        return;
      }
      setIsCredentialsUnlocked(true);
      setAdminPassword('');
      setCredentialError(null);
    } finally {
      setIsCheckingCredentials(false);
    }
  }

  async function handleGoogleSignIn() {
    setAuthError(null);
    setIsUnauthorizedDomainError(false);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code ?? '')
          : '';

      if (code === 'auth/unauthorized-domain') {
        const hostname =
          typeof window !== 'undefined' ? window.location.hostname : '';
        setIsUnauthorizedDomainError(true);
        setAuthError(
          `هذا النطاق (${hostname || 'النطاق الحالي'}) غير مضاف في قائمة النطاقات المصرح بها (Authorized domains) داخل إعدادات Firebase Authentication.`
        );
        return;
      }

      if (code === 'auth/popup-blocked') {
        setAuthError(
          'تم حظر نافذة تسجيل الدخول المنبثقة من المتصفح. يرجى السماح بالنوافذ المنبثقة والمحاولة مجدداً.'
        );
        return;
      }

      if (
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request'
      ) {
        setAuthError('تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.');
        return;
      }

      const msg =
        error instanceof Error ? error.message : 'تعذر تسجيل الدخول عبر Google.';
      setAuthError(msg);
    }
  }

  async function handleCopyCurrentHostname() {
    if (typeof window === 'undefined') return;
    const outcome = await copyTextWithFallback(window.location.hostname);
    if (outcome.ok) {
      setCopiedDomain(true);
      setTimeout(() => setCopiedDomain(false), 2000);
    }
  }

  async function handleSignOut() {
    setAuthError(null);
    setIsUnauthorizedDomainError(false);
    setIsCredentialsUnlocked(false);
    setAdminUsername('');
    setAdminPassword('');
    if (user) {
      await signOut(auth);
    }
  }

  async function persistConfig(nextConfig: CardConfigState, successMsg: string) {
    const validationErr = validateCardConfigDraft(nextConfig);
    if (validationErr) {
      notifyError(validationErr);
      return;
    }

    setIsSavingConfig(true);
    try {
      await saveCardConfigToFirestore(nextConfig);
      notifySuccess(successMsg);
    } catch (error) {
      notifyError(
        error instanceof Error
          ? error.message
          : 'تعذر حفظ الإعدادات في قاعدة البيانات.'
      );
    } finally {
      setIsSavingConfig(false);
    }
  }

  function buildDraftWithInputs(): CardConfigState {
    const parsedInitial = Number(initialBalanceInput);
    const updatedLimits: PurchaseLimitConfig[] = draftConfig.purchaseLimits.map(
      (item) => {
        const parsedAmount = Number(limitAmountInputs[item.id]);
        return {
          ...item,
          amount: Number.isFinite(parsedAmount)
            ? roundCurrency(Math.max(0, parsedAmount))
            : item.amount,
        };
      }
    );

    return {
      ...draftConfig,
      initialBalance: Number.isFinite(parsedInitial)
        ? roundCurrency(Math.max(0, parsedInitial))
        : draftConfig.initialBalance,
      purchaseLimits: updatedLimits,
    };
  }

  function handleDisplayModeChange(mode: BottomDisplayMode) {
    setDraftConfig((prev) => ({ ...prev, displayMode: mode }));
  }

  function handleToggleLimitAllowed(limitId: PurchaseLimitTierId) {
    setDraftConfig((prev) => {
      const nextLimits = prev.purchaseLimits.map((item) =>
        item.id === limitId ? { ...item, isAllowed: !item.isAllowed } : item
      );
      let nextActiveId = prev.activeLimitId;
      const activeAfterToggle = nextLimits.find((item) => item.id === nextActiveId);
      if (!activeAfterToggle?.isAllowed) {
        const firstAllowed = nextLimits.find((item) => item.isAllowed);
        if (firstAllowed) {
          nextActiveId = firstAllowed.id;
        }
      }
      return {
        ...prev,
        purchaseLimits: nextLimits,
        activeLimitId: nextActiveId,
      };
    });
  }

  function handleSelectActiveLimit(limitId: PurchaseLimitTierId) {
    setDraftConfig((prev) => {
      const target = prev.purchaseLimits.find((item) => item.id === limitId);
      if (!target?.isAllowed) {
        return prev;
      }
      return {
        ...prev,
        activeLimitId: limitId,
      };
    });
  }

  function openNewTransactionForm() {
    setEditingTxId(null);
    setTxAmount('');
    setTxMerchant('');
    setTxDate(getTodayDateString());
    setTxTime(getCurrentTimeString());
    setTxType('purchase');
    setIsTxFormOpen(true);
    setErrorMessage(null);
  }

  function openEditTransactionForm(tx: ComputedTransaction) {
    setEditingTxId(tx.id);
    setTxAmount(String(tx.amount));
    setTxMerchant(tx.merchant);
    setTxDate(tx.date);
    setTxTime(tx.time);
    setTxType(tx.type);
    setIsTxFormOpen(true);
    setErrorMessage(null);
  }

  async function handleSaveTransaction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const payload: DemoTransactionInput = {
      amount: roundCurrency(Number(txAmount)),
      merchant: txMerchant.trim(),
      date: txDate,
      time: txTime,
      type: txType,
    };

    const validationErr = validateTransactionDraft(payload);
    if (validationErr) {
      notifyError(validationErr);
      return;
    }

    setIsSavingTx(true);
    try {
      if (editingTxId) {
        await updateTransactionInFirestore(editingTxId, payload);
        notifySuccess('تم تعديل العملية وإعادة احتساب الرصيد التجريبي تلقائياً.');
      } else {
        await createTransactionInFirestore(payload);
        notifySuccess('تم حفظ العملية وإضافتها للسجل وإعادة احتساب الرصيد تلقائياً.');
      }
      setIsTxFormOpen(false);
      setEditingTxId(null);
    } catch (error) {
      notifyError(
        error instanceof Error
          ? error.message
          : 'تعذر حفظ العملية في قاعدة البيانات.'
      );
    } finally {
      setIsSavingTx(false);
    }
  }

  async function handleDeleteTransaction(txId: string) {
    setIsSavingTx(true);
    try {
      await deleteTransactionInFirestore(txId);
      if (editingTxId === txId) {
        setIsTxFormOpen(false);
        setEditingTxId(null);
      }
      notifySuccess('تم حذف العملية وإعادة احتساب الرصيد التجريبي تلقائياً.');
    } catch (error) {
      notifyError(
        error instanceof Error
          ? error.message
          : 'تعذر حذف العملية من قاعدة البيانات.'
      );
    } finally {
      setIsSavingTx(false);
    }
  }

  return (
    <section
      aria-label="لوحة المسؤول"
      className="w-full flex flex-col gap-5 animate-wallet-enter"
    >
      {/* Top Bar */}
      <div className="rounded-2xl bg-[#1E0020]/90 bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-[#D9AD50]/30 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#D9AD50]/15 border border-[#D9AD50]/35 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-[#E5C478]" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-sm sm:text-base font-bold text-white">
              لوحة المسؤول
            </h1>
            <p className="text-[11px] text-[#CFC9DC]/80">
              إدارة العرض والأرصدة والعمليات والحدود التجريبية
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(isCredentialsUnlocked || user) && (
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs text-[#CFC9DC] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>خروج</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExitAdmin}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#D9AD50]/45 bg-[#D9AD50]/10 hover:bg-[#D9AD50]/20 text-xs font-semibold text-[#E5C478] cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span>عرض البطاقة</span>
          </button>
        </div>
      </div>

      {/* Step 1: Username & Password Gate -> Step 2: Firebase Admin Auth Gate */}
      {!isCredentialsUnlocked ? (
        <div className="rounded-2xl bg-[#1E0020]/90 bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-[#D9AD50]/30 p-5 sm:p-6 flex flex-col gap-4">
          <div className="flex flex-col items-center text-center gap-2">
            <div className="w-11 h-11 rounded-xl bg-[#D9AD50]/15 border border-[#D9AD50]/35 flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#E5C478]" aria-hidden="true" />
            </div>
            <h2 className="text-base font-bold text-white">
              تسجيل دخول الإدارة
            </h2>
            <p className="text-xs text-[#CFC9DC]/90 max-w-[36ch] leading-relaxed">
              يرجى إدخال اسم المستخدم وكلمة المرور للوصول إلى لوحة تحكم المسؤول.
            </p>
          </div>

          <form onSubmit={handleCredentialsSubmit} noValidate className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-username-input"
                className="text-xs font-medium text-[#D6CEDF] text-right"
              >
                اسم المستخدم
              </label>
              <div className="relative flex items-center">
                <input
                  id="admin-username-input"
                  type="text"
                  dir="ltr"
                  value={adminUsername}
                  onChange={(e) => {
                    setAdminUsername(e.target.value);
                    if (credentialError) setCredentialError(null);
                  }}
                  autoComplete="username"
                  spellCheck={false}
                  autoFocus
                  placeholder="اسم المستخدم"
                  className="w-full h-11 rounded-xl bg-[#160019]/85 border border-white/20 focus:border-[#DFC07C] pl-10 pr-3.5 text-left font-numeric text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-1 focus:ring-[#DFC07C]/40"
                />
                <UserIcon
                  className="w-4 h-4 text-[#E5C478]/80 absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-password-input"
                className="text-xs font-medium text-[#D6CEDF] text-right"
              >
                كلمة المرور
              </label>
              <div className="relative flex items-center">
                <input
                  id="admin-password-input"
                  type={showAdminPassword ? 'text' : 'password'}
                  dir="ltr"
                  value={adminPassword}
                  onChange={(e) => {
                    setAdminPassword(e.target.value);
                    if (credentialError) setCredentialError(null);
                  }}
                  autoComplete="current-password"
                  spellCheck={false}
                  placeholder="••••••••"
                  className="w-full h-11 rounded-xl bg-[#160019]/85 border border-white/20 focus:border-[#DFC07C] pl-10 pr-3.5 text-left font-card-digits text-sm text-[#F0CF77] placeholder:text-[#F0CF77]/35 focus:outline-none focus:ring-1 focus:ring-[#DFC07C]/40"
                />
                <button
                  type="button"
                  onClick={() => setShowAdminPassword((prev) => !prev)}
                  aria-label={
                    showAdminPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'
                  }
                  className="absolute left-1.5 h-8 w-8 rounded-lg flex items-center justify-center text-white/80 hover:text-[#F0CF77] hover:bg-white/[0.06] cursor-pointer"
                >
                  {showAdminPassword ? (
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Eye className="w-4 h-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </div>

            {credentialError && (
              <div
                role="alert"
                className="rounded-xl bg-red-500/10 border border-red-400/35 px-3 py-2 flex items-center gap-2 text-xs text-red-200"
              >
                <ShieldAlert className="w-4 h-4 text-red-300 shrink-0" aria-hidden="true" />
                <span>{credentialError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isCheckingCredentials}
              className="mt-1 w-full h-11 rounded-xl bg-gradient-to-b from-[#F5D985] via-[#E5BE5C] to-[#CE9D35] text-[#1E0020] font-bold text-sm flex items-center justify-center gap-2 shadow-lg hover:brightness-105 disabled:opacity-60 cursor-pointer"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>دخول الإدارة</span>
            </button>
          </form>
        </div>
      ) : isAuthLoading ? (
        <div className="rounded-2xl bg-[#1E0020]/85 border border-[#D9AD50]/20 p-6 text-center text-xs text-[#CFC9DC]">
          جاري التحقق من صلاحيات المسؤول...
        </div>
      ) : !user ? (
        <div className="rounded-2xl bg-[#1E0020]/90 bg-gradient-to-b from-white/[0.05] to-white/[0.015] border border-[#D9AD50]/30 p-6 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-[#D9AD50]/15 border border-[#D9AD50]/35 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-[#E5C478]" aria-hidden="true" />
          </div>
          <h2 className="text-base font-bold text-white">
            تسجيل دخول المسؤول مطلوب
          </h2>
          <p className="text-xs text-[#CFC9DC] max-w-[38ch] leading-relaxed">
            لحماية الإعدادات والبيانات على مستوى الخادم وقاعدة البيانات، يرجى تسجيل الدخول بحساب المسؤول المصرّح به ({PRIMARY_ADMIN_EMAIL}).
          </p>
          {authError && (
            <div
              role="alert"
              className="w-full rounded-xl bg-red-500/10 border border-red-400/35 px-3.5 py-3 text-xs text-red-200 flex flex-col gap-2.5 text-right"
            >
              <div className="leading-relaxed">{authError}</div>
              {isUnauthorizedDomainError && typeof window !== 'undefined' && (
                <div className="rounded-lg bg-[#160019]/80 border border-white/10 p-2.5 flex flex-col gap-2 text-[11px] text-[#CFC9DC]">
                  <div>
                    أضف هذا النطاق في{' '}
                    <span className="text-white font-semibold">
                      Authentication → Settings → Authorized domains
                    </span>
                    :
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-[#1E0020] border border-[#D9AD50]/30 px-2.5 py-1.5">
                    <span dir="ltr" className="font-numeric text-[#E5C478] truncate">
                      {window.location.hostname}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCurrentHostname}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#E5C478] hover:text-white shrink-0 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{copiedDomain ? 'تم النسخ' : 'نسخ'}</span>
                    </button>
                  </div>
                  <a
                    href={`https://console.firebase.google.com/project/${auth.app.options.projectId ?? ''}/authentication/settings`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#D9AD50]/45 bg-[#D9AD50]/10 hover:bg-[#D9AD50]/20 px-3 py-1.5 text-[11px] font-semibold text-[#E5C478]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>فتح إعدادات النطاقات في Firebase Console</span>
                  </a>
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="mt-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-b from-[#F5D985] via-[#E5BE5C] to-[#CE9D35] text-[#1E0020] font-bold text-sm shadow-lg hover:brightness-105 cursor-pointer"
          >
            <LogIn className="w-4 h-4" aria-hidden="true" />
            <span>تسجيل الدخول بحساب Google</span>
          </button>
        </div>
      ) : !isAdmin ? (
        <div
          role="alert"
          className="rounded-2xl bg-[#1E0020]/90 border border-red-400/40 p-6 text-center flex flex-col items-center gap-3"
        >
          <div className="w-12 h-12 rounded-xl bg-red-500/15 border border-red-400/40 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6 text-red-300" aria-hidden="true" />
          </div>
          <h2 className="text-base font-bold text-white">
            غير مصرح لك بالوصول
          </h2>
          <p className="text-xs text-[#CFC9DC] leading-relaxed">
            الحساب المسجل (<span dir="ltr">{user.email}</span>) لا يملك صلاحيات المسؤول في قاعدة البيانات.
          </p>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#D9AD50]/45 text-xs font-semibold text-[#E5C478] hover:bg-[#D9AD50]/10 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>تبديل الحساب</span>
          </button>
        </div>
      ) : (
        <>
          {/* Global Admin Feedback Banner */}
          {(statusMessage || errorMessage) && (
            <div
              role={errorMessage ? 'alert' : 'status'}
              className={`rounded-xl px-4 py-3 text-xs flex items-center gap-2 border ${
                errorMessage
                  ? 'bg-red-500/10 border-red-400/40 text-red-200'
                  : 'bg-emerald-500/10 border-emerald-400/35 text-emerald-200'
              }`}
            >
              {errorMessage ? (
                <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>{errorMessage ?? statusMessage}</span>
            </div>
          )}

          {/* SECTION 1: التحكم في حالة عرض البطاقة */}
          <div className="rounded-2xl bg-[#1E0020]/85 bg-gradient-to-b from-white/[0.045] to-white/[0.015] border border-[#D9AD50]/25 p-4 sm:p-5 flex flex-col gap-3.5">
            <h2 className="text-sm sm:text-base font-bold text-white">
              التحكم في حالة عرض البطاقة
            </h2>

            <div className="grid grid-cols-1 gap-2.5" role="radiogroup" aria-label="اختيار القسم السفلي">
              <label
                className={`rounded-xl border px-3.5 py-3 flex items-center gap-3 cursor-pointer transition-colors ${
                  draftConfig.displayMode === 'apple_pay_add'
                    ? 'border-[#DFC07C] bg-[#36083B]/65'
                    : 'border-white/15 bg-[#160019]/70 hover:border-[#D9AD50]/40'
                }`}
              >
                <input
                  type="radio"
                  name="displayMode"
                  checked={draftConfig.displayMode === 'apple_pay_add'}
                  onChange={() => handleDisplayModeChange('apple_pay_add')}
                  className="accent-[#D9AD50] w-4 h-4"
                />
                <div className="text-xs sm:text-sm font-semibold text-white">
                  إضافة البطاقة إلى محفظة Apple Pay
                </div>
              </label>

              <label
                className={`rounded-xl border px-3.5 py-3 flex items-center gap-3 cursor-pointer transition-colors ${
                  draftConfig.displayMode === 'apple_pay_status'
                    ? 'border-[#DFC07C] bg-[#36083B]/65'
                    : 'border-white/15 bg-[#160019]/70 hover:border-[#D9AD50]/40'
                }`}
              >
                <input
                  type="radio"
                  name="displayMode"
                  checked={draftConfig.displayMode === 'apple_pay_status'}
                  onChange={() => handleDisplayModeChange('apple_pay_status')}
                  className="accent-[#D9AD50] w-4 h-4"
                />
                <div className="text-xs sm:text-sm font-semibold text-white">
                  عرض حالة إضافة البطاقة إلى محفظة Apple Pay
                </div>
              </label>
            </div>

            <button
              type="button"
              disabled={isSavingConfig}
              onClick={() =>
                persistConfig(
                  buildDraftWithInputs(),
                  'تم حفظ حالة عرض البطاقة وتطبيقها على واجهة المستخدم مباشرة.'
                )
              }
              className="w-full h-11 rounded-xl bg-gradient-to-b from-[#F5D985] via-[#E5BE5C] to-[#CE9D35] text-[#1E0020] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 hover:brightness-105 disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>حفظ الإعدادات</span>
            </button>
          </div>

          {/* SECTION 2: إجمالي الرصيد */}
          <div className="rounded-2xl bg-[#1E0020]/85 bg-gradient-to-b from-white/[0.045] to-white/[0.015] border border-[#D9AD50]/25 p-4 sm:p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-white">
                إجمالي الرصيد
              </h2>
              <span className="rounded px-2 py-0.5 text-[10px] font-semibold text-[#E5C478] bg-[#D9AD50]/10 border border-[#D9AD50]/25">
                رصيد تجريبي
              </span>
            </div>

            <div className="rounded-xl bg-[#160019]/80 border border-white/10 p-3 flex items-center justify-between gap-2">
              <span className="text-xs text-[#CFC9DC]">الرصيد الإجمالي الحالي:</span>
              <span dir="ltr" className="font-numeric text-base font-bold text-[#E5C478] tabular-nums">
                {formatCurrencyAmount(totalBalance)} SAR
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="admin-initial-balance"
                className="text-xs font-medium text-[#CFC9DC]"
              >
                الرصيد الابتدائي (ريال سعودي)
              </label>
              <input
                id="admin-initial-balance"
                type="number"
                step="0.01"
                min="0"
                dir="ltr"
                value={initialBalanceInput}
                onChange={(e) => setInitialBalanceInput(e.target.value)}
                className="w-full h-11 rounded-xl bg-[#160019]/85 border border-white/20 focus:border-[#DFC07C] px-3.5 text-left font-numeric text-sm text-white focus:outline-none"
              />
            </div>

            <button
              type="button"
              disabled={isSavingConfig}
              onClick={() =>
                persistConfig(
                  buildDraftWithInputs(),
                  'تم حفظ الرصيد الابتدائي والإعدادات في قاعدة البيانات.'
                )
              }
              className="w-full h-11 rounded-xl border border-[#DFC07C]/70 bg-[#D9AD50]/15 hover:bg-[#D9AD50]/25 text-[#E5C478] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>حفظ الرصيد والإعدادات</span>
            </button>
          </div>

          {/* SECTION 3: آخر العمليات */}
          <div className="rounded-2xl bg-[#1E0020]/85 bg-gradient-to-b from-white/[0.045] to-white/[0.015] border border-[#D9AD50]/25 p-4 sm:p-5 flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-white">
                  آخر العمليات
                </h2>
                <p className="text-[11px] text-[#CFC9DC]/75">
                  عمليات تجريبية مدخلة يدويًا وليست معاملات مصرفية حقيقية
                </p>
              </div>
              <button
                type="button"
                onClick={openNewTransactionForm}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gradient-to-b from-[#F5D985] to-[#CE9D35] text-[#1E0020] font-bold text-xs cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>إضافة عملية</span>
              </button>
            </div>

            {isTxFormOpen && (
              <form
                onSubmit={handleSaveTransaction}
                className="rounded-xl bg-[#160019]/85 border border-[#D9AD50]/35 p-3.5 flex flex-col gap-3"
              >
                <div className="text-xs font-bold text-[#E5C478]">
                  {editingTxId ? 'تعديل العملية التجريبية' : 'إضافة عملية تجريبية جديدة'}
                </div>

                {/* Independent Type Toggle */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-[11px] text-[#CFC9DC]">نوع العملية</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setTxType('purchase')}
                      className={`h-10 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                        txType === 'purchase'
                          ? 'border-[#DFC07C] bg-[#36083B]/75 text-[#E5C478]'
                          : 'border-white/15 bg-[#1E0020]/70 text-[#CFC9DC]'
                      }`}
                    >
                      شراء (خصم من الرصيد)
                    </button>
                    <button
                      type="button"
                      onClick={() => setTxType('deposit')}
                      className={`h-10 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                        txType === 'deposit'
                          ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-300'
                          : 'border-white/15 bg-[#1E0020]/70 text-[#CFC9DC]'
                      }`}
                    >
                      إضافة (زيادة الرصيد)
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="flex flex-col gap-1">
                    <label htmlFor="tx-amount" className="text-[11px] text-[#CFC9DC]">
                      مبلغ العملية (ريال سعودي)
                    </label>
                    <input
                      id="tx-amount"
                      type="number"
                      step="0.01"
                      min="0.01"
                      required
                      dir="ltr"
                      value={txAmount}
                      onChange={(e) => setTxAmount(e.target.value)}
                      placeholder="0.00"
                      className="h-10 rounded-xl bg-[#1E0020]/90 border border-white/20 focus:border-[#DFC07C] px-3 text-left font-numeric text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="tx-merchant" className="text-[11px] text-[#CFC9DC]">
                      اسم المتجر أو الموقع الإلكتروني
                    </label>
                    <input
                      id="tx-merchant"
                      type="text"
                      required
                      maxLength={120}
                      value={txMerchant}
                      onChange={(e) => setTxMerchant(e.target.value)}
                      placeholder="مثال: Jarir Bookstore"
                      className="h-10 rounded-xl bg-[#1E0020]/90 border border-white/20 focus:border-[#DFC07C] px-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="tx-date" className="text-[11px] text-[#CFC9DC]">
                      تاريخ العملية
                    </label>
                    <input
                      id="tx-date"
                      type="date"
                      required
                      dir="ltr"
                      value={txDate}
                      onChange={(e) => setTxDate(e.target.value)}
                      className="h-10 rounded-xl bg-[#1E0020]/90 border border-white/20 focus:border-[#DFC07C] px-3 text-sm text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label htmlFor="tx-time" className="text-[11px] text-[#CFC9DC]">
                      وقت العملية
                    </label>
                    <input
                      id="tx-time"
                      type="time"
                      required
                      dir="ltr"
                      value={txTime}
                      onChange={(e) => setTxTime(e.target.value)}
                      className="h-10 rounded-xl bg-[#1E0020]/90 border border-white/20 focus:border-[#DFC07C] px-3 text-sm text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="submit"
                    disabled={isSavingTx}
                    className="flex-1 h-10 rounded-xl bg-gradient-to-b from-[#F5D985] to-[#CE9D35] text-[#1E0020] font-bold text-xs sm:text-sm cursor-pointer disabled:opacity-60"
                  >
                    حفظ العملية
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsTxFormOpen(false);
                      setEditingTxId(null);
                    }}
                    className="h-10 px-4 rounded-xl border border-white/20 text-xs text-[#CFC9DC] hover:bg-white/[0.05] cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            )}

            {/* Recorded Transactions List in Admin */}
            {transactionsNewestFirst.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#160019]/70 px-4 py-4 text-center text-xs text-[#CFC9DC]/80">
                لا توجد عمليات مسجلة بعد. اضغط على «إضافة عملية» للبدء.
              </div>
            ) : (
              <div className="rounded-xl border border-white/10 bg-[#160019]/75 divide-y divide-white/10 overflow-hidden">
                {transactionsNewestFirst.map((tx) => {
                  const isDeposit = tx.type === 'deposit';
                  return (
                    <div
                      key={tx.id}
                      className="px-3.5 py-3 flex items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs sm:text-sm font-bold text-white truncate">
                            {tx.merchant}
                          </span>
                          <span
                            className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold border ${
                              isDeposit
                                ? 'text-emerald-300 bg-emerald-500/10 border-emerald-400/30'
                                : 'text-[#E5C478] bg-[#D9AD50]/10 border-[#D9AD50]/25'
                            }`}
                          >
                            {isDeposit ? 'إضافة' : 'شراء'}
                          </span>
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#CFC9DC]/75">
                          {formatArabicTransactionDateTime(tx.date, tx.time)}
                        </div>
                        <div dir="ltr" className="mt-1 flex items-center justify-end gap-2 text-[11px] font-numeric">
                          <span className="text-[#22C55E]">
                            الرصيد بعد العملية: {formatCurrencyAmount(tx.balanceAfter)}
                          </span>
                          <span className="font-bold text-white">
                            ({isDeposit ? '+' : '-'}
                            {formatCurrencyAmount(tx.amount)} SAR)
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditTransactionForm(tx)}
                          aria-label={`تعديل ${tx.merchant}`}
                          className="w-8 h-8 rounded-lg border border-white/15 bg-white/[0.04] hover:border-[#D9AD50]/50 flex items-center justify-center text-[#E5C478] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTransaction(tx.id)}
                          aria-label={`حذف ${tx.merchant}`}
                          className="w-8 h-8 rounded-lg border border-red-400/25 bg-red-500/10 hover:bg-red-500/20 flex items-center justify-center text-red-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SECTION 4: إدارة حدود شراء البطاقة */}
          <div className="rounded-2xl bg-[#1E0020]/85 bg-gradient-to-b from-white/[0.045] to-white/[0.015] border border-[#D9AD50]/25 p-4 sm:p-5 flex flex-col gap-3.5">
            <h2 className="text-sm sm:text-base font-bold text-white">
              إدارة حدود شراء البطاقة
            </h2>

            <div className="space-y-2.5">
              {draftConfig.purchaseLimits.map((tier) => {
                const isCurrent =
                  draftConfig.activeLimitId === tier.id && tier.isAllowed;

                return (
                  <div
                    key={tier.id}
                    className={`rounded-xl border p-3 flex flex-col gap-2.5 ${
                      isCurrent
                        ? 'border-[#DFC07C] bg-[#36083B]/55'
                        : 'border-white/15 bg-[#160019]/75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#E5C478]">
                        {LIMIT_TIER_LABELS[tier.id]}
                      </span>

                      <label
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${
                          tier.isAllowed
                            ? 'text-white cursor-pointer'
                            : 'text-[#CFC9DC]/45 cursor-not-allowed'
                        }`}
                      >
                        <input
                          type="radio"
                          name="activePurchaseLimit"
                          disabled={!tier.isAllowed}
                          checked={isCurrent}
                          onChange={() => handleSelectActiveLimit(tier.id)}
                          className="accent-[#D9AD50] w-4 h-4"
                        />
                        <span>تعيين كحد حالي</span>
                      </label>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="flex flex-col gap-1">
                        <label
                          htmlFor={`limit-amount-${tier.id}`}
                          className="text-[10.5px] text-[#CFC9DC]/80"
                        >
                          المبلغ (ريال)
                        </label>
                        <input
                          id={`limit-amount-${tier.id}`}
                          type="number"
                          step="0.01"
                          min="0"
                          dir="ltr"
                          value={limitAmountInputs[tier.id] ?? String(tier.amount)}
                          onChange={(e) =>
                            setLimitAmountInputs((prev) => ({
                              ...prev,
                              [tier.id]: e.target.value,
                            }))
                          }
                          className="h-9 rounded-lg bg-[#1E0020]/90 border border-white/20 focus:border-[#DFC07C] px-2.5 text-left font-numeric text-xs text-white focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-1">
                        <span className="text-[10.5px] text-[#CFC9DC]/80">
                          الحالة
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleLimitAllowed(tier.id)}
                          className={`h-9 rounded-lg border text-xs font-bold cursor-pointer transition-colors ${
                            tier.isAllowed
                              ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300'
                              : 'border-white/15 bg-white/[0.04] text-[#CFC9DC]'
                          }`}
                        >
                          {tier.isAllowed ? 'مسموح' : 'غير مسموح'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              disabled={isSavingConfig}
              onClick={() =>
                persistConfig(
                  buildDraftWithInputs(),
                  'تم حفظ حدود الشراء وتطبيقها مباشرة على واجهة المستخدم.'
                )
              }
              className="w-full h-11 rounded-xl bg-gradient-to-b from-[#F5D985] via-[#E5BE5C] to-[#CE9D35] text-[#1E0020] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 hover:brightness-105 disabled:opacity-60 cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>حفظ حدود الشراء</span>
            </button>
          </div>
        </>
      )}
    </section>
  );
}
