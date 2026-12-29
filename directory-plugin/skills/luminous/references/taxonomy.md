# Taxonomy of deceptive patterns

This file organizes the types under five strategy headings: sneaking, obstruction, interface interference, forced action, and social engineering. These headings are the top-level vocabulary of the ontology work by Gray et al. The Brignull type names sit inside them, because regulators and practitioners use those names. The heading that a type sits under is a practical choice for this skill. It is not a claim of one-to-one correspondence with a published taxonomy. If a report must match a specific academic or regulatory scheme, map the ids to that scheme explicitly. Each entry gives what the pattern is, the psychological mechanism that it exploits, and how to detect it. Detection uses code, copy, and flow signals, with detector rule ids for the cases that the deterministic scanner covers. Each entry also gives the default severity and the honest replacement that keeps the underlying business goal.

A note on ids: cite the pattern in findings as `strategy/pattern-name`, for example `sneaking/hidden-costs`. Scanner rule ids (`prechecked-paid-addon`) are a different namespace. They name a mechanical tell, and each one maps to one pattern id. The rule index at the end of this file gives the full mapping, with the grade that each rule emits.

---

## 1. Sneaking

The user is drawn into a transaction on false pretenses, because pertinent information is hidden, disguised, or delayed.

### sneaking/sneak-into-basket
Items, add-ons, warranties, insurance, or tips are added to the order without an affirmative choice.
- Mechanism: default effect + inattention at checkout. Users audit totals, not line items.
- Detect: pre-checked paid add-ons (`prechecked-paid-addon`). Cart mutation code paths not triggered by a user event. Line items that appear between the cart and payment steps.
- Severity: critical: an unauthorized charge.
- Honest replacement: an unchecked opt-in with the price on the label (`"Add 2-year protection — $29"`). The attach-rate goal moves to an explicit offer that the user can accept or skip. Stealth creates costs: refunds, chargebacks, and support contacts. Watch these numbers alongside the attach rate.

### sneaking/hidden-costs (drip pricing)
A low advertised price. Fees, shipping, or "service charges" appear only at the final step.
- Mechanism: sunk-cost. After users invest effort, they complete the purchase anyway.
- Detect: fee/shipping/tax elements styled invisible (`hidden-fee-element`). Totals that change between steps without a new user choice. An advertised price ≠ the first-screen-complete price.
- Severity: critical for fees concealed until commitment. High for fees that are only delayed.
- Honest replacement: an all-in price display up front, or a clearly itemized estimate on the first pricing surface. (US: junk-fee rules. See the legal reference.)

### sneaking/fake-reference-pricing
A strikethrough "was" price, "RRP", or percentage-off claim at a price that the product never really sold at.
- Mechanism: anchoring. The invented reference price makes the real price read as a bargain.
- Detect: no deterministic rule. Look for reference prices that are literals or computed from the sale price (`price * 1.4`), not read from price history. Also look for permanent "sales".
- Severity: high.
- Honest replacement: a reference price from real price history. In the EU, an announced reduction must reference the lowest price of the preceding 30 days (see the legal reference).

### sneaking/hidden-subscription
A purchase or "free trial" silently enrolls the user in recurring billing.
- Mechanism: framing ("free") + concealment of the negative-option term.
- Detect: trial/subscribe signup code with no adjacent disclosure of the renewal price and date. A missing cancel path in the codebase (`missing-cancel-path`). Renewal terms in tiny type (`tiny-legal-text`).
- Severity: critical. This is ROSCA/UCPD territory (see the legal reference).
- Honest replacement: state the renewal price + date at the point of consent. Send a pre-renewal reminder email. Make cancellation as easy as signup. Expect trial starts to drop. Judge the change on revenue net of refunds, chargebacks and complaints, not on trial starts alone.

### sneaking/bait-and-switch
The user sets out to do one thing, and the interface substitutes another. The classic example: a window-close ✕ that starts an upgrade.
- Mechanism: learned interface conventions turned against the user.
- Detect: handlers on dismiss/close controls that do more than dismiss. Buttons whose label and action diverge.
- Severity: high.
- Honest replacement: controls do what their affordance promises. Always.

---

## 2. Obstruction

Barriers on the path that the user wants. The path that the company wants has no such barriers.

