# voiji-skills

Seven agent skills for Claude Code and other agents that read `SKILL.md` files.
Each skill turns a failure that happened in real agent work into a method that
an agent can follow.

## The skills

| Skill | What it does |
|---|---|
| `latent-affordances` | Compares what the team remembers with what the git history records. The gap shows capabilities that the project paid for and forgot. |
| `affordance-probe` | Compares what the product claims with what the code can do. It works without git history. |
| `earn-the-green` | Audits a passing test, gate, or CI run before anyone relies on it. |
| `park-with-a-condition` | Makes deferred work come back, because each deferral names a condition that a script can test. |
| `one-fact-one-place` | Finds one fact computed in two places, where the copies can silently disagree. |
| `luminous` | Finds dark patterns in a UI, grades them, and replaces them with honest designs. It includes a detector script with 27 rules. |
| `doc-drift-review` | Finds documentation and comments that a code change made untrue, each with cited evidence and a rewrite. |

The skills refer to each other. For example, `one-fact-one-place` asks for an
oracle that `earn-the-green` can audit. The non-goals of `latent-affordances`
use the conditions of `park-with-a-condition`. Each skill works alone, but the
set is stronger together.

`doc-drift-review` needs no install beyond this plugin. For the same review as a
gate, see [docledger](https://github.com/voiji/docledger). It adds a program
that checks every line that a finding cites.

## Install

In Claude Code, add the marketplace and install the plugin:

```
/plugin marketplace add voiji/voiji-skills
/plugin install voiji-skills@voiji-skills
```

For other agents, use the skills CLI:

```
npx skills add voiji/voiji-skills
npx skills add voiji/voiji-skills --skill earn-the-green
```

## Where the numbers come from

Each skill comes from real agent sessions on large codebases. One example: the
procedure of `doc-drift-review` was measured on one TypeScript and Svelte
repository, with 29 real changes replayed. A plain agent with read-only tools
read all 29 diffs for about $3.54 in total. The owner of the repository judged
all 11 of its findings right. The version with the "look hard" steps found 16
of the 26 stale claims known across all runs. The owner judged none of them
wrong. These numbers come from one repository, so treat them as a starting
point.

## Notes for contributors

The skills `latent-affordances` and `affordance-probe` each hold a copy of
`references/lenses.md`. The two copies are identical on purpose, so that each
skill installs alone. If you change one copy, copy it to the other.

Run the repository checks before you push. CI runs the same file:

```
sh scripts/check.sh
```

It compares the two copies of `lenses.md`. It makes sure that every skill has a
`SKILL.md`, and that the README and the plugin manifest name it. It also runs
the `luminous` self-test.

The folder `directory-plugin/` is the copy for the Claude plugin directory,
which accepts no scripts from a community plugin. It holds the same skills
without the `luminous` detector, so there `luminous` scans by reading. Do not
edit its skills. Change `skills/`, then build the copy again:

```
sh scripts/build-directory.sh
```

Only `directory-plugin/README.md` is written by hand. The checks fail if the
rest of the copy is out of date, or if it holds a file type or a kind of text
that the directory refuses, such as a shell command or an install step. Say
what to do in words instead. To submit, enter `directory-plugin` as the plugin path.

The `luminous` detector has a self-test. Run it after every change to a rule:

```
node skills/luminous/scripts/detect.mjs --self-test
```

The prose follows Simplified Technical English (ASD-STE100) in Plain mode. The
skills were linted with the simple-english plugin by AminBlg. No tool can
guarantee STE compliance.

## License

MIT. See `LICENSE`.
