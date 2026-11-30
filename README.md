# FinSight

An expense and income manager with on-device analysis. Built with React Native + Expo for CA1, styled in the Vendra Holdings design language.

## Features

- Log expenses and income with categories, amounts and dates
- Tap a transaction to edit it, long-press to delete it (delete asks for confirmation)
- Biometric lock screen (Face ID / fingerprint) before the ledger opens
- Ledger persists on-device between launches (AsyncStorage)
- **Analysis** — one tap computes, locally:
  - Financial health score (0–100): Strong / Stable / Caution / At Risk
  - Factual insight cards: savings rate vs the 20% guideline, top spending category, largest outflow
  - 30-day spend projection via least-squares linear regression
  - **CPF Projection**: employee 20% / employer 17% contributions from your monthly income rate, take-home, and the OA/SA/MA allocation (2026 rates, $8,000 OW ceiling)
  - Allocation bars and a 7-day spending chart
- Institutional UI: ivory surfaces, charcoal ink, bronze accents, serif display headings, monochrome Ionicons, frosted-glass action bar, haptic feedback
- Motion throughout: count-up balance and score, staggered list entrance, growing charts, modal sheet transitions

No accounts, no cloud, no API keys.

## Screens

1. **Lock** — biometric gate with the VH monogram. Skips automatically on devices without biometrics.
2. **Home** — gradient balance card, income/expense totals, and a grouped FlatList of activity. Actions float in a frosted-glass bar: *New Transaction* and *Run Analysis*.
3. **Add / Edit Transaction** — slides up as a modal sheet: expense/income segmented control, amount and name inputs, category chips, date chips. Edit mode adds *Delete*.
4. **Analysis** — brief local computation, then results reveal in sequence: health score, insight cards, CPF projection, allocation, 7-day chart.

## How the analysis works

Everything lives in `src/logic/` as pure functions:

- **Forecast** (`insights.js`) — daily spending is bucketed and accumulated; a least-squares regression line through the cumulative totals gives a $/day trend, projected 30 days.
- **Health score** — 60 points for savings rate (40%+ retained = full marks), 20 for spending diversification, 20 for whether the projected pace fits the monthly income rate.
- **CPF** (`cpf.js`) — contribution rates and OA/SA/MA allocation for age ≤ 35 per CPF Board, applied to the ledger's 30-day income rate with the Ordinary Wage ceiling.
- **Insight cards** — rule-based templates filled with computed figures; tone (good/warn/bad) drives the card colour.

Deterministic, explainable, offline.

## How to run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (Android/iOS), or press `a` / `i` for an emulator.

## Project structure

```
App.js                            navigation stack (Lock → Home, modal Add, Analysis)
src/theme.js                      brand palette, type, radii, shadows
src/data/categories.js            categories (Ionicons names) + date choices
src/logic/insights.js             totals, regression forecast, health score, insight cards
src/logic/cpf.js                  CPF contribution and allocation math
src/context/LedgerContext.js      transaction state + AsyncStorage persistence
src/components/TransactionCard.js grouped list row
src/components/FadeIn.js          mount animation wrapper
src/screens/LockScreen.js         biometric gate
src/screens/HomeScreen.js         balance card, FlatList, glass action bar
src/screens/AddTransactionScreen.js  add/edit/delete form (modal)
src/screens/InsightsScreen.js     analysis results, CPF panel, charts
```

Educational prototype — not financial advice.
