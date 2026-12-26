# voiji-skills

Seven agent skills. Each skill turns a failure that happened in real agent work
into a method that an agent can follow.

## The skills

| Skill | What it does |
|---|---|
| `latent-affordances` | Compares what the team remembers with what the git history records. The gap shows capabilities that the project paid for and forgot. |
| `affordance-probe` | Compares what the product claims with what the code can do. It works without git history. |
| `earn-the-green` | Audits a passing test, gate, or CI run before anyone relies on it. |
| `park-with-a-condition` | Makes deferred work come back, because each deferral names a condition that a script can test. |
| `one-fact-one-place` | Finds one fact computed in two places, where the copies can silently disagree. |
| `luminous` | Finds dark patterns in a UI, grades them, and replaces them with honest designs. |
| `doc-drift-review` | Finds documentation and comments that a code change made untrue, each with cited evidence and a rewrite. |

Each skill works alone, but the set is stronger together.

## What the plugin contains

The plugin contains only instructions in Markdown. It has no scripts, hooks, or
MCP servers. It asks for no credentials, and it sends no data to its author.
The skills guide Claude, which uses the tools that you already allow, for
example to read files and git history.

The [source repository](https://github.com/voiji/voiji-skills) also holds a
version of `luminous` with a detector script. In this version, Claude does that
scan by reading.

## License

MIT. See `LICENSE`.
