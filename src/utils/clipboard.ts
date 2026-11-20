import type { CardDetailField, CardFieldId } from '../data/virtualCard';

export interface CopyOutcome {
  ok: boolean;
  method: 'clipboard-api' | 'exec-command' | 'failed';
  errorReason?: 'empty-value' | 'unavailable';
}

export interface ClipboardAdapter {
  writeText?: (text: string) => Promise<void>;
  fallbackCopy?: (text: string) => boolean;
}

export function getCopyValueById(
  fields: readonly CardDetailField[],
  fieldId: CardFieldId
): string | null {
  const match = fields.find((field) => field.id === fieldId);
  return match ? match.copyValue : null;
}

export function formatCopiedBannerText(fieldLabel: string): string {
  return `تم النسخ بنجاح · ${fieldLabel}`;
}

function defaultExecCommandCopy(text: string): boolean {
  if (typeof document === 'undefined' || !document.body) {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.opacity = '0';

  document.body.appendChild(textarea);
  const selection = document.getSelection();
  const previousRange =
    selection && selection.rangeCount > 0 ? selection.getRangeAt(0) : null;

  textarea.focus();
  textarea.select();
  textarea.setSelectionRange(0, text.length);

  let copied = false;
  try {
    copied = document.execCommand('copy');
  } catch {
    copied = false;
  }

  document.body.removeChild(textarea);

  if (previousRange && selection) {
    selection.removeAllRanges();
    selection.addRange(previousRange);
  }

  return copied;
}

export async function copyTextWithFallback(
  text: string,
  adapter?: ClipboardAdapter
): Promise<CopyOutcome> {
  if (!text) {
    return {
      ok: false,
      method: 'failed',
      errorReason: 'empty-value',
    };
  }

  const writeText =
    adapter?.writeText ??
    (typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
      ? (value: string) => navigator.clipboard.writeText(value)
      : undefined);

  if (writeText) {
    try {
      await writeText(text);
      return { ok: true, method: 'clipboard-api' };
    } catch {
      // Fall through to execCommand fallback when Clipboard API is blocked (e.g. iframe policy)
    }
  }

  const fallbackCopy = adapter?.fallbackCopy ?? defaultExecCommandCopy;
  try {
    const didCopy = fallbackCopy(text);
    if (didCopy) {
      return { ok: true, method: 'exec-command' };
    }
  } catch {
    // Graceful failure handled below
  }

  return {
    ok: false,
    method: 'failed',
    errorReason: 'unavailable',
  };
}
