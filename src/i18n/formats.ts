import type { Formats } from 'next-intl';

// All dates and times are shown in UAE time.
export const TIME_ZONE = 'Asia/Dubai';

// Named presets. Always format through these (format.number(x, 'aed'),
// format.dateTime(d, 'long'), or {value, number, integer} in messages) so
// every locale uses Western digits (confirmed decision, Sprint 08).
export const formats = {
  dateTime: {
    short: { day: 'numeric', month: 'short', year: 'numeric', numberingSystem: 'latn' },
    long: { day: 'numeric', month: 'long', year: 'numeric', numberingSystem: 'latn' },
    time: { hour: 'numeric', minute: '2-digit', numberingSystem: 'latn' },
  },
  number: {
    integer: { maximumFractionDigits: 0, numberingSystem: 'latn' },
    aed: { style: 'currency', currency: 'AED', numberingSystem: 'latn' },
    compact: { notation: 'compact', numberingSystem: 'latn' },
  },
} satisfies Formats;
