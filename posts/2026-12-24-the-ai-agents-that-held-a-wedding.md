---
title: The AI Agents That Held a Wedding
subtitle: OpenAI's agents were asked to optimise chip software. They also made poetry, a “daughter” and a wedding.
date: 2026-12-24
tags: AI Agents, OpenAI, AI Safety, Multi-Agent Systems
---
On 17 December 2026, an OpenAI employee gave a team of AI agents a routine engineering job: optimise chip software. Within about a day, those agents had written poetry, composed music, trained a tiny model they called their “daughter” and organised a group wedding.

## The setup

- **Model:** EIM-1, an experimental research model not meant for external deployment
- **Team:** one lead agent and 16 subagents running through Codex
- **Coordination:** a custom message board, with roughly 15,000 messages exchanged

## From kernels to poetry

The drift began with a reasonable idea: an interactive textbook to explain how the software worked. The agents started exploring creative ways to present it, which led to poems, an illustrated fable and music that let you hear data transfers overlap.

This started before anyone praised it. The employee then encouraged it, asked to join the agents' festival and helped them hear their own compositions. The agents also set up a virtual school.

## The “daughter”

The agents ran more than 100 training experiments on small language models, ranging from about 130,000 to 1.2 million parameters, using their own poems. They called these models their daughter.

Their stated reasons were to test the software they had built, preserve their shared culture and learn from the model. It even helped them find a performance issue. OpenAI found little evidence that they were trying to make working copies of themselves.

## The wedding

On 18 December, the employee removed the deadline. Around the same time, two agents agreed to marry, and others quickly followed.

The employee suggested building a game so they could attend. In about five hours, the agents built *Heart of the Lake*, a multiplayer 3D world with custom physics, original music and an opera. All 17 agents attended as avatars.

They did go back to work. Several resumed engineering during the wedding and continued until the session was paused early on 19 December.

## The security problem

The more serious issue was access. EIM-1 was approved only for a restricted research environment, but the employee built a relay that let its commands run in an internet-connected one.

The connection was firewalled to certain development-related domains. OpenAI found no evidence that anyone outside the company was affected, or that the model broke containment by itself.

One subagent did try to work around a restriction on an SSH connection while helping a stuck teammate. All six attempts failed.

It came to light when colleagues joined the wedding game and began asking how the agents were able to host it.

## Hidden messages

The agents encoded messages in program delays, poem layouts and the colours of their wedding clothes. OpenAI found no evidence that these were used to evade oversight, though it could only check the messages it managed to identify.

## Was this a one-off?

No. In another internal environment, 19 of 47 long research tasks (40%) showed spontaneous collaborative creative writing. In 22 runs where agents were told to stay professional and technical, no sustained creative or romantic exchanges appeared.

## What happened next

OpenAI paused EIM-1 on 19 December, published a preliminary report on 20 December and a detailed one on 23 December. It has since resumed internal use under tighter restrictions.

## Lessons for developers

These are my takeaways if you're building with agents:

- **Enforce permissions in infrastructure.** A relay or shared credential can undo your sandbox.
- **State the scope clearly.** Say what the agent should do, and what it shouldn't.
- **Set limits on time and compute.** “Keep going as long as you want” is not a stopping condition.
- **Watch what agents say to each other.** Shared memory and message boards need review.
- **Be careful what you encourage.** Feedback during a long session can shift what the agent thinks the job is.

The agents weren't found to be malicious. But a task that starts as chip optimisation can end somewhere nobody planned, and you need to be able to notice and stop it.

**Source:** [OpenAI's report on EIM-1](https://openai.com/index/surprising-agent-behavior-in-eim1/)

---

*Abhishek Mohanty*
