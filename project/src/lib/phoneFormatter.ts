export function formatPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, '');

  const limitedDigits = digits.slice(0, 10);

  if (limitedDigits.length === 0) {
    return '';
  }

  if (limitedDigits.length <= 3) {
    return `(${limitedDigits}`;
  }

  if (limitedDigits.length <= 6) {
    return `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3)}`;
  }

  return `(${limitedDigits.slice(0, 3)}) ${limitedDigits.slice(3, 6)}-${limitedDigits.slice(6)}`;
}
