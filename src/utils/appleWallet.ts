import { APPLE_WALLET_SECTION_COPY } from '../data/virtualCard';

export function buildAppleWalletDescriptionText(): string {
  return `${APPLE_WALLET_SECTION_COPY.descriptionPrefix}${APPLE_WALLET_SECTION_COPY.applePayName}${APPLE_WALLET_SECTION_COPY.descriptionMiddle}${APPLE_WALLET_SECTION_COPY.appleWalletName}${APPLE_WALLET_SECTION_COPY.descriptionSuffix}`;
}
