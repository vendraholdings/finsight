// FinSight's on-device "AI": pure functions, no React imports.
// Rule-based natural-language insight generation + least-squares spend forecasting.

import { categoryEmoji } from '../data/categories';

const DAY = 864e5;

function clamp01(x) {
  return Math.min(1, Math.max(0, x));
}

/** Income, expense and balance across all transactions. */
export function totals(txns) {
  let income = 0;
  let expense = 0;
  for (const t of txns) {
    if (t.type === 'income') income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, balance: income - expense };
}

/** Expense totals per category, sorted largest first, with share of all spending. */
export function categoryBreakdown(txns) {
  const map = {};
  for (const t of txns) {
    if (t.type !== 'expense') continue;
    map[t.category] = (map[t.category] || 0) + t.amount;
  }
  const total = Object.values(map).reduce((a, b) => a + b, 0);
  return Object.entries(map)
    .map(([category, amount]) => ({
      category,
      amount,
      share: total > 0 ? amount / total : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
}

/**
 * Least-squares linear regression on cumulative daily spend.
 * Returns the fitted $/day trend and a 30-day projection.
 */
export function spendForecast(txns, now = Date.now()) {
  const expenses = txns.filter((t) => t.type === 'expense');
  if (expenses.length === 0) return { perDay: 0, next30: 0 };

  const first = Math.min(...expenses.map((t) => t.timestamp));
  const days = Math.max(1, Math.ceil((now - first) / DAY));

  // Bucket spend by day, then accumulate.
  const daily = new Array(days).fill(0);
  for (const t of expenses) {
    const idx = Math.min(days - 1, Math.max(0, Math.floor((t.timestamp - first) / DAY)));
    daily[idx] += t.amount;
  }
  const cumulative = [];
  let run = 0;
  for (const v of daily) {
    run += v;
    cumulative.push(run);
  }

  const n = cumulative.length;
  if (n === 1) return { perDay: cumulative[0], next30: cumulative[0] * 30 };

  // slope of least-squares fit y = a + bx
  const xMean = (n - 1) / 2;
  const yMean = cumulative.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let x = 0; x < n; x += 1) {
    num += (x - xMean) * (cumulative[x] - yMean);
    den += (x - xMean) ** 2;
  }
  const perDay = Math.max(0, num / den);
  return { perDay, next30: perDay * 30 };
}

/** Income scaled to a 30-day rate over the ledger's observed span. */
export function monthlyIncome(txns, now = Date.now()) {
  const { income } = totals(txns);
  if (income <= 0 || txns.length === 0) return 0;
  const first = Math.min(...txns.map((t) => t.timestamp));
  const spanDays = Math.max(1, (now - first) / DAY);
  return (income / spanDays) * 30;
}

/**
 * Financial health score, 0–100.
 *  - 60 pts: savings rate (40%+ of income kept = full marks)
 *  - 20 pts: spending diversification (penalises one category dominating)
 *  - 20 pts: forecast pace vs income
 */
export function healthScore(txns, now = Date.now()) {
  if (txns.length === 0) return { score: null, label: 'No data', tone: 'info' };
  const { income, expense } = totals(txns);
  const cats = categoryBreakdown(txns);
  const { next30 } = spendForecast(txns, now);

  let score = 0;
  const savingsRate = income > 0 ? (income - expense) / income : 0;
  score += clamp01(savingsRate / 0.4) * 60;

  const topShare = cats.length > 0 ? cats[0].share : 0;
  score += (1 - clamp01((topShare - 0.4) / 0.6)) * 20;

  const income30 = monthlyIncome(txns, now);
  if (next30 <= 0) score += 20;
  else if (income30 <= 0) score += 5;
  else score += clamp01(income30 / next30) * 20;

  score = Math.round(Math.min(100, Math.max(0, score)));
  let label = 'At risk';
  let tone = 'bad';
  if (score >= 80) { label = 'Excellent'; tone = 'good'; }
  else if (score >= 60) { label = 'Healthy'; tone = 'good'; }
  else if (score >= 40) { label = 'Watch it'; tone = 'warn'; }
  return { score, label, tone };
}

/** Expense total per day for the last 7 calendar days (oldest first). */
export function last7Days(txns, now = Date.now()) {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const out = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now - i * DAY);
    d.setHours(0, 0, 0, 0);
    const start = d.getTime();
    const end = start + DAY;
    let amount = 0;
    for (const t of txns) {
      if (t.type === 'expense' && t.timestamp >= start && t.timestamp < end) {
        amount += t.amount;
      }
    }
    out.push({ label: i === 0 ? 'Today' : names[d.getDay()], amount });
  }
  return out;
}

