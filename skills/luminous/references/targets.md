# Targets — what you are auditing decides how

The four audit passes in the audit reference were written for code. Most requests outside a repository arrive as a URL, a screenshot, or a design file. The questions stay the same: *what does the user believe that is false, what did they do that they did not choose, how hard is the honest choice*. But the evidence that you can gather changes, and so does the confidence that you can claim.

| | Code | Live URL | Screenshot / recording | Figma / design file |
|---|---|---|---|---|
| Pass 1: scanner | yes | on captured HTML/CSS | no | no |
| Pass 2: copy read | yes | yes | yes | yes |
| Pass 3: flow asymmetry | trace routes | walk the flow | only what is shown | count frames |
| Pass 4: truthfulness | read the data source | partly (reload, compare) | no | no |
| Highest honest confidence for truth claims | certain | likely | signal | signal |

## Code repository or diff

Follow the audit reference as written. Run the scanner first, and cite `file:line`.

## Live URL

1. Capture. If a browser tool is available, open the page with it. If not, fetch the page. Save the rendered HTML and any linked first-party CSS to files. Then run the scanner on those files: it works on captured markup as well as on source. Minified bundles produce noise. Scan markup and stylesheets, not the JS bundle.
2. Walk the flows that matter, as a user does: sign up and cancel, accept and reject cookies, add to cart and go through the purchase up to payment, but never through it. Count steps and required inputs for each side, and record them for the asymmetry table. Do not create real accounts, submit real orders, or enter payment details. The only exception: the person asked you to, and it is their own product. Ask before any step that sends data.
3. Test truthfulness where a reload can. Three signs are evidence of fabrication, each graded `likely`. The first is a countdown that restarts on reload or in a private window. The second is a "viewing now" number that changes on every refresh with no relation to time of day. The third is stock that reads "Only 3 left" on every product. A claim that you cannot test stays `signal`.
4. Record what you saw: URL, the step, and the exact copy. If you can take a screenshot, record it too. A live page changes, so date the audit.

Only audit what is publicly reachable or what the person gives you access to.

## Screenshot or screen recording

No scanner, no code. Work from what is visible:

- Copy: quote it exactly. Confirmshaming, trick wording, double negatives and unsubstantiated urgency are fully assessable from a screenshot.
- Visual weight: describe both competing controls. Give the element type (button vs. text link), relative size, color and contrast, and position. "Accept: filled blue button, roughly 160×44. Reject: gray text link at about a third of the type size" is evidence. Do not state contrast ratios or pixel sizes that you did not measure. Say "approximately" or describe the relation.
- Defaults: a pre-ticked box or preselected plan is visible. Report it, and note that you cannot see whether the user's earlier choice set it.
- What is missing: a first-layer banner with no reject control, a total with no fee breakdown. Absence in one screenshot is `likely` at most. Ask for the next screen.

Everything that depends on data (is the timer real, is the stock real, are the reviews real) is `signal`. For each, write the question that the team must answer. Ask for the screens that you need to finish the asymmetry table. The cancel flow is rarely in the first screenshot.

## Figma or other design file

Read the frames with the available design tool: frame names, layer text, component names, sizes, fills.

- Count frames per flow for the asymmetry table. The connections of a prototype show the real step count.
- Text layers give exact copy. Sizes and fills are measurable here, so cite them (type size, tap-target size, fill colors of competing buttons).
- Examine component variants and default states. A checkbox component placed in its "checked" variant is a designed default.
- Placeholder content is common in design files. "Only 3 left" or "1,204 people bought this" in a mockup is `signal`, with a note: the design implies a claim that the build must be able to back. The design stage is the cheapest moment to raise it.

A design-stage audit is a `redesign` opportunity. Nothing is shipped yet, so propose the honest version of the frame, not a list of defects (see the redesign reference).

## Reporting across target types

At the top of the report, say what you audited and how ("live site, walked signup and cancellation on 4 December, no code access"). Then list, in one line, what that target type cannot show you. A reader who knows the limits trusts the findings inside them.
