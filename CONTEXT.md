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
A deprecated V1 field retained in storage for future target work (not reused by Goal), but hidden from active onboarding, settings, dashboard, and reports. The headline outcome signal is Remaining from income, not target adherence.
_Avoid_: Budget limit, spending cap (it does not enforce anything), weekly budget

**Goal**:
A user's promise to keep their own spending under a limit for one Goal Window, with a Reward to buy if they manage it. It belongs to the user, not to a group, and measures every expense in their Personal household (auto-posted recurring ones included, income ignored), in that household's currency. A Goal covers a single Goal Window and doesn't roll forward. A user has at most one Goal per cadence (monthly, half-yearly, yearly) in each window. There are no weekly Goals. The server never checks whether a user's Goals fit together; working out sensible limits is up to the user. Whether it is met is always worked out from the current entries, never frozen: an expense added later with a date in a closed window can turn a met Goal into a missed one. The app trusts what the user enters and doesn't try to catch late entries. For the same reason a Goal's limit, Reward and name can be changed, and the Goal deleted, at any time; sticking to it is up to the user's own discipline.
_Avoid_: Budget Target (the deprecated field), budget, savings goal (Savings is a derived outcome)

**Reward**:
The thing a Goal promises (a name and an amount, e.g. "Beer, $20"). A Goal is met when spending in its window is at most the limit minus the Reward amount. Buying it is an ordinary expense with no special handling. It counts in whatever month, half-year and year it falls in, which is how one Goal's Reward eats into the larger Goals.
_Avoid_: Prize, treat

**Goal Window**:
The span a Goal covers, set by the server and never chosen freely. Monthly is the Period. Half-yearly is the six Periods starting with the one that contains 1 January or 1 July. Yearly is the twelve Periods starting with the one that contains 1 January. So every window fits exactly inside the larger ones. All are read in the Personal household's time zone. A Goal always covers the current window in full, including spending from before it was created.
_Avoid_: Range, Calendar Week, Calendar Month (those are reporting views)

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
