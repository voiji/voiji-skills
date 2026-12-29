---
name: doc-drift-review
description: >-
  When a code change is finished, or when the user asks to review a diff, a PR,
  or a commit, use this skill. It finds documentation and code comments that
  the change made untrue. It reports each stale claim with cited evidence and a
  rewrite. It also sweeps named documents, for example "is the README still
  right?".
---

# Doc drift review

A code change is the moment that documentation goes stale. At that moment, and
only then, the fix costs one sentence. This skill reviews one change for docs
and comments that the code no longer supports.

The skill informs, and it never gates. The reading of a model is not
deterministic. So do not fail a build or block a merge on this review alone.

A documentation claim and the code that it describes are two copies of one
fact. This skill is the documentation half of the one-fact-one-place skill.

## When to run it

- After you finish a change, before you say that the work is done.
- For a review of a diff, a pull request, a commit, or a range of commits.
- As a sweep over named documents. Skip the diff. Read each named file in
  full, and treat every statement in it that you can test as a candidate.

## Who does the reading

A fresh reader does this better than the author of the change. If you can
hand the review to a separate reader, give that reader this file, the diff, and
read-only tools (read, search, list files), and nothing else from your session. If you cannot, do the
review yourself. Work from the diff and the files, not from your memory of what
you wrote.

## Get the change

Use what the request names. Otherwise, use one of these:

- uncommitted work: the git diff against the last commit, staged changes
  included, plus any new untracked files, read in full
- a branch or a pull request: the git diff from the point where the branch left
  its base
- one commit: its message and its diff

For a long diff, read it in parts until you read all of it. Split a diff of
many large files by file, and review each piece. Do not skim the whole diff at
once.

## How to work: look hard, then answer

A review that ends after a few tool calls did not look. Expect 15 to 40 calls
on a change of any size.

1. Read the whole diff.
2. List what the change altered or sits beside. That is every name, signature,
   path, number, count, default, limit, and order of steps.
3. List the statements that you can test, in the touched files and next to
   them. That is every number or count ("N of M", "both", "all callers"). It
   is also every "only", "always", "never", "usually", and "one place".
4. Add every name or path, every line reference, and every "because" about how
   the code behaves. Prose in Markdown, JSON descriptions, and comment text
   count as much as code comments.
5. For each name, path, or number that the change altered, search the whole
   repository for it. Read what each hit claims. Claims about the touched code
   live far from it: in a README, a design doc, or a comment in a caller.
6. Check each candidate with a tool, not from memory. Count by search or by
   reading the lines. Read the code that a "because" or an "only" is about,
   until the code settles the question.
7. Report only what you settled.

## Scope

In scope: claims in the touched files, and claims anywhere else in the
repository about the touched code. A claim that was already untrue before the
change counts.

Out of scope:

- style, typos, and opinions
- missing documentation
- plans and intentions: what someone will do or wants to do
- the policy in a rule for people, such as how to work or what to run
- records: text that describes a moment and does not need to stay true

Records are dated reports, changelogs, archives, meeting notes, and anything
marked as a historical record.

A rule for people can still hold a stale fact. Its policy is out of scope, but
the names, commands, and paths in it are in scope. For example, a README step
that runs a script that no longer exists is a finding.

"It was true at the time of writing" is a defense only for records. Every other
document must be true of the code now.

## Verdicts

- `wrong`: the claim is not true, and it can mislead a reader.
- `stale_wording`: the point still holds, but a name, number, count, path, or
  line reference is out of date.

## What each finding carries

- Where: the file of the claim, and the line where the claim starts.
- Quote: the words of the claim, copied exactly from the file.
- Verdict, and what is true now.
- Evidence: at least one line that you read, quoted exactly, with its file and
  line number. Cite the code or the file that shows it.
- Why: three sentences at most on what settled it.
- Rewrite: the claim, reworded so that it is true. It is a proposal. Do not
  apply it unless the person asks.

A comment line is evidence only of what the comment says, never of what the
code does. The lines of the claim are not evidence for the claim (see the
earn-the-green skill).

Present the findings as a short list, the most misleading first. Example:

- **Queue guide, line 42, `stale_wording`**
  - Claim: "Retries happen three times before the job is dropped."
  - Now: five attempts
  - Evidence: line 12 of the retry module sets `MAX_ATTEMPTS` to 5.
  - Why: `MAX_ATTEMPTS` is the only bound on the retry loop at line 30.
  - Rewrite: "Retries happen five times before the job is dropped."

In a real finding, give the full path of each file with its line number.

## No guessing

- Your reason can need a hedge word, such as `probably`, `likely`, `seems`,
  `appears to`, `might`, or `I assume`. Then you did not finish looking. Look
  further, or leave the claim out.
- In the rewrite and in "what is true now", write `may` only for what the code
  leaves open (`may return null`). Never write it for what you did not check.
- Before you report, open each line that you cite once more. Make sure that the
  quoted text is on it. A citation that does not match its file voids the
  finding.
- An empty list is a good answer after you did steps 5 and 6 for every
  candidate and found nothing untrue. It is not a way to finish early.
- One run finds a different subset of stale claims than the next run. For an
  important change, a second pass is worth its cost.

## After the report

Do not edit documentation or comments unless the person asks. If they ask,
apply the rewrites that they accept and nothing else.

The skill keeps no memory between runs. In one conversation, a finding that the
person dismissed does not come back as new. For a dismissal that must survive
across runs, record it in the project with a condition (see the
park-with-a-condition skill). Read that record before you report.
