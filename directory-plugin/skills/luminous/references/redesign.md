# Redesign — building a conversion-sensitive flow honestly from the start

`fix` repairs findings in place. Use `redesign` for a flow that does not exist yet. Also use it for a flow whose structure is the problem (a cancellation gauntlet, a layered consent banner). Patches to its screens leave the shape intact. The output is a flow specification. If you are in a codebase, the output also includes the implementation.

## Method

1. Name the business goal and its metric: trial starts, attach rate, consent rate, retained subscribers. If the person did not say, state the most plausible one and proceed. A redesign that does not say what it is for cannot be defended later.
2. Name what the user came to do at this point in the product. Also name what they need to know to decide. These two lists are the requirements. Everything else is negotiable.
3. Load the domain spec. Use the commerce reference for pricing, checkout, subscriptions, and cancellation. Use the consent reference for banners and privacy choices. Use the copy reference for every label. Treat its spec as acceptance criteria.
4. Draft the flow as a step list before any screen. For each step, write what the user sees, what they must provide, and the exits. Then draft the opposing flow the same way (signup ↔ cancel, accept ↔ reject, opt in ↔ opt out). Put the two side by side. The asymmetry table from the audit reference is a design tool here. If the exit column is longer than the entrance column, fix it now.
5. Place the persuasion honestly. Decide where the offer makes its case: the value proposition in the offer, the recommended option visibly recommended, and one retention offer on the way out. Emphasis is available. Obscuring the alternative is not.
6. Write the copy with the rules in the copy reference: affirmative labels, neutral declines, claims that carry their substantiation, and a final button that says what happens.
7. Mark every data-dependent claim (deadline, stock, review count, "most popular") with the server-side fact that must back it. If no such fact exists yet, the claim does not ship. Say what the team must build to back it.
8. Self-audit. Run the scanner on what you wrote. Walk the four audit passes against your own flow. Include the result.

## Deliverable

- The paired step lists and the asymmetry table.
- Screens or components: code in the project's stack and conventions, or a described layout for a project with no codebase.
- Final copy for every control.
- A short "claims and their sources" list from step 7.
- What to expect: which metric this design is likely to move against a manipulative baseline, and in which direction. Also, what offsets it (refunds, chargebacks, complaints, exposure), and what to measure to find out. State these as expectations to test, not results.
- Applicable legal anchors (see the legal reference), with the jurisdiction named.

## Checks before you hand it over

- Every competing choice has the same element class and is legible at a glance.
- Every consent default is off. Every paid add-on is unchecked, with its price on the label.
- The exit uses the same channel as the entrance and is no longer.
- The price shown first is the price paid, or the first pricing surface itemizes what is added.
- Nothing recurring starts without the renewal price and date beside the button that starts it.
- A dismissal persists.
