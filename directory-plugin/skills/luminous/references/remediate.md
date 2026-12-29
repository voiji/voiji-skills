# Remediate — honest replacements that survive the next sprint

If a fix deletes the business mechanism along with the deception, the fix gets reverted. So every remediation has two halves: remove the manipulation, and re-serve the goal of the manipulation through an honest mechanism. Name both halves explicitly in your fix description: `removed X; the conversion goal is now served by Y`. That sentence lets the developer defend the change to whoever owns the metric.

## Method

1. Take the audit findings. If none exist, run an audit first (see the audit reference).
2. For each finding, identify the metric that the pattern fed (attach rate, trial starts, consent rate, churn, DAU). If it is unclear, infer the most plausible one and say so.
3. Apply the replacement from the taxonomy reference, adapted to the stack and conventions of the codebase. Fix in place with a minimal diff. Do not redesign surfaces that the finding does not touch.
4. If the fix will visibly move a metric, say so plainly. (Unchecking a marketing box always drops the opt-in rate.) State the compensating mechanism and the risk that the fix retires (refunds, chargebacks, regulatory exposure, trust). Never pretend that an honest fix is metric-neutral. That discredits the whole effort as soon as the dashboard moves. Equally, never promise that the honest version will perform better. Name what to measure, and let the team's own numbers answer.

## Replacement patterns by strategy

Sneaking → disclosure at the decision point. Everything material to the decision (total price, renewal terms, what is in the cart) is visible on the screen where the decision is made. It is in the same visual register as the offer. Mechanism preserved: interstitial offers, honest bundle pricing, "frequently added" suggestions. These attach revenue without stealth.

Obstruction → symmetry. The exit costs no more than the entrance: same channel, comparable steps. Mechanism preserved: one skippable retention offer (a real one: pause plan, discount, downgrade), exit surveys *after* the cancellation is complete, and winback campaigns. A survey offered after `you're cancelled` is feedback. The same survey as a gate is friction.

Interface interference → equal operability. Competing choices share element class and legibility. On consent, defaults favor the user. On product tiers, defaults can favor the honest recommendation. Copy is affirmative and parallel (see the copy reference). Mechanism preserved: emphasis. You can make the preferred action *prominent*. You must not make the alternative *hard*.

Forced action → unbundling. Each consent stands alone. Each interruption accepts "no" as an answer, with a real cooldown. Contact/data access does exactly what the permission screen said. Mechanism preserved: ask again after you deliver new value. Request data at the moment it visibly benefits the user (ask for location after they tap "find nearby", not at launch).

Social engineering → substantiation. Every urgency/scarcity/popularity claim is bound to a server-side fact or removed. Mechanism preserved: real deadlines, real inventory, real reviews, standing first-order incentives.

## Sequencing

Ship in this order:
1. Legal-exposure criticals (fake reviews/social proof, hidden subscriptions, sneak-into-basket, consent violations). These are liability, not debt.
2. One-line fixes: uncheck boxes, delete shame copy, fix contrast, restore close buttons. They are cheap and visible, and they build momentum.
3. Flow rebuilds (cancellation, consent architecture). Scope them as proper work. Use the domain references (commerce and consent) as the spec.

After the fixes, run the detector again on changed files and make sure that there are zero regressions. Include the scan result in your summary. List what the scanner was unable to check, so that nobody over-reads the clean scan.
