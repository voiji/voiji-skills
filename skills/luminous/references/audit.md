# Audit — finding deceptive patterns with evidence

An audit answers three questions with evidence. *What does this interface make users believe that is false? What does it make them do that they did not choose? How hard is the honest choice, compared to the profitable one?* Work in four passes, cheapest first. The passes below assume code. For a live URL, a screenshot or a design file, read targets.md first. It tells you which passes apply and what counts as evidence.

## Pass 1 — deterministic scan

```
node <skill-dir>/scripts/detect.mjs <target> --json
```

Triage the output:
- `certain` findings go into the report with the excerpt as evidence, but only after you look at the line. The scanner is regex-based. One glance verifies that the match is what the rule says it is.
- `likely` findings: read the surrounding code/copy once to rule out the false-positive case that the rule notes. Then report or drop.
- `signal` findings are leads, not findings. Each one names the fact that will prove it (is this count bound to data? is the deadline real?). Chase the fact. Report only what you verify, and say what you verified.

A clean scan is not a clean bill. The scanner cannot see these items: defaults set in another file or by the server, styles applied through design-system components, color contrast, or anything that spans files. Passes 2–4 catch those items.

## Pass 2 — copy read

Read the actual words on the persuasion surfaces: buttons, modals, purchase steps, consent banners, empty-state upsells, and emails (if present). Look for what the lexicon rules cannot parametrize. One case is novel confirmshaming. Another is invented consequences ("your account will be deleted", but it will not be). Others are polarity mixing across a form, and urgency claims with no substantiation. Grade against taxonomy.md. During `fix`, send rewrite candidates to the copy.md recipes.

## Pass 3 — flow asymmetry measurement

No scanner performs this pass, and the deepest findings live here. For each opposing pair of flows, measure three axes and put them in a table:

| Pair | Steps (in / out) | Required inputs (in / out) | Modality (in / out) |
|---|---|---|---|
| subscribe / cancel | 2 / 7 | email / password + survey + chat | web / web+chat |
| accept cookies / reject | 1 / 3 | none | none |
| opt in marketing / opt out | 0 (prechecked) / settings maze | none | none |

If you cannot run the product, trace flows in code (routes, step components, guards). Count the screens that a user must pass, not the files. Findings:
- step ratio > 2 → `obstruction/hard-to-cancel` (or the consent equivalent), high.
- any modality downgrade (web in, phone/chat out) → high, regardless of ratio.
- consent accept/reject that differ by even one step → high (GDPR symmetric-consent standard, consent.md).

Also weigh visual asymmetry on decision screens. If competing options differ in element class (button vs. link), size, or contrast beyond emphasis, cite `interference/visual-interference`. Describe both elements.

## Pass 4 — truthfulness spot-checks

For every urgency, scarcity, popularity, or price claim that survived passes 1–3, ask: what server-side fact backs this? If the claim is bound to real data, note it as verified-legitimate. This builds the credibility of the report and teaches the team where the line is. If you cannot verify it from the code, report it as `signal` with the exact question that the team must answer.

## The report

Use the finding block format from SKILL.md, ordered by severity. Then:

1. Asymmetry table (pass 3 output).
2. Verified-legitimate list: the persuasion elements that you verified and cleared. Never skip this list. People read a report that only accuses as ideology. They read a report that also clears as engineering.
3. Fix order: legal-exposure criticals first (cite legal.md), then by harm-to-effort. Name the one-sprint quick wins (copy rewrites, unchecking boxes, contrast fixes) separately from the flow rebuilds.

## Review mode (PR / diff gating)

When the target is a change set, not a codebase:

- Scan only changed files: `git diff --name-only <base>... | xargs node <skill-dir>/scripts/detect.mjs --fail-on high` (the scanner skips deleted files with a warning). Report only patterns that the diff introduces or worsens. On a codebase with existing findings, gate with `--baseline` so that only new findings fail. Put pre-existing findings in a one-line footnote ("3 pre-existing issues out of scope: run a full audit"), not in the review.
- The bar for blocking: any `critical`, or any `high` at `certain`/`likely` confidence. `signal` findings become questions to the author, not blocks ("is this deadline server-backed?").
- Review comments use finding blocks. For a mechanical fix (unchecking a box, deleting a shame line), they also add the minimal patch inline. Make accepting the fix cheaper than arguing.
- Watch for pattern-by-increment. A diff that only adds one retention screen is innocuous, unless the cancel flow already has three. Examine the flow that the diff touches, not only the lines.
