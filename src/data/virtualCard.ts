export type CardFieldId = 'holderName' | 'cardNumber' | 'expiryDate' | 'cvv';

export interface CardDetailField {
  id: CardFieldId;
  label: string;
  displayValue: string;
  copyValue: string;
  copyButtonAriaLabel: string;
  isMonospace?: boolean;
  isFullWidth?: boolean;
}

export const VIRTUAL_CARD_IMAGE_SRC =
  '/assets/aistudio/5F7B74B6-7366-4585-A786-9CB5549C9726_b9426f08.png';

export const VIRTUAL_CARD_IMAGE_ALT =
  'بطاقة مدى الإنماء الذهبية الافتراضية من مصرف الإنماء';

export const VIRTUAL_CARD_DEMO_NOTICE = 'مصرفية الإنماء الذهبية لعملاء التميز';

export const ALINMA_GOLD_HEADER_LOGO_SRC =
  '/assets/aistudio/_________________d7068b64.png';

export const VIRTUAL_CARD_FIELDS: readonly CardDetailField[] = [
  {
    id: 'holderName',
    label: 'اسم حامل البطاقة',
    displayValue: 'HOOS',
    copyValue: 'HOOS',
    copyButtonAriaLabel: 'نسخ اسم حامل البطاقة',
    isMonospace: false,
    isFullWidth: true,
  },
  {
    id: 'cardNumber',
    label: 'رقم البطاقة',
    displayValue: '4286 7120 1217 5201',
    copyValue: '4286712012175201',
    copyButtonAriaLabel: 'نسخ رقم البطاقة',
    isMonospace: true,
    isFullWidth: true,
  },
  {
    id: 'expiryDate',
    label: 'تاريخ الانتهاء',
    displayValue: '12/30',
    copyValue: '12/30',
    copyButtonAriaLabel: 'نسخ تاريخ الانتهاء',
    isMonospace: true,
    isFullWidth: false,
  },
  {
    id: 'cvv',
    label: 'رمز التحقق CVV',
    displayValue: '377',
    copyValue: '377',
    copyButtonAriaLabel: 'نسخ رمز التحقق CVV',
    isMonospace: true,
    isFullWidth: false,
  },
] as const;

export const APPLE_PAY_BADGE_SRC =
  '/assets/aistudio/422F56CC-A20C-485D-B85B-6AC22FF1704D_7fd6552e.png';

export const APPLE_PAY_BADGE_ALT = 'Add to Apple Wallet';

export const APPLE_PAY_COPY = {
  title: 'إضافة البطاقة إلى محفظة Apple Pay',
  description:
    'لإضافة البطاقة إلى محفظة Apple Pay، يُرجى نسخ بيانات البطاقة الموضحة أعلاه وإدخالها في الحقول المخصصة داخل تطبيق Apple Wallet، ثم اتباع التعليمات لإتمام عملية الإضافة، وفقاً لمتطلبات التحقق والاعتماد من البنك المُصدر للبطاقة.',
} as const;
