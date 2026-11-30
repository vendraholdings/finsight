# FinSight

An expense & income manager with an on-device AI insights engine. Built with React Native + Expo for CA1.

## Features

- Log expenses and income with categories, amounts and dates
- Tap a transaction to edit it, long-press to delete it (both with confirmation on delete)
- Live balance with income/expense totals on the home screen
- **AI Insights** — one tap analyses your whole ledger on-device:
  - Financial health score (0–100) with a grade
  - Natural-language insight cards (savings rate, top spending category, biggest purchase)
  - 30-day spend forecast using least-squares linear regression
  - Category breakdown bars and a last-7-days spending chart
- Institutional design language (warm ivory, charcoal ink, bronze accents, serif display headings), haptic feedback, no accounts, no cloud, no API keys — everything runs on your phone

## Screens

1. **Home** — balance hero, income/expense pills, and a FlatList of all transactions. Tap a row to edit it. Two buttons: *Add transaction* and *Generate AI insights*.
2. **Add / Edit Transaction** — expense↔income toggle, amount and name inputs, category chips (Food, Transport, Shopping, Bills, Fun, Health / Salary, Allowance, Side Hustle), and "when" chips (Today … 1 week ago). Edit mode adds a *Delete* button with a confirmation alert.
3. **AI Insights** — a brief "Analyzing your ledger…" animation, then results reveal with a staggered fade-in: health score card, insight cards, category bars, 7-day chart.

## How the AI works

All of it lives in `src/logic/insights.js` as pure functions:

- **Forecast** — daily spending is bucketed and accumulated, then a least-squares regression line is fitted through the cumulative totals. Its slope is your $/day trend, projected 30 days ahead.
- **Health score** — 60 points for savings rate (keeping 40%+ of income = full marks), 20 points for spending diversification (one category dominating costs points), 20 points for whether your forecast pace fits inside your income.
- **Insight cards** — rule-based templates filled with computed numbers, e.g. the engine compares your savings rate against the 20% rule of thumb and picks a tone (good / warn / bad) that colours the card.

No network calls — it's deterministic, explainable and instant.

## How to run

```bash
npm install
npx expo start
```

Scan the QR code with the Expo Go app (Android/iOS), or press `a` / `i` for an emulator.

## Project structure

```
App.js                          navigation stack + providers
src/theme.js                    colors, radii, spacing
src/data/categories.js          category + date-choice data
src/logic/insights.js           the AI engine (pure functions)
src/context/LedgerContext.js    transaction state (add/update/remove)
src/components/TransactionCard.js
src/screens/HomeScreen.js       FlatList + balance + action buttons
src/screens/AddTransactionScreen.js  add/edit/delete form
src/screens/InsightsScreen.js   analysis + animated results
```

Educational prototype — not financial advice.
