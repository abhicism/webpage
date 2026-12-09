---
title: AI Says It Cracked a 100-Year-Old Math Problem. Who Checks the Proof?
subtitle: OpenAI claims an unreleased model disproved the smooth 4D Poincaré conjecture, and checking the proof is the real challenge.
date: 2026-12-09
tags: AI, Mathematics, OpenAI, Formal Verification
featured: true
---
On December 4, OpenAI posted six manuscripts claiming that one of its unreleased AI models has **disproved the smooth four-dimensional Poincaré conjecture**, a topology problem that has stayed open for decades. Nature covered it the next day, and it has been the biggest AI story of the week.

## What was claimed

Henri Poincaré asked in 1904 whether a shape that looks like a sphere must really be one. Grigori Perelman proved the three-dimensional version in the early 2000s, and Michael Freedman settled the four-dimensional version in the topological sense back in 1982. The **smooth** four-dimensional version was the piece nobody had cracked.

OpenAI's answer is that the conjecture is false. The papers construct infinitely many "exotic" four-spheres: shapes that are topologically a sphere but cannot be smoothly turned into the standard one. The lead paper runs to 177 pages, and the work approaches the problem from two directions, using Khovanov homology in one and a monopole-based method in the other.

A quick clarification: this is not the famous 3D problem, and it is not one of the seven Millennium Prize Problems.

## The part developers should care about: Lean

OpenAI also released a formalization in **Lean**, a proof assistant where a computer checks every logical step. In theory that should end the debate. In practice it's more complicated:

- An independent tracker reportedly built the Lean theorem from source and found no unfinished steps, and a formal benchmark moved the problem to its "solved" column.
- But those checks were done by machines, and no human expert has reviewed them yet.
- Reports say the Lean proof reaches the main result by a different route than the lead paper, which still needs expert eyes.
- Nature says the work is unverified, and mathematicians told it they had only just begun to read the details.

If you've ever trusted a green CI check without reading the test, you already understand the problem. A formal proof only guarantees that the statement you formalized is the statement you meant. Checking that is a human job.

## It's part of a pattern

One analyst, Damon Binder, counted that 32 of the 100 most-studied open math problems have been resolved since May, more than in 1992 through 2025 combined. His rough estimate puts a typical AI solution at around $100 in compute, though that figure rests on limited data and assumptions.

Anthropic's Levent Alpöge reportedly obtained similar results on this same problem but has not posted them online.

## Why mathematicians are uneasy

The reaction isn't simple excitement:

- Early in October, OpenAI dropped hundreds of papers at once, and three had to be withdrawn because of a sign error.
- A group calling itself the Association for Human Mathematics urged scholars to cut ties with OpenAI, calling the release a display of power rather than scholarship.
- Others argue a proof is a proof no matter who finds it.

There's a real point underneath: mathematics is also about teaching people *why* something is true. Thousands of machine-generated proofs can answer questions faster than humans can understand them.

## My take

Strip away the math and this is a familiar engineering problem. Generation is getting cheap, and verification is becoming the bottleneck. We're going to hit the same wall in code review, in data pipelines, and in anything an agent produces at scale. The teams that do well will be the ones who invest in checking, not just generating.

Whether this particular proof holds up, we'll know in the coming weeks as mathematicians work through it. The process of finding out is the more interesting story.

---

**Abhishek Mohanty**
