export type BottomDisplayMode = 'apple_pay_add' | 'apple_pay_status';

export type TransactionType = 'purchase' | 'deposit';

export type PurchaseLimitTierId =
  | 'limit_1'
  | 'limit_2'
  | 'limit_3'
  | 'limit_4'
  | 'limit_5';

export interface PurchaseLimitConfig {
  id: PurchaseLimitTierId;
  label: string;
  amount: number;
  isAllowed: boolean;
}

export interface CardConfigState {
  displayMode: BottomDisplayMode;
  initialBalance: number;
  purchaseLimits: readonly PurchaseLimitConfig[];
  activeLimitId: PurchaseLimitTierId;
}

export interface DemoTransactionInput {
  amount: number;
  merchant: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  type: TransactionType;
}

export interface DemoTransactionRecord extends DemoTransactionInput {
  id: string;
  createdAtMs?: number;
}

export interface ComputedTransaction extends DemoTransactionRecord {
  balanceAfter: number;
}

export interface LedgerResult {
  totalBalance: number;
  transactionsNewestFirst: ComputedTransaction[];
}

export const LIMIT_TIER_IDS: readonly PurchaseLimitTierId[] = [
  'limit_1',
  'limit_2',
  'limit_3',
  'limit_4',
  'limit_5',
] as const;

export const LIMIT_TIER_LABELS: Record<PurchaseLimitTierId, string> = {
  limit_1: 'الحد الأول',
  limit_2: 'الحد الثاني',
  limit_3: 'الحد الثالث',
  limit_4: 'الحد الرابع',
  limit_5: 'الحد الخامس',
};

export const DEFAULT_CARD_CONFIG: CardConfigState = {
  displayMode: 'apple_pay_add',
  initialBalance: 182474.64,
  purchaseLimits: [
    { id: 'limit_1', label: 'الحد الأول', amount: 10, isAllowed: true },
    { id: 'limit_2', label: 'الحد الثاني', amount: 100, isAllowed: false },
    { id: 'limit_3', label: 'الحد الثالث', amount: 200, isAllowed: false },
    { id: 'limit_4', label: 'الحد الرابع', amount: 300, isAllowed: false },
    { id: 'limit_5', label: 'الحد الخامس', amount: 500, isAllowed: false },
  ],
  activeLimitId: 'limit_1',
};

const ARABIC_MONTHS: readonly string[] = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatCurrencyAmount(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  return safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatArabicTransactionDateTime(
  date: string,
  time: string
): string {
  const dateParts = date.split('-').map(Number);
  const timeParts = time.split(':').map(Number);

  if (
    dateParts.length !== 3 ||
    dateParts.some((part) => !Number.isFinite(part)) ||
    timeParts.length !== 2 ||
    timeParts.some((part) => !Number.isFinite(part))
  ) {
    return `${date} • ${time}`;
  }

  const [year, month, day] = dateParts;
  const [hour24, minute] = timeParts;

  const monthName = ARABIC_MONTHS[month - 1] ?? String(month);
  const period = hour24 >= 12 ? 'م' : 'ص';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const minuteStr = String(minute).padStart(2, '0');

  return `${day} ${monthName} ${year} • ${hour12}:${minuteStr} ${period}`;
}

function compareTransactionsChronologically(
  a: DemoTransactionRecord,
  b: DemoTransactionRecord
): number {
  const dateTimeA = `${a.date}T${a.time}`;
  const dateTimeB = `${b.date}T${b.time}`;
  if (dateTimeA < dateTimeB) return -1;
  if (dateTimeA > dateTimeB) return 1;

  const createdA = a.createdAtMs ?? 0;
  const createdB = b.createdAtMs ?? 0;
  if (createdA !== createdB) return createdA - createdB;

  return a.id.localeCompare(b.id);
}

export function computeLedger(
  initialBalance: number,
  transactions: readonly DemoTransactionRecord[]
): LedgerResult {
  const safeInitial = Number.isFinite(initialBalance)
    ? roundCurrency(initialBalance)
    : 0;

  const chronological = [...transactions].sort(compareTransactionsChronologically);

  let runningBalance = safeInitial;
  const computedChronological: ComputedTransaction[] = chronological.map(
    (tx) => {
      const amount = Number.isFinite(tx.amount) ? roundCurrency(tx.amount) : 0;
      if (tx.type === 'deposit') {
        runningBalance = roundCurrency(runningBalance + amount);
      } else {
        runningBalance = roundCurrency(runningBalance - amount);
      }

      return {
        ...tx,
        amount,
        balanceAfter: runningBalance,
      };
    }
  );

  return {
    totalBalance: runningBalance,
    transactionsNewestFirst: [...computedChronological].reverse(),
  };
}

export function validateTransactionDraft(
  input: DemoTransactionInput
): string | null {
  if (!Number.isFinite(input.amount) || input.amount <= 0 || input.amount > 100000000) {
    return 'يرجى إدخال مبلغ عملية صحيح أكبر من الصفر.';
  }

  const merchant = input.merchant.trim();
  if (merchant.length === 0 || merchant.length > 120) {
    return 'يرجى إدخال اسم المتجر أو الموقع الإلكتروني (حتى 120 حرفاً).';
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date)) {
    return 'يرجى اختيار تاريخ عملية صحيح.';
  }

  if (!/^\d{2}:\d{2}$/.test(input.time)) {
    return 'يرجى تحديد وقت العملية بالساعة والدقيقة.';
  }

  if (input.type !== 'purchase' && input.type !== 'deposit') {
    return 'يرجى اختيار نوع العملية (شراء أو إضافة).';
  }

  return null;
}

export function validateCardConfigDraft(config: CardConfigState): string | null {
  if (config.displayMode !== 'apple_pay_add' && config.displayMode !== 'apple_pay_status') {
    return 'وضع عرض البطاقة غير صالح.';
  }

  if (
    !Number.isFinite(config.initialBalance) ||
    config.initialBalance < 0 ||
    config.initialBalance > 1000000000
  ) {
    return 'يرجى إدخال رصيد ابتدائي صحيح غير سالب.';
  }

  if (config.purchaseLimits.length !== 5) {
    return 'يجب أن تتكون حدود الشراء من خمسة حدود مستقلة.';
  }

  for (const limit of config.purchaseLimits) {
    if (!Number.isFinite(limit.amount) || limit.amount < 0 || limit.amount > 1000000) {
      return `يرجى إدخال مبلغ صحيح للحد: ${limit.label}`;
    }
  }

  const activeLimit = config.purchaseLimits.find(
    (item) => item.id === config.activeLimitId
  );

  if (!activeLimit || !activeLimit.isAllowed) {
    return 'يجب تعيين حد يومي حالي واحد فقط من ضمن الحدود المسموح بها.';
  }

  return null;
}
