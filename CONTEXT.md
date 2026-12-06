# Budgeting App

A personal finance app for staying on top of your cashflow — knowing how much you earned and spent each week/month, with easy at-a-glance access. The core problem is awareness and ease of access, not enforcing a strict budget. Web first; a native app is planned later. AI-generated spending overviews are a planned _future_ feature (owned by the backend), not part of V1. The backend is the first-party .NET API in `../Budget-tracker-api` (see docs/adr/0013).

## Language

**Period**:
The canonical budgeting cycle the user actively manages. A monthly cycle anchored on the user's `budget_period_start_day` (e.g. the 25th of one month to the 24th of the next), not necessarily the calendar 1st.
_Avoid_: Month (ambiguous with calendar month), cycle

**Recurring Transaction**:
A template for a repeating expense or income (e.g. rent, gym, a paycheck), owned by a Household. Carries a category, a default amount, a kind (expense or income), a frequency (weekly, fortnightly, or monthly), and a First Due Date. Weekly repeats every 7 days from that date, fortnightly every 14 days, and monthly repeats either on a day-of-month (1–28) or on an nth weekday (e.g. last Friday). The server posts each occurrence automatically when it comes Due (see docs/adr/0010). Deactivated rather than deleted when it ends, so its history is retained.
_Avoid_: Subscription (too narrow), bill, standing order, Recurring Expense (the old name, from when it was expenses only)

**First Due Date**:
The first date a Recurring Transaction comes Due. It is the recurrence anchor for weekly and fortnightly cadences (for an nth-weekday rule the server derives it). A past First Due Date is allowed: every missed occurrence is posted when the server next reconciles.
_Avoid_: Anchor day, start date (too vague)

**Recurring Occurrence**:
A single due instance of a Recurring Transaction. Stored only once resolved — as `confirmed` (the server auto-posted it, creating a linked transaction) or `skipped` (undone after posting, or skipped ahead of time).
_Avoid_: Instalment, charge

**Due**:
A _computed_ state (never stored): an active Recurring Transaction with an occurrence on or before today (in the Household's time zone) that has no resolved Occurrence yet. The server posts Due occurrences automatically; the Dashboard's "Recently posted" list shows what it posted.
_Avoid_: Pending, scheduled (no future rows are pre-generated)

**Budget Target**:
A deprecated V1 field retained in storage for future target work, but hidden from active onboarding, settings, dashboard, and reports. The headline outcome signal is Remaining from income, not target adherence.
_Avoid_: Budget limit, spending cap (it does not enforce anything), weekly budget

**Calendar Month**:
A reporting view from the first day of a calendar month to the first day of the next month. It summarizes real dated transactions and is separate from the user's Period.
_Avoid_: Period

**Calendar Week**:
A reporting view from the configured week start day to seven days later, defaulted from locale. It summarizes real dated transactions and is separate from recurring payment cadence.
_Avoid_: Weekly recurrence

**Range**:
A user-chosen arbitrary date span (any start date to any end date) used purely to _view_ spending — an exploratory lens, not a budgeting cycle. Distinct from a Period: a Range is free-form and carries no target, First Due Date, or pass/fail meaning. When a Range is active the Dashboard reports Cashflow over those dates instead of the current Period; with no Range active the Dashboard shows the current Period.
_Avoid_: Period (a Range is not a Period), filter, date filter

**Cashflow**:
The primary input signal: income in vs. expenses out over the selected window. This — together with simple "how much did I spend" awareness — is the app's foundation.
_Avoid_: Balance (implies a running account balance, which we don't track)

**Remaining from income**:
The primary outcome signal for a selected window: income minus expenses. It can be positive, zero, or negative and is derived from real dated transactions.
_Avoid_: Target remaining, balance

**Savings**:
A _derived outcome_, not a tracked transaction. What the user saved in a Period = Remaining from income (income − real expenses). Transfers to a savings account are deliberately NOT recorded — they aren't consumption and the user still holds the money. There is no Savings input category.
_Avoid_: Savings category, savings transaction, savings transfer (none exist as inputs)

**Category**:
A label for grouping transactions (and Recurring Transactions). **System/preset** categories (e.g. Housing, Food) are seeded and shared by everyone; **custom** categories are owned by one Household. **Uncategorized** is the fallback bucket — a transaction with no category (null `category_id`) reads as Uncategorized; deleting a custom category falls its transactions back to it. Each carries a color and a lucide icon name.
_Avoid_: Tag, label (use "category"), folder

**Period Comparison**:
This Period vs. the previous Period, reported as both a percentage change and an absolute amount (e.g. "Food +18% (+$120)"), overall and per category. The payoff of tracking over time; part of V1 (no AI involved).
_Avoid_: Trend, delta (use "comparison")

**Onboarding**:
A one-screen setup gate shown after first signup, before the dashboard is reachable. Required: currency + Period start day. Display name is optional and editable later in Settings. A user is "onboarded" once `onboardingCompletedAt` is set (sign-up leaves it null; completing Onboarding asks the server to stamp it). Display name is optional and is **not** the completion signal.
_Avoid_: Setup wizard, registration (that's auth/signup, a separate step)

**Household**:
The unit that owns ledger data (transactions, categories, recurring templates, reports) — a shared group modelled on a messenger group. Has its own settings (currency, Period start day, time zone) that ignore the user's own preferences. A user can belong to many Households and is given a **Personal household** (a Household of one) at signup, kept separate from any group they later join. UI name: "group". One Household is **active** at a time (chosen in the header) and every ledger screen shows that one. See docs/adr/0012.
_Avoid_: Family, team, workspace, account (an "account" is the login)

**Admin**:
The one member of a Household with full control: rename/delete it, change its settings, remove members, transfer Admin, and change the permission toggles. Exactly one per Household; transferable. If the Admin leaves, the role passes to the longest-standing remaining member.
_Avoid_: Owner (use "Admin"), moderator

**Contributor**:
Any non-Admin member of a Household. Can add and edit entries; what else they may do (edit/delete others' entries, manage categories, invite) is set by the Admin's permission toggles.
_Avoid_: Member (when a role is meant), user

**Dual entry**:
Adding a transaction to several ledgers at once (e.g. Personal household and a group) in one request. It creates one independent copy per ledger; the copies are not linked or synced afterwards.
_Avoid_: Sharing a transaction, syncing

**Household time zone**:
One IANA zone name (e.g. `Pacific/Auckland`) per Household, defaulted from the creator's browser. It is used only to decide what "today" is, so every member and the server-side recurring job agree on the current Period. Every Household has one (it cannot be cleared). Dates stay plain `YYYY-MM-DD` strings (no zone); moments (`createdAt`, etc.) are UTC.
_Avoid_: Local time, UTC day (the UTC date is wrong for hours each day away from UTC)