### obstruction/hard-to-cancel (roach motel)
Easy in, hard out. Cancellation requires calls, chat queues, multi-screen retention gauntlets, or re-authentication that signup never asked for.
- Mechanism: effort asymmetry. Users defer, and billing continues.
- Detect: the symmetry test (see the commerce reference). Count the steps, required inputs, and modalities for signup vs. cancel. A ratio > 2 is a finding. A modality change (web in, phone out) is automatically high. Code signals: `missing-cancel-path`, `history-trap`, `unsubscribe-obscured`, retention modals stacked in the cancel route, and `cancel-flow-guilt` copy.
- Severity: high. It is critical where a specific rule mandates the exit: DE §312k Kündigungsbutton, the EU withdrawal function for contracts with a 14-day withdrawal right, and US state auto-renewal laws (see the legal reference). The FTC's federal click-to-cancel rule is not in force. Do not cite it.
- Honest replacement: cancel in ≤ the steps of signup, on the same channel. One clearly-labeled retention offer is acceptable. It must be skippable in one action. Retention effort moves to the offer itself and to winback after a clean exit.

### obstruction/comparison-prevention
Pricing or feature information is structured so that users cannot compare alternatives: bundles that never align, per-seat vs. flat mixing, essential specs omitted.
- Mechanism: choice overload → default to the seller's framing.
- Detect: flow-level judgment. No deterministic rule. Ask: can a user compute "what will I pay for my usage" for each tier without external tools?
- Severity: medium.
- Honest replacement: a comparison table with aligned units. If the product does not win an honest comparison, the business depended on the pattern, and the problem is upstream of design. Say so.

### obstruction/intermediate-currency
Real money is converted to gems, coins or credits. Their bundle sizes never match item prices, so the real cost of a purchase is hard to compute.
- Mechanism: decoupling payment from spending. Leftover balances prompt the next purchase.
- Detect: no deterministic rule. Compare bundle sizes with item prices. Look for spend points with no fiat equivalent.
- Severity: medium. High where minors are the audience.
- Honest replacement: fiat equivalents at spend points and bundles that map to actual purchasables (see the commerce reference).

### obstruction/forced-registration
An account is demanded where the task does not require one (guest checkout absent).
- Mechanism: commitment escalation + data capture.
- Detect: `forced-account-checkout` (signal). Checkout routes gated by auth middleware.
- Severity: medium.
- Honest replacement: a guest path with a post-purchase "save your info?" offer. The account ask stays, but the purchase is not gated on it.

---

## 3. Interface interference

The presentation itself is manipulated. What is visible, legible, or apparently clickable diverges from what is true.

### interference/preselection
Defaults set to the company-favored option: pre-checked marketing consent, a preselected premium tier, "share my data" on by default.
- Mechanism: default effect. It is the strongest single lever in choice architecture.
- Detect: `prechecked-marketing`, `prechecked-consent-hidden`, `preselected-premium-plan`.
- Severity: high for consent (invalid under GDPR, see the legal reference). Low-medium for plan defaults with clear disclosure.
- Honest replacement: consent boxes default to unchecked, full stop. Plan defaults can favor the recommended tier on two conditions: the recommendation is honest, and switching is one click.

### interference/visual-interference
The honest choice is present but demoted: gray-on-gray decline links, tiny close targets, low-contrast reject buttons, important terms in 7px type.
- Mechanism: salience bias. Users treat what is hard to see as absent.
- Detect: `invisible-decline`, `tiny-close-target`, `tiny-legal-text`, `pointer-events-none-decline` (CSS blocks, inline styles, utility classes). The scanner does not scan color contrast or styles applied through a design-system component. Read them.
- Severity: high for a pattern that gates consent or money. Medium otherwise.
- Honest replacement: competing choices get equal visual class (both buttons, same size). Emphasis on the recommended action is fine. Illegibility of the alternative is not. The heuristic: take a screenshot of the screen and blur it 2px. If one option disappears, it was hidden, not given less emphasis.

### interference/trick-wording
Language engineered to be misread: double negatives, opt-out framed as opt-in, mixed checkbox polarity in one form.
- Mechanism: skim reading + syntactic complexity.
- Detect: `double-negative-optout`. Forms where adjacent checkboxes have opposite polarity (one means yes-contact, the next means no-contact).
- Severity: medium-high.
- Honest replacement: every checkbox affirmative and parallel: "Email me product updates" ☐. See the copy reference for rewrite recipes.

