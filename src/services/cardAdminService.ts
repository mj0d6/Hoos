import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DEFAULT_CARD_CONFIG,
  LIMIT_TIER_IDS,
  LIMIT_TIER_LABELS,
  roundCurrency,
  validateCardConfigDraft,
  validateTransactionDraft,
  type BottomDisplayMode,
  type CardConfigState,
  type DemoTransactionInput,
  type DemoTransactionRecord,
  type PurchaseLimitConfig,
  type PurchaseLimitTierId,
} from '../utils/ledger';

const SITE_CONFIG_COLLECTION = 'siteConfig';
const CARD_STATE_DOC_ID = 'cardState';
const TRANSACTIONS_COLLECTION = 'transactions';

function sanitizeCardConfigFromDoc(raw: Record<string, unknown>): CardConfigState {
  const displayMode: BottomDisplayMode =
    raw.displayMode === 'apple_pay_status' ? 'apple_pay_status' : 'apple_pay_add';

  const initialBalance =
    typeof raw.initialBalance === 'number' && Number.isFinite(raw.initialBalance)
      ? roundCurrency(Math.max(0, raw.initialBalance))
      : DEFAULT_CARD_CONFIG.initialBalance;

  const rawLimits = Array.isArray(raw.purchaseLimits) ? raw.purchaseLimits : [];
  const purchaseLimits: PurchaseLimitConfig[] = LIMIT_TIER_IDS.map((tierId, index) => {
    const candidate = rawLimits[index] as Record<string, unknown> | undefined;
    const fallback = DEFAULT_CARD_CONFIG.purchaseLimits[index];
    const amount =
      candidate && typeof candidate.amount === 'number' && Number.isFinite(candidate.amount)
        ? roundCurrency(Math.max(0, candidate.amount))
        : fallback.amount;
    const isAllowed =
      candidate && typeof candidate.isAllowed === 'boolean'
        ? candidate.isAllowed
        : fallback.isAllowed;
    const label =
      candidate && typeof candidate.label === 'string' && candidate.label.trim().length > 0
        ? candidate.label.trim().slice(0, 40)
        : LIMIT_TIER_LABELS[tierId];

    return {
      id: tierId,
      label,
      amount,
      isAllowed,
    };
  });

  const requestedActiveId = raw.activeLimitId as PurchaseLimitTierId;
  const matchedActive = purchaseLimits.find(
    (item) => item.id === requestedActiveId && item.isAllowed
  );
  const firstAllowed = purchaseLimits.find((item) => item.isAllowed);
  const activeLimitId = matchedActive?.id ?? firstAllowed?.id ?? 'limit_1';

  return {
    displayMode,
    initialBalance,
    purchaseLimits,
    activeLimitId,
  };
}

function sanitizeTransactionFromDoc(
  id: string,
  raw: Record<string, unknown>
): DemoTransactionRecord | null {
  const amount =
    typeof raw.amount === 'number' && Number.isFinite(raw.amount)
      ? roundCurrency(raw.amount)
      : 0;
  const merchant =
    typeof raw.merchant === 'string' ? raw.merchant.trim().slice(0, 120) : '';
  const date = typeof raw.date === 'string' ? raw.date : '';
  const time = typeof raw.time === 'string' ? raw.time : '';
  const type = raw.type === 'deposit' ? 'deposit' : 'purchase';

  if (amount <= 0 || !merchant || !date || !time) {
    return null;
  }

  let createdAtMs = 0;
  const createdAt = raw.createdAt as { toMillis?: () => number } | undefined;
  if (createdAt && typeof createdAt.toMillis === 'function') {
    createdAtMs = createdAt.toMillis();
  }

  return {
    id,
    amount,
    merchant,
    date,
    time,
    type,
    createdAtMs,
  };
}

