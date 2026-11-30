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
  '/assets/aistudio/66481112-E58A-4786-9468-1BBBC7748A4A_06c6827f.png';

export const VIRTUAL_CARD_IMAGE_ALT =
  'بطاقة مدى الإنماء الذهبية الافتراضية من مصرف الإنماء';

export const VIRTUAL_CARD_DEMO_NOTICE = 'مصرفية الإنماء الذهبية لعملاء التميز';

export const ALINMA_GOLD_HEADER_LOGO_SRC = '/assets/aistudio/header-logo.webp';

export const INTRO_VIDEO_SRC = '/assets/aistudio/intro-v2-hd.mp4';

export const VIRTUAL_CARD_FIELDS: readonly CardDetailField[] = [
  {
    id: 'holderName',
    label: 'اسم حامل البطاقة',
    displayValue: 'Osama',
    copyValue: 'Osama',
    copyButtonAriaLabel: 'نسخ اسم حامل البطاقة',
    isMonospace: false,
    isFullWidth: true,
  },
  {
    id: 'cardNumber',
    label: 'رقم البطاقة',
    displayValue: '4286 7120 2708 1246',
    copyValue: '4286712027081246',
    copyButtonAriaLabel: 'نسخ رقم البطاقة',
    isMonospace: true,
    isFullWidth: true,
  },
  {
    id: 'expiryDate',
    label: 'تاريخ الانتهاء',
    displayValue: '10/32',
    copyValue: '10/32',
    copyButtonAriaLabel: 'نسخ تاريخ الانتهاء',
    isMonospace: true,
    isFullWidth: false,
  },
  {
    id: 'cvv',
    label: 'رمز التحقق CVV',
    displayValue: '466',
    copyValue: '466',
    copyButtonAriaLabel: 'نسخ رمز التحقق CVV',
    isMonospace: true,
    isFullWidth: false,
  },
] as const;

export const APPLE_WALLET_SECTION_COPY = {
  buttonText: 'Add to Apple Wallet',
  buttonAriaLabel: 'إضافة البطاقة إلى محفظة Apple Wallet',
  heading: 'إضافة البطاقة إلى محفظة Apple Pay',
  descriptionPrefix: 'لإضافة البطاقة إلى محفظة ',
  applePayName: 'Apple Pay',
  descriptionMiddle:
    '، يُرجى نسخ بيانات البطاقة الموضحة أعلاه وإدخالها في الحقول المخصصة داخل تطبيق ',
  appleWalletName: 'Apple Wallet',
  descriptionSuffix:
    '، ثم اتباع التعليمات لإتمام عملية الإضافة، وفقاً لمتطلبات التحقق والاعتماد من البنك المُصدر للبطاقة.',
  clickedHint:
    'استخدم أزرار النسخ أعلاه لنسخ رقم البطاقة وتاريخ الانتهاء ورمز التحقق وإدخالها في تطبيق Apple Wallet.',
} as const;