### interference/confirmshaming
The decline option is worded to shame: "No thanks, I hate saving money."
- Mechanism: ego threat + social desirability.
- Detect: `confirmshaming-copy`: a lexicon of self-deprecating declines, scanned in markup, scripts and locale JSON. It matches known phrasings only. Reading finds novel shaming copy (pass 2 of the audit reference).
- Severity: high. It is also reputationally corrosive, because people take screenshots of these.
- Honest replacement: "No thanks." Nothing else. The value proposition of the offer belongs in the offer copy, not in the exit.

### interference/disguised-ads
Ads styled as content, menu links, or buttons that offer a file.
- Mechanism: learned-convention hijack.
- Detect: `disguised-ad-iframe` (signal). Several buttons that offer the same file on one page, where only one is real.
- Severity: medium. High on software portals where the fake button delivers malware-adjacent programs.
- Honest replacement: persistent visible "Ad"/"Sponsored" labels that meet FTC native-advertising guidance (see the legal reference).

---

## 4. Forced action

The user must do something undesirable to get what they came for.

### forced-action/privacy-zuckering
Maximal data disclosure, extracted through defaults, bundled consent, or settings mazes.
- Mechanism: bundling. One "Agree" covers service terms *and* data sale.
- Detect: consent flows where refusing data processing takes more steps than accepting (`cookie-banner-asymmetry` is the surface form). A single consent for functionally distinct purposes.
- Severity: high. GDPR granularity requirements apply (see the consent and legal references).
- Honest replacement: purpose-granular toggles, symmetric accept/reject, privacy-protective defaults.

### forced-action/nagging
Repeated interruption to push an action that the user already declined: rate-us modals, notification prompts, upsells that re-arm every session.
- Mechanism: attrition. Users consent to end the interruption, not because they agree.
- Detect: `interval-modal`, `beforeunload-guilt`, `exit-intent-modal` (signal). Dismissal state stored with short or no expiry.
- Severity: medium.
- Honest replacement: a dismissal is an answer. Ask again after a meaningful state change (major release, new value delivered), not on a timer. Respect a "`don't ask again`."

### forced-action/forced-continuity
The paid relationship continues by default after the context that justified it ends. Examples: the charge after the trial, and silent renewals at a higher "standard rate."
- Mechanism: inertia + memory limits.
- Detect: overlaps hidden-subscription signals. Renewals with price increases and no notice.
- Severity: high.
- Honest replacement: a pre-renewal notice with the actual amount, and one-click non-renewal from the notice itself.

### forced-action/friend-spam (address-book leeching)
Contact access is requested for one purpose and used to message the user's contacts in their name.
- Mechanism: consent scope violation.
- Detect: contact-import flows followed by send-on-behalf code paths. Manual review.
- Severity: critical. The LinkedIn Add Connections settlement is the precedent (see the legal reference).
- Honest replacement: an explicit preview of exactly what will be sent, and to whom, with opt-in per batch.

---

## 5. Social engineering

Fabricated social or temporal context that pressures the decision.

### social/fake-urgency
Countdown timers that reset, and "offer ends soon" with no real deadline.
- Mechanism: loss aversion under time pressure suppresses deliberation.
- Detect: `countdown-component` is a signal. Make sure that the deadline is real. `date-now-deadline` finds a promotional deadline computed from the current time. If that code runs client-side, the deadline resets per visit. `countdown-restarts` finds a purchase timer that starts again at zero. `urgency-copy-cluster` is a signal. The truth test: is there a server-side fact that makes the deadline real?
- Severity: high for a fake deadline. A real deadline is not a finding. In both cases, state what you did to test the deadline.
- Honest replacement: real deadlines, honestly enforced, or standing offers ("10% off your first order").

### social/fake-scarcity
Invented claims such as "Only 3 left!" and "17 people have this in their cart".
- Mechanism: scarcity heuristic.
- Detect: `hardcoded-stock-scarcity`: literal counts in source, not bound to data (signal). `random-social-proof`: a random-number call next to a stock/viewer counter (critical/likely). Make sure that the random value reaches the display.
- Severity: critical for counts fabricated at runtime. Signal for hardcoded counts: a hardcoded count can be a placeholder, so find out which.
- Honest replacement: bind the count to real inventory. Show it only for stock that is genuinely low. Real scarcity is legal and effective. Fabricated scarcity is a UCPD blacklist item (see the legal reference).

