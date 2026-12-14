---
name: luminous
description: >-
  When the user wants to find, audit, remove, replace, prevent, or understand
  dark patterns (deceptive design) in a UI, use this skill. It covers
  confirmshaming, fake urgency, fake scarcity, fake social proof, and countdown
  timers. It also covers hidden costs, drip pricing, sneak-into-basket, hidden
  subscriptions, and flows that are hard to cancel (roach motel). Other
  patterns are preselection, pre-checked boxes, trick wording, visual
  interference, disguised ads, nagging, forced registration, privacy zuckering,
  cookie banners, and consent flows. Use it for an ethics or manipulation
  review of a signup, checkout, cancellation, paywall, or consent flow. Use it
  also for a PR gate against manipulative UX, and for honest rewrites of
  marketing or opt-out copy. Use it whenever the user mentions dark patterns,
  deceptive patterns, or user-hostile design. Use it to build a new flow that affects
  conversion, such as a pricing page, a trial, an unsubscribe flow, or
  offboarding. Then the flow is honest from the start. Do not use it for
  backend-only tasks, or for visual polish without a persuasion surface.
license: MIT
---

# Luminous

Dark patterns are interface decisions that work against the person who uses
the product. They take money, data, time, or attention that the person does not
knowingly give. This skill gives you the taxonomy, the detection tools, and the
remediation playbooks. Use them to find these patterns, prove them with
evidence, and replace them.

The replacement design must be honest, and it must still serve the business
goal. Teams revert fixes that ignore the business goal. Fixes that meet the
goal honestly stay.

## Core principles

### Deception is the target, not persuasion

Some persuasion is legitimate:

- true urgency, such as "sale ends Friday" for a sale that does end on Friday
- real inventory counts bound to live data
- genuine reviews
- a good default that helps the user

Flag lies, coercion, and concealment. Never flag conversion optimization by
itself. Before you report a finding, ask two questions. What does the user
falsely believe after this screen? What did the user do that they did not
choose? If both answers are "nothing", it is not a finding.

### Asymmetry is the main signal

Compare the path that the company favors with the path that the user favors.
Use three axes: step count, visual weight, and available information. Examples:

- sign-up in 2 clicks, but cancellation in 9 screens
- a saturated "Accept all" button next to a gray "Options" text link
- a fee that appears only on step 4 of 4

If the axes tilt toward the company again and again, you found the pattern.
This is true even though no single element proves it alone.

### Evidence, not impressions

Every finding names the pattern (its taxonomy id), the mechanism that it
exploits, and the concrete artifact. The artifact is a file and line, the exact
copy, or the measured step counts. A finding without evidence is a hunch.
Continue the investigation, or drop the finding.

### The same standard applies to your own claims

Do not tell a team that an honest pattern "converts better" or "outperforms"
without data from them. Say what the change can move, and in which direction.
Also say which costs it retires: refunds, chargebacks, complaints, and
regulatory exposure. Present these as things to measure, not as promised
results.

### Report, grade, fix, and do not lecture

The reader of your output usually inherited these patterns, or is under
pressure to ship them. Give them the severity, the legal exposure, and a
drop-in honest replacement. That gives them arguments for the talk with
stakeholders, not a lecture.

### Repair the trust, keep the revenue

Every remediation in this skill pairs the honest pattern with the business
mechanism that it keeps (see [references/remediate.md](references/remediate.md)).
"Delete the countdown timer" is half an answer. "Replace the fake timer with a
real deadline or a standing first-order discount" is a fix.

## Severity model

Grade every finding on two independent axes. The scanner,
`references/taxonomy.md`, and this list use the same grades. If they disagree,
the rule index at the end of taxonomy.md is the source of truth.

Severity is user harm × intent × legal exposure:

- `critical`: fabricated data or unauthorized charges. Examples are fake social
  proof generated at runtime, sneak-into-basket (including pre-checked paid
  add-ons), hidden subscription enrollment, fees concealed until commitment, and
  hidden pre-checked consent.
- `high`: engineered coercion. Examples are confirmshaming, fake countdown
  timers, pre-checked consent, flows that are hard to cancel, invisible or
  inoperable decline options, and hardcoded activity counts.
- `medium`: real friction or misdirection. Examples are trick wording, visual
  demotion of the honest choice, disguised ads, nagging, and tiny legal text.
- `low`: pressure tactics that can be true but have no substantiation. Examples
  are clusters of urgency copy, preselected premium tiers, and exit-intent
  modals.

Raise the severity one level for an audience that includes children (see
[references/legal.md](references/legal.md)).

Confidence has three grades:

- `certain`: deceptive by nature. Examples are a hidden pre-checked consent
  input, or `pointer-events: none` on a decline button.
- `likely`: deceptive in most contexts. Read the surrounding code once before
  you report it.
- `signal`: needs a human look or more context. Check it before you report it
  as a finding. For example, a hardcoded "Only 3 left" can be a placeholder
  that waits for a data binding.

## What are you looking at?

The method changes with the target. Identify the target first. Then load
[references/targets.md](references/targets.md) for the procedure.

| Target | Scanner | Evidence you cite |
|---|---|---|
| Code repository or diff | Yes. Run it first. | File and line, code excerpt |
| Live URL | Yes, on the captured HTML and CSS | URL and step, quoted copy, screenshot |
| Screenshot or screen recording | No | The screenshot, quoted copy, described position, size, and contrast |
| Figma or design file | No | Frame name, layer text, measured sizes |

