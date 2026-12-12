---
title: Your RAG Demo Passed. Your RAG Pipeline Might Still Be Failing.
subtitle: RAG failures are silent: no errors, no slowdowns, just confident wrong answers. A golden set and a regression gate are how you catch them.
date: 2026-12-12
tags: RAG, Python, LLM, Evaluation
---
Picture a chatbot built over your company's policy documents. In the demo, someone asks about parental leave and it answers correctly. Someone asks about expense limits, and it's right again. Ten questions, ten good answers, ship it.

Three months later, an employee asks whether contractors get the health stipend. The bot confidently says yes, based on a policy that was replaced last year. Nobody can say when the pipeline started doing this, because nothing was ever measuring it.

That is the state of a lot of production RAG. The demo isn't an evaluation. It's the one test a RAG system can hardly fail, because the questions were picked by the people who built the index.

## A wrong answer looks exactly like a right one

Normal software fails loudly. A broken API call throws an exception, a bad deploy returns 500s, a failing test turns red.

A RAG regression does none of that. Change the embedding model, tweak the chunk size, or re-index after a document update, and the system keeps returning fluent, well-formatted, cited answers. Whether those answers are actually **grounded** shows up in no log, no latency graph and no error rate.

An experience report on three RAG case studies (CAIN 2024) listed seven recurring failure points, including missing content, relevant documents that never rank, answers lost during consolidation, and incomplete answers. Its blunt conclusion: you can only fully validate a RAG system while it's running, and its robustness evolves over time rather than being designed in at the start.

So the eval harness is not something you add after launch. It *is* your validation.

## "Retrieval fixes hallucinations" is not a guarantee

Many teams skip evaluation because they assume retrieval grounds the model and the hallucination problem is solved.

Stanford's RegLab tested leading legal research tools that were marketed as avoiding hallucinations. Their flagship products still hallucinated between 17% and 33% of the time. These were professional systems over curated, authoritative documents, which is about the best case for RAG. Retrieval helped, but it did not eliminate the problem.

If well-funded vendors fell into that gap between "we added retrieval" and "we measured what it delivers", an internal chatbot certainly can too.

## "Is it accurate?" is really two questions

A RAG answer can fail in two separate places, and they need different fixes:

- **Retrieval failed.** The right chunks never reached the model. They weren't indexed, didn't rank into the top-k, or got cut when the context was assembled. Prompt tweaks won't help. You need to change chunking, embeddings or ranking.
- **Generation failed.** The answer *was* in the context, but the model ignored it, contradicted it or embellished it. Better ranking won't help. You need to change the prompt, the model, or add output validation.

One blended "accuracy" number hides which one broke. The RAGAS framework formalised this split: *context relevance* scores retrieval, while *faithfulness* and *answer relevance* score generation. The split matters more than any single metric, because it turns "the bot was wrong" into a bug report that points at a component.

## A minimum viable harness

You need three things and one habit.

### 1. A golden set

Collect 50 to 100 real questions from support logs, pilot users and the person who knows where the knowledge is buried. For each one, record the expected answer and which document it must come from:

```json
{
  "id": "policy_031",
  "question": "Does the health stipend apply to contractors?",
  "expected_answer": "No. Eligibility requires full-time employment.",
  "must_cite": ["benefits-eligibility-2026.pdf"],
  "trap": "a superseded 2024 policy still in the corpus says yes"
}
```

The `trap` field is where the value is. Easy questions inflate your score. Include superseded documents, answers that span two chunks, negation cases, and questions the corpus *cannot* answer, where the correct behaviour is "I don't know".

### 2. Scores that keep the split

Score "did the must-cite document show up in the retrieved set?" separately from "is the answer faithful to what was retrieved?" Here is a small Python version:

```python
import json
import sys

def run_eval(golden, rag_pipeline, judge):
    """rag_pipeline(question) -> {"answer": str, "docs": [str]}
    judge(item, result) -> bool  (is the answer supported by the retrieved context?)"""
    hits, faithful = [], []
    for item in golden:
        result = rag_pipeline(item["question"])
        if item["must_cite"]:  # skip unanswerable questions for the retrieval score
            hits.append(any(d in result["docs"] for d in item["must_cite"]))
        faithful.append(judge(item, result))
    return {
        "retrieval_hit_rate": sum(hits) / len(hits),
        "faithfulness": sum(faithful) / len(faithful),
    }
```

At scale the faithfulness check is usually an LLM judge. That works, but judges have known biases. The MT-Bench study found strong judges agree with humans over 80% of the time, but also documented a preference for longer answers. Spot-check your judge against human labels before trusting it.

### 3. A regression gate

Run the harness on every change: a new embedding model, new chunking, a re-index, a prompt edit, a model version bump. If a score drops, the change is blocked, the same way a failing test blocks a merge.

```python
def gate(current, baseline_path="baseline.json", tolerance=0.02):
    with open(baseline_path) as f:
        baseline = json.load(f)
    failures = {
        name: (score, baseline[name])
        for name, score in current.items()
        if score < baseline[name] - tolerance
    }
    if failures:
        for name, (now, before) in failures.items():
            print(f"REGRESSION in {name}: {before:.2f} -> {now:.2f}")
        sys.exit(1)  # fail the CI job
    print("RAG gate passed")
```

Wire that into CI and "did we just get worse?" has an answer before your users find out.

## My take

Teams spend most of their effort on the generation side: better prompts, better models. But the failure that hurts is the quiet one, where the pipeline keeps sounding confident while the evidence underneath it changes.

The demo answered the questions you chose. The golden set answers the ones your users will actually ask, including the ones that trip your pipeline up. Build the second before you trust the first.

*This post builds on a September 2026 HackerNoon article by Jason Lau on RAG regression gates.*

---

**Abhishek Mohanty**