### social/fake-social-proof
Fabricated reviews, testimonials, and activity feeds ("Anna from Berlin just bought…").
- Mechanism: social proof heuristic.
- Detect: `fake-activity-hardcoded`, `random-social-proof`. Review data with no backing store. Activity feeds generated client-side.
- Severity: critical. Fake reviews are directly illegal in the US (FTC final rule 2024) and the EU.
- Honest replacement: reviews tied to real purchases, and real aggregate stats. Use "4,200 teams use X" only for a claim that is true and countable.

### social/confirmshaming — see interference/confirmshaming; it lives on the boundary of both strategies.

---

## The gray zone — legitimate persuasion, not findings

Do not flag these. If one of these is adjacent to a real finding, note it as acceptable. This builds the credibility of the report.

- True urgency/scarcity, provably bound to real deadlines or inventory.
- Genuine social proof: real counts, reviews tied to real purchases, honest logos.
- Recommended-tier emphasis, where the recommendation is defensible and the alternatives are equally operable.
- A single, skippable retention offer in a cancellation flow.
- User-favoring defaults (privacy-protective presets, a sensible plan for the stated need).
- Loss-framed truthful copy (`"you'll lose your saved projects"`) that states a real consequence that a user possibly does not know. That is informed consent, not manipulation. The line: does the copy inform about a real consequence, or invent or exaggerate one?

If a pattern sits on the line, grade it `signal`. Say which fact resolves it, for example: `"finding stands if the timer deadline is client-generated; verify server source"`.

---

## Scanner rule index

The table gives every scanner rule, the pattern that it maps to, and the grade that it reports. For a scan by hand, use it as the list of signs to search for. A rule can lower its own confidence for weaker evidence (noted below). `signal` never fails a gate.

| Rule id | Pattern | Severity / confidence | Notes |
|---|---|---|---|
| `confirmshaming-copy` | interference/confirmshaming | high / certain | markup, scripts, locale JSON |
| `double-negative-optout` | interference/trick-wording | high / certain | |
| `cancel-flow-guilt` | obstruction/hard-to-cancel | low / signal | |
| `urgency-copy-cluster` | social/fake-urgency | low / signal | 3+ urgency phrases in one file |
| `fake-activity-hardcoded` | social/fake-social-proof | high / likely | literal number in source |
| `hardcoded-stock-scarcity` | social/fake-scarcity | medium / signal | |
| `random-social-proof` | social/fake-social-proof | critical / likely | make sure that the value is displayed |
| `date-now-deadline` | social/fake-urgency | high / likely | promotional vocabulary only |
| `countdown-restarts` | social/fake-urgency | high / likely | purchase vocabulary near the timer only |
| `countdown-component` | social/fake-urgency | medium / signal | once per file |
| `prechecked-marketing` | interference/preselection | high / certain | `likely` for a default traced through state |
| `prechecked-paid-addon` | sneaking/sneak-into-basket | critical / likely | `signal` for a control with no price near it |
| `prechecked-consent-hidden` | interference/preselection | critical / certain | |
| `preselected-premium-plan` | interference/preselection | low / signal | |
| `cookie-banner-asymmetry` | forced-action/privacy-zuckering | high / likely | `signal` for a reject that exists but looks like it is on another layer |
| `hidden-fee-element` | sneaking/hidden-costs | critical / likely | |
| `tiny-legal-text` | interference/visual-interference | medium / likely | ≤ 8px |
| `invisible-decline` | interference/visual-interference | high / likely | opacity ≤ 0.5, type ≤ 10px, transparent, `sr-only` |
| `tiny-close-target` | interference/visual-interference | medium / likely | ≤ 12px box, no padding |
| `unsubscribe-obscured` | obstruction/hard-to-cancel | high / likely | |
| `pointer-events-none-decline` | interference/visual-interference | high / certain | disabled states excluded |
| `disguised-ad-iframe` | interference/disguised-ads | medium / signal | |
| `beforeunload-guilt` | forced-action/nagging | medium / likely | marketing copy only. Unsaved-work guards excluded |
| `exit-intent-modal` | forced-action/nagging | low / signal | once per file |
| `interval-modal` | forced-action/nagging | medium / likely | |
| `history-trap` | obstruction/hard-to-cancel | medium / signal | |
| `forced-account-checkout` | obstruction/forced-registration | medium / signal | |
| `missing-cancel-path` | obstruction/hard-to-cancel | high / signal | project-wide |

Patterns with no rule, found only by reading: sneaking/hidden-subscription, sneaking/bait-and-switch, sneaking/fake-reference-pricing, obstruction/comparison-prevention, obstruction/intermediate-currency, forced-action/forced-continuity, forced-action/friend-spam.
