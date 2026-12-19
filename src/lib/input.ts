// Turns what people type on a phone into what is stored: Arabic digits, spaces, «ج.م» and country codes.

export function westernDigits(value: string): string {
  return value.replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x6f0));
}

/** One form for every way of writing a number. Egyptian ones become 01…, others keep their country code. */
export function phoneKey(value: string): string {
  const digits = westernDigits(value).replace(/\D/g, '').replace(/^00/, '');
  const egyptian = digits.match(/^(?:20|0)?(1\d{9})$/);
  return egyptian ? `0${egyptian[1]}` : digits;
}

/** With the country code and nothing else, the way wa.me wants it. */
export function waNumber(value: string): string {
  return phoneKey(value).replace(/^0(?=1\d{9}$)/, '20');
}

export function phoneDisplay(number: string): string {
  return `+${number.replace(/^20(\d{2})(\d{8})$/, '20 $1 $2')}`;
}

const MAX_POUNDS = 1_000_000;

/** Piastres. `null` for an empty box (price on WhatsApp), `undefined` for something that is not a price. */
export function parsePounds(value: string): number | null | undefined {
  const typed = westernDigits(value).replace(/ج(\.?م\.?)?|[\s,٬]/g, '').replace('٫', '.');
  if (!typed) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(typed)) return undefined;
  const pounds = Number(typed);
  return pounds > 0 && pounds <= MAX_POUNDS ? Math.round(pounds * 100) : undefined;
}
