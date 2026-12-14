# Lenses

Apply the four lenses below, one after the other, to the corrected inventory
from Pass 2.

## 1. Engine inventory

Write each capability as a general engine, not as a feature. "A diff engine:
snapshot, compare, patch" is an engine. "Compare two versions" is a feature.
For each engine, ask what else it can do that nothing asks it to do now.

Each item needs an anchor: a commit hash or a `path#symbol`. An item without an
anchor is a claim, not an inventory entry. Remove it, or mark it as unproven.

## 2. Latent reuse, ranked

A latent affordance is an existing capability plus a use case that nothing
serves yet. The missing part is plumbing or UI, not new physics. Rank the items
by payoff: user value divided by the new machinery that the item needs. A
nearly free item ranks above a big one.

Each item gives three things:

- the capability, with its anchor
- the use case that nothing serves
- the reason that it is cheap: what exists, and what is missing

The list has 8 items or fewer. An unranked list shows that the ranking work did
not happen.

## 3. The scissors test

Scissors do more than cut. They make "cut" a category that people think in.
Ask what new way of thinking the finished tool gives its users. Write the
answer as a short thesis. For example, a budgeting app can have the thesis
"every number shows where it came from".

Then sort all candidate work into three groups:

- creates the category: the work moves the tool toward the thesis
- completeness: the work is necessary, but it does not change what the tool is
- dilutes the thesis: these are the non-goals

## 4. Non-goals

Always name some non-goals. The thesis limits ambition as much as it directs
it. Some work pulls a product past its purpose, for example a note-taking app
that grows a video editor. That work is a non-goal, even though the team can
build it.

Record each non-goal the way the park-with-a-condition skill records a
deferral. Write what it is, and the condition that ends it as a non-goal. A
person or a script must be able to test that condition today. "Never" is a
valid condition only as `human`, with the open question written out.

## Output budget

The full reflection is about three pages long. Each ranked list has 8 items or
fewer. The selection is the analysis.
