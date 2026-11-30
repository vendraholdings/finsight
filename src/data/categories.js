export const EXPENSE_CATEGORIES = [
  { name: 'Food', emoji: '🍜' },
  { name: 'Transport', emoji: '🚇' },
  { name: 'Shopping', emoji: '🛍️' },
  { name: 'Bills', emoji: '📄' },
  { name: 'Fun', emoji: '🎮' },
  { name: 'Health', emoji: '💊' },
  { name: 'Other', emoji: '📦' },
];

export const INCOME_CATEGORIES = [
  { name: 'Salary', emoji: '💼' },
  { name: 'Allowance', emoji: '🧧' },
  { name: 'Side Hustle', emoji: '🚀' },
  { name: 'Other income', emoji: '💵' },
];

export function categoryEmoji(name) {
  const all = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  const match = all.find((c) => c.name === name);
  return match ? match.emoji : '📦';
}

// "When did this happen?" quick choices.
export const DATE_CHOICES = [
  { label: 'Today', daysAgo: 0 },
  { label: 'Yesterday', daysAgo: 1 },
  { label: '2 days ago', daysAgo: 2 },
  { label: '3 days ago', daysAgo: 3 },
  { label: '5 days ago', daysAgo: 5 },
  { label: '1 week ago', daysAgo: 7 },
];
