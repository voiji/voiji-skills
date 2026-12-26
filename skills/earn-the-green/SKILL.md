---
name: earn-the-green
description: >-
  When a check, test, probe, gate, or CI run reports success, and someone is
  about to rely on that success, use this skill. Use it before a merge, a
  report, or the closing of work that depends on the pass. It audits whether
  the pass was earned. Typical requests: "is this actually tested", "can we
  trust this pass", "prove the test works".
---

# Earn the green

A green result is a claim. Most of the cost of a false green comes later, and
the person who trusted it pays.

This skill is the audit that turns a reported pass into evidence. Every
unearned green has the same cure: ask what makes the check go red, and then
make that happen.

## Which greens to audit

Always audit a green that something is about to depend on: a merge, a report to
a person, a closed issue, or a deleted fallback. You can leave a green
unaudited while nobody acts on it. But report it as "not audited", never as
"passed".

## The five questions, in order

Stop at the first question that fails. Each question is cheap. The order is by
how often each question catches a problem. Report the questions after a
failure as "not reached", not as "passed".

### 1. Did it run?

The exit code is not the verdict. The counts that the run prints are the
verdict.

- A test script printed `error: Script not found` and exited with 0.
- When grep counts matches, it exits with 1 for zero matches. In a chain where
  each step needs the success of the last one, a successful step can then skip
  the next step without a word.
- A linter can exit with 0 and report 136 warnings.
- A wrong subcommand can print the usage text and exit with 0. A run with zero
  tests then looks like a pass.

Find the line where the tool says what it did, such as `N passed`, `M files`,
or `0 findings`. Read that line. If the tool prints no such line, that is a
finding by itself.

Never take an exit code through a pipe. A pipe reports the status of its last
stage, not of the check that feeds it. If you must use a pipe, capture the
status of the check first, or read the status of each stage.

### 2. Did it measure anything?

A check that compared nothing must not report success.

- A probe counted `FAIL` but not `VACUOUS`. The element that it sampled was
  never drawn, so it printed `0 FAIL` and exited with 0. It was unable to fail
  on the bug that it was written for.
- A probe accepted a scenario name that did not exist. It typed nothing,
  compared nothing, and reported `0 FAIL`. The record said "0 FAIL on all six
  scenarios", but only five scenarios existed.
- The random generator of a property test had a period of 2 in its low bit.
  One of its two markers was never planted in 2000 trials. A mutant that broke
  the predicate passed 90 of 90 runs.

Ask what the vacuous path is, and whether it scores as a pass. Can the check
report success after it compared zero things? For a random generator, print the
distribution. Do not assume coverage that you did not count.

### 3. Is it aimed at the value that the code uses?

The most common shape is a test of a pure predicate one layer above the place
where the code uses the value.

- A refactor cited 25 tests, and all of them called the other function. An
  inverted new gate left every one of them green.
- A method existed with no caller anywhere, and the board recorded the row as
  fixed. From outside, a method with no caller looks the same as a fix.
- A fix was written as prose in a diff, and the old code stayed. The formatter
  removed the unused import. The reported "3/3 green" measured the old oracle.

The test is this: mutate the production code and watch the check go red. If it
stays green, it is not aimed at that code. Pin the wiring, not only the method.

### 4. Can it fail here?

A check that cannot go red in this environment is not a check in this
environment.

- A gate that launched a browser passed on local machines and failed on every
  CI run, because CI had no browser. It was unable to fail on any machine that
  the team watched.
- A lint rule forced on from the command line does not beat a suppressing
  `overrides` entry. So a simple "turn the rule on and look" test reports clean
  over every suppression that it must retire.

Ask what must be true for this check to go red, and whether that state is
reachable from where the check runs.

### 5. Who reads the verdict?

- A real check stayed red for weeks with real errors. Nobody registered the
  script in the gate set. A check that nothing runs does not exist.
- Findings in a session scratch folder are enforced by nothing, and the
  session deletes them.
- A verdict that nobody reads is the same as no verdict.

## Falsify, then falsify in a different way

Revert your fix and watch the check go red. That proves that the check notices
absence. It does not prove that the check discriminates.

Also break the code in a different, plausible way. Use the mistake that a
person is likely to make next. For example, put a recorder in a per-event
setter instead of at the gesture boundary. A suite that catches only deletion
passes that change. The standard is two falsifications with two different
signatures.

## When a green and a red disagree, suspect the instrument

- Three bisect runs all went red, but with a `TypeError` in the test process.
  The spec never reached the product. Three red runs with no information
  looked exactly like a result. The team discarded them.
- A unit test failed at a load of 12 and passed three times at a load of 17.
  The higher load disproved "it fails under load" and forced a search for the
  real cause. The test stubbed `requestAnimationFrame` but not
  `performance.now`, so it measured the machine and not the animation.
- To tell a flaky test from a defect, run it again under harsher conditions.
  Never run it again and again until it goes green.

## Audit the new gate against its own delivery

The author of a detector has the blind spot that the detector looks for. So the
merge of the detector itself is the most likely place for the defect. Examples:

- A gate runner that enforced "one fact, one place" derived the list of browser
  gates in two places. CI stayed red for seven pushes because of the
  disagreement.
- A census of duplicate derivations shipped its own fix with zero oracles.
- An anti-rot gate fired on its own merge and caught eighteen rows without a
  condition.
- A detector for false greens matched its own source, because its pattern must
  contain the string that it looks for.

So run the new check against the commit that adds it, and against the tree
that it lands in, before you trust it anywhere else. A clean report on its own
delivery is a reason for suspicion, not relief.

## Compare by membership, never by count

A suite reported the same totals as its baseline, but the members changed. One
spec started to pass, and a real regression started to fail. A count cannot
see a balanced pair of one miss and one gain. Compare the names.

## Output

For each claim that you audit, give these items:

- The verdict line that you read, quoted, and where it came from.
- The questions that it passed, failed, or did not reach. Also the questions
  that you did not answer.
- The mutation that you applied, and its result, for a check that reached
  question 3. A check that did not run, or measured nothing, has nothing to
  mutate.
- One of two marks: `CONFIRMED` by execution, or `PLAUSIBLE` from reading.

Never mix the two marks. Report an unaudited green as unaudited. "Owed" means
"not done".