/** Natural-language insight cards: { emoji, tone: good|warn|bad|info, title, body }. */
export function generateInsights(txns, now = Date.now()) {
  const { income, expense, balance } = totals(txns);
  const cats = categoryBreakdown(txns);
  const { next30 } = spendForecast(txns, now);
  const expenses = txns.filter((t) => t.type === 'expense');
  const out = [];

  if (expenses.length === 0) {
    out.push({
      emoji: '🪄',
      tone: 'info',
      title: 'Clean slate',
      body: 'No expenses logged yet. Add a few and the insight engine will start finding patterns.',
    });
    return out;
  }

  if (income > 0) {
    const rate = balance / income;
    if (rate >= 0.2) {
      out.push({
        emoji: '🛡️',
        tone: 'good',
        title: `Saving ${Math.round(rate * 100)}% of income`,
        body: `You keep ${formatMoney(balance)} of the ${formatMoney(income)} you earned — above the 20% rule of thumb.`,
      });
    } else if (rate >= 0) {
      out.push({
        emoji: '⚠️',
        tone: 'warn',
        title: 'Thin savings margin',
        body: `Only ${Math.round(rate * 100)}% of income survives your spending. The 20% rule of thumb says aim higher.`,
      });
    } else {
      out.push({
        emoji: '🚨',
        tone: 'bad',
        title: 'Spending beats income',
        body: `You spent ${formatMoney(expense)} but earned ${formatMoney(income)}. You are ${formatMoney(-balance)} in the red.`,
      });
    }
  }

  const top = cats[0];
  if (top) {
    out.push({
      emoji: categoryEmoji(top.category),
      tone: top.share >= 0.4 ? 'warn' : 'info',
      title: `${top.category} leads your spending`,
      body: `${formatMoney(top.amount)} — ${Math.round(top.share * 100)}% of all expenses${
        top.share >= 0.4 ? '. A lot of eggs in one basket.' : '.'
      }`,
    });
  }

  if (next30 > 0) {
    const income30 = monthlyIncome(txns, now);
    const vsIncome =
      income30 > 0
        ? ` That's ${Math.round((next30 / income30) * 100)}% of your monthly income rate.`
        : '';
    let tone = 'good';
    if (income30 > 0 && next30 > income30) tone = 'bad';
    else if (income30 > 0 && next30 > income30 * 0.8) tone = 'warn';
    out.push({
      emoji: '🔮',
      tone,
      title: `~${formatMoney(next30)} projected over 30 days`,
      body: `Least-squares regression on your daily spend trend.${vsIncome}`,
    });
  }

  const biggest = [...expenses].sort((a, b) => b.amount - a.amount)[0];
  if (biggest && expense > 0) {
    out.push({
      emoji: '💥',
      tone: 'info',
      title: `Biggest single hit: ${biggest.name}`,
      body: `${formatMoney(biggest.amount)} — ${Math.round((biggest.amount / expense) * 100)}% of everything you've spent.`,
    });
  }

  return out;
}

/** "$1,234.56" formatting. */
export function formatMoney(n) {
  const fixed = Math.abs(n).toFixed(2);
  const [int, dec] = fixed.split('.');
  const withCommas = int.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `$${withCommas}.${dec}`;
}

/** "Today" / "Yesterday" / "28 Nov" label for a timestamp. */
export function dateLabel(ts, now = Date.now()) {
  const today = new Date(now);
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  if (ts >= startOfToday) return 'Today';
  if (ts >= startOfToday - DAY) return 'Yesterday';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const d = new Date(ts);
  return `${d.getDate()} ${months[d.getMonth()]}`;
}
