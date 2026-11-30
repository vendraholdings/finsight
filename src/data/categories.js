// Categories use Ionicons names (monochrome, institutional) — no emojis.
export const EXPENSE_CATEGORIES = [
  { name: 'Food', icon: 'restaurant-outline' },
  { name: 'Transport', icon: 'train-outline' },
  { name: 'Shopping', icon: 'bag-handle-outline' },
  { name: 'Bills', icon: 'document-text-outline' },
  { name: 'Fun', icon: 'game-controller-outline' },
  { name: 'Health', icon: 'medkit-outline' },
  { name: 'Other', icon: 'cube-outline' },
];

export const INCOME_CATEGORIES = [
  { name: 'Salary', icon: 'briefcase-outline' },
  { name: 'Allowance', icon: 'gift-outline' },
  { name: 'Side Hustle', icon: 'rocket-outline' },
  { name: 'Other income', icon: 'cash-outline' },
];

export function categoryIcon(name) {
  const all = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];
  const match = all.find((c) => c.name === name);
  return match ? match.icon : 'cube-outline';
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