Without code, you cannot test truthfulness, for example whether a stock count
is real. Grade those claims `signal`, and state the exact question that the
team must answer.

## Deterministic detector

`scripts/detect.mjs` scans HTML, JSX/TSX, Svelte, Vue, Astro, MDX, JS/TS,
CSS/SCSS, and JSON locale files. It has 27 rules and no dependencies. It needs
no LLM and no API key, and it works in CI. It needs Node 18 or later.

```
node <skill-dir>/scripts/detect.mjs <file-or-dir> [more targets]   # human-readable report
node <skill-dir>/scripts/detect.mjs <dir> --json                    # machine output
node <skill-dir>/scripts/detect.mjs <dir> --fail-on high            # CI gate
node <skill-dir>/scripts/detect.mjs <dir> --write-baseline .luminous-baseline.json
node <skill-dir>/scripts/detect.mjs <dir> --baseline .luminous-baseline.json --fail-on high
node <skill-dir>/scripts/detect.mjs --self-test                     # bundled fixtures
```

- Exit codes: 0 means clean, 1 means that the run reached the threshold, 2
  means a usage error (an unknown flag or an invalid severity), and 3 means
  that the run scanned zero files.
- The run skips a target that does not exist, and it prints a warning. So a
  diff that deletes files does not crash the run. But a run that scans zero
  files exits with 3 in every mode, because a scan of nothing cannot pass. The
  message names the cause: no target exists, or the targets hold no supported
  files.
  For a diff that only deletes files, add `--allow-empty`.
- `--fail-on` ignores `signal` findings. They are leads, never gates.
- Baseline: to adopt the gate on an existing codebase, record the findings of
  today. Then the gate fails only on new findings. Fingerprints survive line
  shifts.
- Suppression: for a false positive that you proved, add
  `luminous-disable <rule-id>: reason` on the line or above it. Or add
  `luminous-disable-file <rule-id>: reason` in the first 10 lines.
- Test files (`*.test.*`, `*.spec.*`, `*.stories.*`, `__tests__`) are skipped,
  unless you add `--include-tests`.

Run the detector first in every audit, fix, and code review. It is fast, and it
catches the mechanical signs. It sees these things:

- literal pre-checked controls, and controls with a true default state
  (`useState(true)`, `$state(true)`, `ref(true)`)
- CSS rule blocks, inline styles, and Tailwind-style utility classes
- copy, including locale JSON

It cannot see these things, so read the code for them:

- defaults set in another file or by the server
- styles from a design-system component or from CSS variables
- color contrast
- anything across files, such as flow length or the layer of a button
- whether a claim is true

If you change a rule, add or adjust a fixture in `scripts/fixtures/` and its
entry in `expected.json`. Then run `--self-test`. Every rule needs one case
that must flag, and one realistic near-miss that must not flag.

## Commands

| Command | What it does | Reference |
|---|---|---|
| `audit [target]` | Find deceptive patterns in a page, a flow, or a codebase. Give a graded report with evidence. | [references/audit.md](references/audit.md) |
| `review [diff/PR]` | Gate a change set. Flag only the patterns that the change adds. | [references/audit.md](references/audit.md), review mode |
| `fix [target]` | Remediate findings in place, and keep the business goal. | [references/remediate.md](references/remediate.md) |
| `redesign [flow]` | Rebuild a conversion-sensitive flow honestly from the start. | [references/redesign.md](references/redesign.md) and the domain reference |
| `rewrite [copy]` | Write honest versions of manipulative microcopy. | [references/copy.md](references/copy.md) |
| `explain [pattern]` | Teach a pattern: its mechanism, examples, law, and honest replacement. | [references/taxonomy.md](references/taxonomy.md) |
| `scan [target]` | Run the detector only, with no LLM analysis. | This file, section above |

Routing:

- An explicit or clearly implied command: load its reference and follow it. If
  two commands fit equally, ask once.
- No command, but a target ("check my pricing page for dark patterns", a
  pasted screenshot, a URL): run `audit`.
- Something new to build (a cancellation flow, a cookie banner, a checkout):
  follow `redesign`. Load the matching domain reference before you write code.
  Then the flow is honest from the start, and it needs no audit afterward.

## Domain references

Load the reference that owns the surface. Load
[references/taxonomy.md](references/taxonomy.md) whenever you classify or grade
a finding precisely.

- [references/consent.md](references/consent.md): cookie banners, privacy
  consent, and preselection. It states what symmetric consent requires.
- [references/commerce.md](references/commerce.md): checkout, pricing display,
  subscriptions, trials, and cancellation. It holds the signup-to-cancel
  symmetry test.
- [references/legal.md](references/legal.md): a map of regulations (FTC, EU
  UCPD, GDPR, ePrivacy, DSA, CRD, and others) to justify fixes to
  stakeholders. It is information, not legal advice. It has a review date, so
  check each rule before you cite it.

## Output expectations

Audit and review findings use this shape. Write one block per finding, ordered
by severity:

```
[SEVERITY/confidence] pattern-name (taxonomy id) — file:line, URL + step, or frame
  Evidence: the exact copy, code excerpt, or measured asymmetry
  Mechanism: what the user falsely believes or is coerced into
  Fix: the honest replacement, preserving <business goal>
  Exposure: relevant regulation, if any (see legal.md)
```

End every audit with three parts:

1. The asymmetry summary: steps, weight, and information for each competing
   path.
2. The list of items that you checked and found legitimate.
3. A fix order by priority. First fix the critical findings that create legal
   exposure. Then fix the findings with the highest ratio of harm to effort.
