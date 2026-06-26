---
# This is a COMPLETE, merged take — use it as a model.
# You only fill the plain fields (title, author, the 5 axes, timeline, risk_percent)
# and the write-up below. The bookkeeping fields marked "auto" are stamped for you
# at merge time — you don't need to add them yourself.

id: example--oracle-not-agents      # auto: stamped at merge
author: example-user
title: "AGI should be a boxed oracle, never an autonomous agent"
created: 2026-06-26                  # auto: stamped at merge
version: 1                           # auto: bumps each time you revise
revisions: []                       # auto: log of {date, summary} as your view evolves

# --- the spine ---
form: oracle
architecture: world-model
substance: silicon
purpose: tool
control: locked-down

# --- the two numbers ---
timeline: 2030s
risk_percent: 45

# --- derived ---
faction: [cautious-oracle]           # auto: derived from your axes
tags: [no-agents, boxing, interpretability]
---

## My take
AGI should be built as a question-answering oracle with no ability to take actions in
the world on its own. It can reason, model, predict, and explain — but every action that
touches reality must pass through a human who chose to take it. We should deliberately
*not* build autonomous agents that pursue goals unsupervised.

## Why
Capability and autonomy are separable. Almost all the value of a superhuman intelligence
comes from its *reasoning* — diagnosing disease, designing materials, proving theorems.
Almost all the *danger* comes from letting it act on the world directly and at scale. A
boxed oracle gives us the upside while keeping a human in every loop that matters. Agents
that set and pursue their own subgoals are exactly the configuration where alignment
failures become irreversible.

## What would change my mind
If interpretability matured to the point where we could read and verify an agent's goals
and plans in real time — well enough to *prove* it won't pursue a harmful subgoal — then
the safety case for keeping it boxed would mostly collapse, and the productivity cost of
the human-in-the-loop bottleneck would no longer be worth it.
