# Detector: the bundled script

This file is present only in copies of the skill that bundle the detector.

`scripts/detect.mjs` scans HTML, JSX/TSX, Svelte, Vue, Astro, MDX, JS/TS,
CSS/SCSS, and JSON locale files. It has 28 rules and no dependencies. It needs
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

In review mode, scan only the changed files:

```
git diff --name-only <base>... | xargs node <skill-dir>/scripts/detect.mjs --fail-on high
```

The detector skips deleted files with a warning. On a codebase with existing
findings, add `--baseline` so that only new findings fail.

## Change a rule

If you change a rule, add or adjust a fixture in `scripts/fixtures/` and its
entry in `expected.json`. Then run `--self-test`. Every rule needs one case
that must flag, and one realistic near-miss that must not flag.
