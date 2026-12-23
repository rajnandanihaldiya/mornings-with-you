import { LETTERS_PART_1 } from './lettersPart1.js';
import { LETTERS_PART_2 } from './lettersPart2.js';
import { LETTERS_PART_3 } from './lettersPart3.js';

export const TOTAL_DAYS = 365;
export const START_DATE_ISO = '2026-12-25';
export const END_DATE_ISO = '2027-12-24';

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function formatDateLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS_SHORT[m - 1]} ${y}`;
}

function makeExcerpt(quote) {
  const trimmed = quote.trim();
  if (trimmed.length <= 44) return `“${trimmed}”`;
  return `“${trimmed.slice(0, 41).trimEnd()}…”`;
}

const RAW_ENTRIES = [...LETTERS_PART_1, ...LETTERS_PART_2, ...LETTERS_PART_3];

export const ALL_LETTERS = RAW_ENTRIES.map((entry, idx) => {
  const [date, theme, quote, author, body, signoff] = entry;
  const day = idx + 1;
  const padded = String(day).padStart(3, '0');
  const dateLabel = formatDateLabel(date);

  return {
    id: `day-${padded}`,
    day,
    date,
    dateLabel,
    theme,
    numberLabel: `No. ${padded}`,
    title: dateLabel,
    salutation: 'My love,',
    quote: `“${quote}”`,
    author: author || null,
    excerpt: makeExcerpt(quote),
    body,
    signoff,
  };
});

export const FINAL_LETTER = {
  ...ALL_LETTERS[ALL_LETTERS.length - 1],
  closingLine: 'Keep dreaming. Keep growing. Keep loving. You are loved, sweetheart. ❤️',
};

export const MILESTONES = [
  { day: 1, title: 'The first letter' },
  { day: 7, title: 'A whole week' },
  { day: 30, title: 'A month of mornings' },
  { day: 100, title: 'One hundred letters' },
  { day: 365, title: 'The last letter' },
];

/**
 * Returns the 1-indexed day number (1..365) based on local calendar date.
 * Before 25 Dec 2026 returns 1 (with `isBeforeStart: true`) so Day 1 is viewable.
 */
export function getScheduleInfo(now = new Date()) {
  const start = new Date(2026, 11, 25); // 25 Dec 2026 local midnight
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor((today.getTime() - start.getTime()) / 86400000);

  if (diffDays < 0) {
    return {
      currentDay: 1,
      unlockedCount: 1,
      isBeforeStart: true,
      isComplete: false,
      daysUntilStart: Math.abs(diffDays),
    };
  }

  if (diffDays >= TOTAL_DAYS - 1) {
    return {
      currentDay: TOTAL_DAYS,
      unlockedCount: TOTAL_DAYS,
      isBeforeStart: false,
      isComplete: true,
      daysUntilStart: 0,
    };
  }

  return {
    currentDay: diffDays + 1,
    unlockedCount: diffDays + 1,
    isBeforeStart: false,
    isComplete: false,
    daysUntilStart: 0,
  };
}
