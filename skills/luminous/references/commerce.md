# Commerce — pricing, checkout, subscriptions, cancellation

Money surfaces have the highest-severity patterns. The harm is directly monetary, and the regulation for it is the most developed. There are four sub-surfaces, each with its spec.

## Pricing display

One rule generates everything: the first price that the user commits effort against is the price that they pay. Violations are drip pricing (`sneaking/hidden-costs`), partitioned prices where mandatory fees appear late, and comparison prevention.

Spec: all mandatory charges are in the advertised price or itemized on the first pricing surface. Optional charges are clearly optional and unchecked. The per-unit framing is the same across tiers: all per-seat-monthly, or all flat-annual. Never mix them to defeat comparison. Show strikethrough "was" prices only for prices that were actually charged. In the EU, an announced reduction must refer to the lowest price of the previous 30 days (`sneaking/fake-reference-pricing`, see the legal reference).

## Checkout

- Every line item traces to an affirmative user action. Nothing enters the cart on page load, on a move between pages, or as a side effect (`sneaking/sneak-into-basket`: critical, always).
- Add-ons (warranty, insurance, priority shipping, tips) are unchecked, with the price on the label.
- The order summary before the payment action shows the exact charge amount. For anything recurring, it also shows the next charge date and amount in the same visual register as the total.
- Guest checkout exists. Account creation is a post-purchase offer.
- The final button says what happens: "Pay €47.20", not "Continue". (The EU requires the order button to make the obligation to pay explicit. See the legal reference.)

## Subscriptions and trials

The point of consent must show the price after trial, the billing period, the renewal date, and how to cancel. Put these adjacent to the subscribe button, not behind a terms link (ROSCA's "clear and conspicuous" standard, see the legal reference). Send a reminder before a trial converts. Send one also before any renewal at a changed price. Silent price escalation on renewal ("teaser then standard rate") without notice is `forced-action/forced-continuity`, high.

## Cancellation — the symmetry test

Measure signup and cancellation as two flows (pass 3 of the audit reference): steps, required inputs, modality. The spec:

- Same modality: a user who subscribed online cancels online. A requirement to call or chat is the canonical roach motel. It is directly unlawful in several jurisdictions.
- EU withdrawal function: some distance contracts carry the 14-day right of withdrawal. For these, the interface needs a clearly labeled, always-available electronic withdrawal function (see the legal reference). This function is separate from subscription cancellation. A subscription product sold to EU consumers usually needs both.
- Comparable steps: the design target is a cancel path ≤ the signup path. A ratio > 2 is a finding.
- One retention offer at maximum, and the user can skip it in one action. Pause plans and downgrades are honest retention. A second screen of them is obstruction.
- The final cancellation screen states facts: the end-of-access date, the data retention window, and the resubscribe path. Guilt copy fails (see the copy reference). A factual "Before you cancel, two alternatives:" header is fine. "Before you go… are you sure you want to lose everything? 😢" is not. The line is information versus pathos.
- Survey after, not during. A survey gate on cancellation converts the survey from feedback into friction.

If you build a cancellation flow from scratch, this section is the spec. If you audit a flow, map deviations to `obstruction/hard-to-cancel`, with the asymmetry table as evidence.

## Virtual currencies and games commerce

Currency confusion (buy gems with money, buy items with gems, bundle sizes that never match item prices) obscures real cost. Spec: show fiat equivalents at spend points. Sell bundle sizes that map to actual purchasables. Disclose loot-box odds where they are offered (several markets mandate this). Grade currency indirection that is designed to defeat price awareness (`obstruction/intermediate-currency`) as `medium`. Grade it `high` where minors are the audience. Children's markets get one severity bump on every finding. Also, several patterns that are legal elsewhere are unlawful there outright (see the legal reference).
