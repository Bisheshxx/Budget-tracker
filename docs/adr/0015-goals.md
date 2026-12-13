# Goals: spending limits with a Reward, judged live and trusted to the user

## Status

accepted (2026-12-12). The API is built (`../Budget-tracker-api`, migration `AddGoals`) and so is the frontend (`src/features/goals/`, route `/goals`). The API contract is in `../Budget-tracker-api/docs/endpoints.md` §16; the frontend's part is in `docs/backend-handoff.md` §7 and `docs/frontend-goals.md`.

## Context

Users want a reason to stay under budget: set a spending limit for a window and a Reward (e.g. "Beer, $20") to buy if the spending leaves room for it. The app's core idea is awareness, not enforcement, and the old Budget Target field is deprecated (`CONTEXT.md`), so Goals must not turn the app into an enforcer. Ledger data belongs to Households, and a user can be in many.

## Decision

- **A Goal belongs to the user and measures only their Personal household:** every expense there (auto-posted recurring ones included, income ignored), in that household's currency. Group ledgers never count. Counting the user's own entries across Households would double count Dual entry copies and add up different currencies.
- **Cadences: monthly, half-yearly, yearly. No weekly.** Windows are set by the server, built from Periods (monthly = the Period, half-yearly = six Periods from the one containing 1 Jan or 1 Jul, yearly = twelve from the one containing 1 Jan), read in the Personal household's time zone. So each window fits exactly inside the larger ones. ISO weeks don't line up with Periods, which is why weekly was dropped.
- **One Goal per cadence per window, for the current window only.** It covers the whole window, including spending from before it was created. Goals don't roll forward; the frontend offers "repeat last goal".
- **Met = spending in the window ≤ limit − Reward.** It is worked out live from current entries and never frozen, so an expense added later with a date in a closed window can turn a met Goal into a missed one.
- **Trust the user.** The limit, Reward and name can be changed and the Goal deleted at any time. The server never checks whether a user's Goals fit together. The frontend warns when they don't add up, and the user can save anyway.
- **Buying the Reward is an ordinary expense, not linked to the Goal.** It counts in whatever month, half-year and year it falls in, which is how one Goal's Reward eats into the larger ones. The frontend offers "Add reward expense" as a prefilled form; the user saves it.
- **Congratulations, never commiseration.** A dialog lists newly met Goals once (a per-Goal "celebrated" stamp on the server, so it shows once across devices). An opt-in email is sent once per met Goal by an hourly server sweep. Nothing is sent or shown for a missed Goal.

## Considered options

- **Freeze the result when the window closes**, optionally after a grace period for late entries: rejected. The user is trusted, and a late entry should count.
- **Lock a Goal's numbers, or block swapping it for an easier one mid-window:** rejected for the same reason.
- **Server-side checks that Goals fit together:** rejected. The user may have money coming from elsewhere, and a rule can't know that.
- **A Reward purchase linked to its Goal** (left out of the next window, "claimed" flag): rejected as extra machinery for a plain expense.

## Consequences

- No "close the window" job is needed to judge Goals. A server sweep exists only to send the opt-in email.
- A celebrated Goal can later become missed, with no follow-up. The dialog and email are moments, not records.
- Goals are user-scoped, not Household-scoped, so they need their own "user A can never read or write B's Goals" tests in addition to the Household isolation matrix.