export function subscribeToCardConfig(
  onData: (config: CardConfigState) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = `${SITE_CONFIG_COLLECTION}/${CARD_STATE_DOC_ID}`;
  const docRef = doc(db, SITE_CONFIG_COLLECTION, CARD_STATE_DOC_ID);

  return onSnapshot(
    docRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onData(DEFAULT_CARD_CONFIG);
        return;
      }
      onData(sanitizeCardConfigFromDoc(snapshot.data() as Record<string, unknown>));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeToTransactions(
  onData: (transactions: DemoTransactionRecord[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const path = TRANSACTIONS_COLLECTION;
  const colRef = collection(db, TRANSACTIONS_COLLECTION);

  return onSnapshot(
    colRef,
    (snapshot) => {
      const items: DemoTransactionRecord[] = [];
      snapshot.forEach((docSnap) => {
        const parsed = sanitizeTransactionFromDoc(
          docSnap.id,
          docSnap.data() as Record<string, unknown>
        );
        if (parsed) {
          items.push(parsed);
        }
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function saveCardConfigToFirestore(
  config: CardConfigState
): Promise<void> {
  const sanitizedLimits: PurchaseLimitConfig[] = LIMIT_TIER_IDS.map((id, index) => {
    const item = config.purchaseLimits[index];
    return {
      id,
      label: LIMIT_TIER_LABELS[id],
      amount: roundCurrency(Math.max(0, Number(item?.amount ?? 0))),
      isAllowed: Boolean(item?.isAllowed),
    };
  });

  const normalized: CardConfigState = {
    displayMode: config.displayMode,
    initialBalance: roundCurrency(Math.max(0, Number(config.initialBalance))),
    purchaseLimits: sanitizedLimits,
    activeLimitId: config.activeLimitId,
  };

  const validationError = validateCardConfigDraft(normalized);
  if (validationError) {
    throw new Error(validationError);
  }

  const user = auth.currentUser;
  if (!user) {
    throw new Error('يجب تسجيل الدخول كمسؤول أولاً لحفظ الإعدادات.');
  }

  const path = `${SITE_CONFIG_COLLECTION}/${CARD_STATE_DOC_ID}`;
  try {
    await setDoc(doc(db, SITE_CONFIG_COLLECTION, CARD_STATE_DOC_ID), {
      displayMode: normalized.displayMode,
      initialBalance: normalized.initialBalance,
      purchaseLimits: normalized.purchaseLimits,
      activeLimitId: normalized.activeLimitId,
      updatedAt: serverTimestamp(),
      updatedBy: user.uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createTransactionInFirestore(
  input: DemoTransactionInput
): Promise<void> {
  const sanitized: DemoTransactionInput = {
    amount: roundCurrency(Number(input.amount)),
    merchant: input.merchant.trim().slice(0, 120),
    date: input.date.trim(),
    time: input.time.trim(),
    type: input.type,
  };

  const validationError = validateTransactionDraft(sanitized);
  if (validationError) {
    throw new Error(validationError);
  }

  const user = auth.currentUser;
  if (!user) {
    throw new Error('يجب تسجيل الدخول كمسؤول أولاً لإضافة العمليات.');
  }

  const path = TRANSACTIONS_COLLECTION;
  try {
    await addDoc(collection(db, TRANSACTIONS_COLLECTION), {
      ...sanitized,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      createdBy: user.uid,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateTransactionInFirestore(
  transactionId: string,
  input: DemoTransactionInput
): Promise<void> {
  const sanitized: DemoTransactionInput = {
    amount: roundCurrency(Number(input.amount)),
    merchant: input.merchant.trim().slice(0, 120),
    date: input.date.trim(),
    time: input.time.trim(),
    type: input.type,
  };

  const validationError = validateTransactionDraft(sanitized);
  if (validationError) {
    throw new Error(validationError);
  }

  const user = auth.currentUser;
  if (!user) {
    throw new Error('يجب تسجيل الدخول كمسؤول أولاً لتعديل العمليات.');
  }

  const path = `${TRANSACTIONS_COLLECTION}/${transactionId}`;
  try {
    await updateDoc(doc(db, TRANSACTIONS_COLLECTION, transactionId), {
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTransactionInFirestore(
  transactionId: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('يجب تسجيل الدخول كمسؤول أولاً لحذف العمليات.');
  }

  const path = `${TRANSACTIONS_COLLECTION}/${transactionId}`;
  try {
    await deleteDoc(doc(db, TRANSACTIONS_COLLECTION, transactionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
