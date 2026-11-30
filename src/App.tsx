import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { CardShowcase } from './components/CardShowcase';
import { CardDetailsSection } from './components/CardDetailsSection';
import { AppleWalletSection } from './components/AppleWalletSection';
import { CardStatusSection } from './components/CardStatusSection';
import { PurchaseLimitBottomSheet } from './components/PurchaseLimitBottomSheet';
import { PromoBannerCarousel } from './components/PromoBannerCarousel';
import { AdminPanel } from './components/AdminPanel';
import { IntroVideoSplash } from './components/IntroVideoSplash';
import { PasswordGate } from './components/PasswordGate';
import { ErrorBoundary } from './components/ErrorBoundary';
import { VIRTUAL_CARD_IMAGE_SRC } from './data/virtualCard';
import { PROMO_BANNER_ITEMS } from './utils/promoCarousel';
import {
  auth,
  testFirestoreConnection,
  verifyAdminAccess,
} from './lib/firebase';
import {
  saveCardConfigToFirestore,
  subscribeToCardConfig,
  subscribeToTransactions,
} from './services/cardAdminService';
import {
  computeLedger,
  DEFAULT_CARD_CONFIG,
  type CardConfigState,
  type DemoTransactionRecord,
  type PurchaseLimitTierId,
} from './utils/ledger';

function isAdminUrlRequested(): boolean {
  if (typeof window === 'undefined') return false;
  const normalizedPath = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  return (
    normalizedPath === '/admin' ||
    params.get('admin') === '1' ||
    window.location.hash === '#/admin'
  );
}

