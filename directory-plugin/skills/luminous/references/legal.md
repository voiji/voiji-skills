# Legal exposure map

Purpose: give findings a regulatory anchor, so that fixes can be justified upstream. This is orientation, not legal advice.

Last reviewed: 14 December 2026. Laws in this area changed several times in 2025–2026, and more is pending. The justification of a finding can depend on the current status of a specific rule. In that case, look up that status (web search) before you cite the rule in a deliverable. Flag anything jurisdiction-critical for the team's counsel. Entries marked *pending* or *not in force* must never be cited as binding.

Pattern ids below are taxonomy ids (see the taxonomy reference).

## United States

- FTC Act §5 (unfair or deceptive acts): the general-purpose hammer. It covers fake urgency/scarcity, disguised ads (native-advertising guidance), and misleading design broadly.
  - Epic Games/Fortnite (2023, $245M in refunds): counterintuitive button layouts and unwanted charges.
  - Amazon Prime (settled September 2025, $2.5B: $1B civil penalty plus $1.5B in customer refunds). The case was brought under the FTC Act and ROSCA over enrollment without clear consent and an obstructive cancellation flow. It is the strongest current US anchor for `sneaking/hidden-subscription` and `obstruction/hard-to-cancel`.
- ROSCA (Restore Online Shoppers' Confidence Act): online negative-option/subscription sales require clear and conspicuous disclosure of material terms *before* charging. They also require express informed consent and a simple mechanism to stop recurring charges. ROSCA is the primary federal anchor for `sneaking/hidden-subscription` and `obstruction/hard-to-cancel`.
- FTC "click-to-cancel" rule: not in force. The Eighth Circuit vacated the 2024 amendments to the Negative Option Rule in July 2025 on procedural grounds. The FTC restarted the rulemaking with an advance notice in March 2026. Nothing is finalized. Cite ROSCA and §5. Also look for an applicable state auto-renewal law. California's Automatic Renewal Law is the usual reference point. Several states have comparable online-cancellation requirements.
- FTC Fake Reviews Rule (16 CFR Part 465, effective October 2024): fake or AI-generated reviews, bought testimonials, and suppressed negative reviews bring civil penalties per violation. Anchor for `social/fake-social-proof`.
- FTC Junk Fees Rule (in effect since May 2025, for live-event ticketing and short-term lodging), plus state analogues (especially California's broader SB 478): total-price-first display. Anchor for `sneaking/hidden-costs` in covered sectors.
- CAN-SPAM: commercial email must carry a clear, working opt-out. The sender must honor the opt-out promptly. The opt-out must not require more than a reply or a single page visit. Anchor for obscured unsubscribe links.
- State privacy acts (California CPRA + regulations, Colorado CPA regulations): consent obtained through dark patterns is not consent. Anchor for asymmetric consent UI and preselection in privacy settings.
- LinkedIn Add Connections settlement (2015, $13M): the `forced-action/friend-spam` precedent.

## European Union

- GDPR: consent must be freely given, specific, informed, and unambiguous (Art. 4(11), 7). Withdrawal must be as easy as giving consent (Art. 7(3)). Data protection by default (Art. 25). CJEU *Planet49*: pre-ticked boxes are not consent. EDPB Guidelines 03/2022 catalog deceptive design patterns. They were written for social media interfaces, but the reasoning is cited more widely. Anchors: `interference/preselection` on consent, `forced-action/privacy-zuckering`.
- ePrivacy Directive Art. 5(3): the actual source of the cookie-consent requirement. To store or read non-essential information on a device needs prior consent, to the GDPR standard. Cite it together with GDPR for cookie banners. National implementations and regulator guidance differ in detail.
- UCPD (Unfair Commercial Practices Directive) + Annex I blacklist: false claims of limited availability or of a limited-time offer, disguised ads, and bait advertising. It applies economy-wide. Anchor for `social/fake-urgency`, `social/fake-scarcity`.
- Consumer Rights Directive
  - Pre-contractual price transparency and the "order with obligation to pay" button rule.
  - Art. 11a withdrawal function (added by Directive (EU) 2023/2673, applicable since 19 June 2026). It covers distance contracts concluded through an online interface that carry the statutory right of withdrawal. These contracts need a clearly labeled, continuously available electronic withdrawal function, with a confirmation step and an acknowledgment of receipt. National transposition dates and required button wording vary, so look up the rules of the member state. Anchor for `obstruction/hard-to-cancel` wherever the 14-day right applies.
- Omnibus Directive / Price Indication Directive Art. 6a: an announced price reduction must state the lowest price applied in the previous 30 days. Also: rules on fake reviews and on disclosure of personalized pricing. Anchor for `sneaking/fake-reference-pricing`.
- DSA Art. 25: online platforms must not design interfaces that deceive, manipulate, or materially distort users' decisions. It applies to platforms. It yields to UCPD/GDPR where those already cover the practice.
- DMA: anti-circumvention and consent-choice rules for designated gatekeepers.
- Digital Fairness Act: pending, not law. The Commission adopted its proposal on 11 November 2026. The proposal targets dark patterns, addictive design, subscription traps, and unfair personalization. It still has to pass Parliament and Council. Mention it only as direction of travel.
- Germany §312k BGB: the *Kündigungsbutton*. Online-terminable consumer subscriptions must offer a permanently visible two-step cancellation button. It is the strictest codified symmetry rule. The design spec in the commerce reference satisfies it.
- Poland: the consumer authority UOKiK treats dark patterns as unfair market practices under existing law. It issued decisions and fines over practices such as automatic basket additions and pressure tactics. Look up the specific decision before you cite one.

## Elsewhere (spot anchors)

- India: the CCPA Guidelines for Prevention and Regulation of Dark Patterns (2023) enumerate and prohibit 13 named patterns. The first seven are false urgency, basket sneaking, confirmshaming, forced action, subscription traps, interface interference, and bait-and-switch. The other six are drip pricing, disguised ads, nagging, trick question, SaaS billing, and rogue malwares.
- UK: the DMCC Act 2024 gives the CMA direct fining power for unfair commercial practices, including drip pricing and fake reviews. Its subscription-contract regime has its own commencement timetable. Find out what is in force.
- Children's markets: COPPA (US), the UK Age appropriate design code, and the California Age-Appropriate Design Code Act. The California act is only partly in force. After the Ninth Circuit ruling of March 2026 in *NetChoice v. Bonta*, its dark-patterns prohibition stays enjoined, so do not cite that provision as binding. Engagement-maximizing and nudge patterns aimed at minors draw heightened scrutiny. If the audience includes children, bump severity one level.

## Using this in findings

Attach at most one primary anchor per finding. Use the most specific applicable one, for example `social/fake-social-proof → FTC Fake Reviews Rule`, `interference/preselection (consent) → GDPR Art. 4(11) / Planet49`, `obstruction/hard-to-cancel (DE market) → §312k BGB`, `sneaking/fake-reference-pricing (EU) → Price Indication Directive Art. 6a`. In fix-order sequencing, findings with a named anchor outrank unanchored ones at equal severity.

Name the jurisdiction that the anchor belongs to. If you do not know which markets the product serves, say which anchor applies in which market. Do not pick one.
