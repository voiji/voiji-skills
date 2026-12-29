---
name: affordance-probe
description: >-
  When the user wants to find value that a codebase holds but does not use or
  offer, use this skill. It compares what the product claims with what the code
  can do. With git history, it can also find what the team built and forgot.
  Typical requests: "what can this code already do that we do not use", "find
  hidden capabilities", "what is built but not exposed", "reflect on what we
  built", "what did we forget we can do", "what is this project becoming".
---

# Affordance probe: latent affordances found in the code

This skill compares what the product claims with what the code can do. Surplus
is a capability that the code has and that no user surface offers. The project
paid for it, and only plumbing is missing.

The skill needs no git history and no project memory. It works on a fresh
clone, a squashed import, or an inherited codebase. Use it on your own project
too, to get the answer from the code instead of from the team.

If the user asks for a reflection on what the project built, forgot, or is
becoming, and the project has git history, also do the pass in
`references/history.md`. Do it after Pass 1 and before Pass 2.

## Pass 1: the claimed product, frozen before you read code

Read only the surfaces that a user sees:

- the README, the docs, the help pages, and the changelog
- the UI routes, menus, and screens, from the router and the menu definitions,
  not from the components behind them
- the CLI command list and its help output
- the public API: exported entry points, documented endpoints, and schema files

Write the claimed product as a list of capabilities, in the words of the
product. Freeze it: write the list to a file before you read any implementation
code. Pass 2 is compared against that file.

## Pass 2: the capable product

Read the code. Make an inventory of every module root, such as each `src/`,
`lib/`, or package. Do not stop at the module that holds the UI.

Then look for the shapes where surplus hides. Each shape is a search image, not
a rule:

- An engine wider than its callers. The function takes general parameters, but
  every call site passes the same constant. The unused generality is the
  affordance.
- Work that the code computes and then discards. Examples are ignored return
  values and fields that the code writes but never reads. Others are a full
  parse where the caller uses one field, and a result richer than any consumer
  needs.
- Orphans. Examples are exports with no importer, handlers with no route,
  commands with no menu entry, feature flags that are always off, and
  environment variables that no document names.
- An internal format. A serializer, an AST, an intermediate representation, or
  a schema can become an import, export, diff, or automation surface.
- A seam with one implementation. Examples are a registry with one plugin, an
  interface with one implementor, and a strategy table with one row. Somebody
  already paid for the extensibility.
- Reach that only tests have. The tests exercise a behavior that no user
  surface can reach. The tests prove that the behavior works.
- Pairs that nobody combined. Two capabilities exist separately, and the
  product never offers them together. For example, an undo stack and a diff
  engine together give a history view.

For each candidate, give the anchor (`path#symbol`) and one mark. The mark
`CONFIRMED` means that you ran the code in a test, a REPL, or a script, and it
did the thing. The mark `PLAUSIBLE` means that you only read the code. Never
mix the two marks (see the earn-the-green skill). Code that nobody ran for this
purpose is `PLAUSIBLE`.

Before a candidate counts, do two more tests.

Get each "no caller", "one caller", or "zero consumers" claim from a reference
or graph query. Examples are parsed imports, an LSP, or a code index. Do not use
text search. Text search matches comments and similar names, and it misses
callers in large files. Every orphan claim depends on this test.

Search the specs, plans, issues, and board before you call a capability hidden
by accident. A capability with a written plan is scheduled work, not surplus.

## The diff: surplus

The surplus is what the code can do, minus what the product claims. Give each
item its anchor, what it can do, the missing surface, and its mark. Also list
the reverse: claims that the code cannot support. That list is usually short,
and it is urgent.

## The lenses

Apply `references/lenses.md` to the inventory. It holds four lenses:
engine inventory, ranked latent reuse, the scissors test, and non-goals. If you
find a duplicate on the way, give it to the one-fact-one-place skill. Note it
in one line and continue.

## Output contract

Stay within the budget in `references/lenses.md`. Give four parts, in this
order:

1. Claimed against capable: the surplus list, then the list of claims that the
   code cannot support.
2. The ranked latent-reuse list. At equal payoff, rank `CONFIRMED` items above
   `PLAUSIBLE` items.
3. One thesis, or two, with the 2 or 3 gaps between the project and the thesis.
4. The non-goals, each with a condition.

If you did the history pass, mark the surplus items that the team forgot. Then
add the convergence debt and the values between parts 2 and 3.

Save the result under the exact heading `## Affordance probe (YYYY-MM-DD)` in
the durable document of the project. If there is no clear place, ask the user
where.

A later run must not copy the answer of an earlier run. If you find a section
under that heading, or under a heading that starts with `Latent-affordances
reflection` or `Reflection` and has a date, skip its text. If you read some of
it by accident, say so in the output.

## Anti-patterns

- Reading implementation code before you freeze Pass 1. The claimed product
  then absorbs what the code shows, and the diff collapses.
- A list of every unused export. Dead code is not an affordance. An affordance
  has a use case that it serves. No use case means no entry.
- A `PLAUSIBLE` item reported as working.
- A feature tour of the code instead of a capability inventory.