export default function App() {
  const [hasCompletedIntro, setHasCompletedIntro] = useState(
    () =>
      import.meta.env.DEV &&
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1'
  );
  const [isUnlocked, setIsUnlocked] = useState(
    () =>
      import.meta.env.DEV &&
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1'
  );
  const [isAdminRoute, setIsAdminRoute] = useState(isAdminUrlRequested);

  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [cardConfig, setCardConfig] =
    useState<CardConfigState>(DEFAULT_CARD_CONFIG);
  const [localActiveLimitOverride, setLocalActiveLimitOverride] =
    useState<PurchaseLimitTierId | null>(null);
  const [transactions, setTransactions] = useState<DemoTransactionRecord[]>([]);
  const [isPurchaseLimitOpen, setIsPurchaseLimitOpen] = useState(false);

  // Sync admin route on browser history navigation (Back/Forward)
  useEffect(() => {
    function handlePopState() {
      setIsAdminRoute(isAdminUrlRequested());
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Startup Firestore connectivity check & image preloading
  useEffect(() => {
    void testFirestoreConnection();

    const sources = [
      VIRTUAL_CARD_IMAGE_SRC,
      ...PROMO_BANNER_ITEMS.map((item) => item.src),
    ];
    const preloadedImages = sources.map((src) => {
      const img = new Image();
      img.decoding = 'sync';
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
      return img;
    });

    return () => {
      preloadedImages.length = 0;
    };
  }, []);

  // Auth state & admin verification
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setIsAuthLoading(false);
        return;
      }

      setIsAuthLoading(true);
      const adminStatus = await verifyAdminAccess(nextUser);
      setIsAdmin(adminStatus);
      setIsAuthLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  // Real-time Firestore subscriptions for card config and demo transactions
  useEffect(() => {
    const unsubscribeConfig = subscribeToCardConfig(
      (nextConfig) => {
        setCardConfig(nextConfig);
        setLocalActiveLimitOverride(null);
      },
      () => {
        // Keep safe initial defaults if offline or unavailable
      }
    );

    const unsubscribeTx = subscribeToTransactions(
      (nextTransactions) => {
        setTransactions(nextTransactions);
      },
      () => {
        // Keep current transactions list on transient error
      }
    );

    return () => {
      unsubscribeConfig();
      unsubscribeTx();
    };
  }, []);

  const isDevPreviewStatus =
    import.meta.env.DEV &&
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('previewStatus') === '1';

  const effectiveDisplayMode = isDevPreviewStatus
    ? 'apple_pay_status'
    : cardConfig.displayMode;

  const effectiveTransactions = useMemo<DemoTransactionRecord[]>(() => {
    if (isDevPreviewStatus && transactions.length === 0) {
      return [
        {
          id: 'preview-1',
          amount: 8,
          merchant: 'Mohammed Abdullah Supp',
          date: '2026-11-22',
          time: '20:23',
          type: 'purchase',
        },
        {
          id: 'preview-2',
          amount: 8.5,
          merchant: 'BRANCH OF SALEH DHAIFA',
          date: '2026-11-22',
          time: '20:20',
          type: 'purchase',
        },
        {
          id: 'preview-3',
          amount: 5,
          merchant: 'Nada Daas Saeed AlMali',
          date: '2026-11-22',
          time: '20:18',
          type: 'purchase',
        },
        {
          id: 'preview-4',
          amount: 100,
          merchant: 'تحويل تجريبي للمحفظة',
          date: '2026-11-22',
          time: '19:10',
          type: 'deposit',
        },
      ];
    }
    return transactions;
  }, [isDevPreviewStatus, transactions]);

  const effectivePurchaseLimits = useMemo(() => {
    if (isDevPreviewStatus) {
      return cardConfig.purchaseLimits.map((item) =>
        item.id === 'limit_2' ? { ...item, isAllowed: true } : item
      );
    }
    return cardConfig.purchaseLimits;
  }, [isDevPreviewStatus, cardConfig.purchaseLimits]);

  const ledger = useMemo(
    () => computeLedger(cardConfig.initialBalance, effectiveTransactions),
    [cardConfig.initialBalance, effectiveTransactions]
  );

  const effectiveActiveLimitId = useMemo(() => {
    if (localActiveLimitOverride) {
      const matched = effectivePurchaseLimits.find(
        (item) => item.id === localActiveLimitOverride && item.isAllowed
      );
      if (matched) return matched.id;
    }
    return cardConfig.activeLimitId;
  }, [
    cardConfig.activeLimitId,
    effectivePurchaseLimits,
    localActiveLimitOverride,
  ]);

  async function handleSelectLimitInSheet(limitId: PurchaseLimitTierId) {
    const target = effectivePurchaseLimits.find(
      (item) => item.id === limitId && item.isAllowed
    );
    if (!target) return;

    setLocalActiveLimitOverride(limitId);

    if (isAdmin && user) {
      try {
        await saveCardConfigToFirestore({
          ...cardConfig,
          activeLimitId: limitId,
        });
      } catch {
        // Local preview still reflects selected allowed demo limit
      }
    }
  }

  function handleExitAdmin() {
    setIsAdminRoute(false);
    setHasCompletedIntro(true);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('admin');
      if (url.hash === '#/admin') {
        url.hash = '';
      }
      const normalizedPath = url.pathname.replace(/\/+$/, '') || '/';
      if (normalizedPath === '/admin') {
        url.pathname = '/';
      }
      window.history.pushState({}, '', url.toString());
    }
  }

  return (
    <ErrorBoundary>
      <div className="relative min-h-dvh w-full overflow-x-hidden flex flex-col justify-center">
        {/* Ambient luxury backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[580px] h-[360px] rounded-full bg-[#1E0020] blur-3xl" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[480px] h-[260px] rounded-full bg-[#D9AD50]/[0.05] blur-3xl" />
        </div>

        <main className="relative z-10 w-full max-w-[460px] sm:max-w-[500px] mx-auto px-4 sm:px-6 py-6 sm:py-10 flex flex-col gap-6">
          {isAdminRoute ? (
            <AdminPanel
              user={user}
              isAdmin={isAdmin}
              isAuthLoading={isAuthLoading}
              liveConfig={cardConfig}
              totalBalance={ledger.totalBalance}
              transactionsNewestFirst={ledger.transactionsNewestFirst}
              onExitAdmin={handleExitAdmin}
            />
          ) : !hasCompletedIntro ? (
            <IntroVideoSplash onStart={() => setHasCompletedIntro(true)} />
          ) : isUnlocked ? (
            <>
              <CardShowcase />
              <CardDetailsSection />
              {effectiveDisplayMode === 'apple_pay_status' ? (
                <div className="flex flex-col gap-3">
                  <CardStatusSection
                    totalBalance={ledger.totalBalance}
                    transactionsNewestFirst={ledger.transactionsNewestFirst}
                    onOpenPurchaseLimit={() => setIsPurchaseLimitOpen(true)}
                  />
                  <PromoBannerCarousel />
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  <AppleWalletSection />
                  <CardStatusSection
                    variant="wallet_add"
                    totalBalance={ledger.totalBalance}
                    transactionsNewestFirst={ledger.transactionsNewestFirst}
                    onOpenPurchaseLimit={() => setIsPurchaseLimitOpen(true)}
                  />
                  <PromoBannerCarousel />
                </div>
              )}
            </>
          ) : (
            <PasswordGate onUnlock={() => setIsUnlocked(true)} />
          )}
        </main>

        {isUnlocked && !isAdminRoute && (
          <PurchaseLimitBottomSheet
            isOpen={isPurchaseLimitOpen}
            purchaseLimits={effectivePurchaseLimits}
            activeLimitId={effectiveActiveLimitId}
            onSelectLimit={handleSelectLimitInSheet}
            onClose={() => setIsPurchaseLimitOpen(false)}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}
