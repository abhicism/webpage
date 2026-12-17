---
title: Gemini Live Duplex 1: Google's AI That Listens While It Talks
subtitle: Google's first full-duplex voice model drops the turn-taking, and developers can build with it today.
date: 2026-12-17
tags: AI, Google, Gemini, Voice AI
---
Every voice assistant you've used has the same flaw: it takes turns. You speak, it waits, it answers, and if you interrupt with a quick "yeah" it treats that as a stop button. On December 16, 2026, Google announced a model that tries to fix this.

## What Google launched

Google released two real-time voice models together:

- **Gemini Live Duplex 1** is Google's first full-duplex model. It can see, listen and talk at the same time.
- **Gemini Live 1** is the production-focused sibling. It supports 70+ languages and 2,000+ voices, and it's rolling out to Gemini Live in the mobile Gemini app.

## What "full-duplex" actually means

Normal voice AI is like a walkie-talkie: one side transmits while the other waits. Full-duplex is like a phone call between two people, where both sides can make sound at once.

Google says Duplex 1 weaves your incoming audio, live video and its own speech into one continuous stream. Because of that, it keeps watching and listening while it speaks, without slowing down. That makes natural overlap possible, like a quick "mm-hm" in the middle of an answer, without derailing the whole response.

## The numbers

On the Artificial Analysis Speech-to-Speech Index, Duplex 1 debuts at **#1 overall (90.9)** and Gemini Live 1 sits at **#3 (89.6)**. Both respond with their first audio in under 0.6 seconds.

It's not a clean sweep, though. Duplex 1 doesn't win every individual benchmark, and the index lead doesn't independently verify the claim that it keeps watching live video while it speaks. Treat the leaderboard as a good sign, not the final word.

## Why developers should care

You can try both models in Google AI Studio and build with them through the Live Interactions API:

- `gemini-live-duplex-1` works over **WebRTC and WebSocket**, with async tool calling and Google Search grounding.
- `gemini-live-1` is meant for production voice agents through the Gemini API.

Duplex 1 is mainly designed for English, while Live 1 is the one for global, multilingual apps. If you build web apps, WebRTC and WebSocket support means a browser-based voice agent is now a very realistic weekend project. Vercel's AI Gateway has already added support for both models.

## Safety, briefly

Every audio stream from both models carries an imperceptible **SynthID watermark**, so AI-generated speech stays detectable. As voices get more natural, that kind of built-in provenance is going to matter more.

## My take

The interesting shift isn't the leaderboard score. It's that voice AI is moving from "command and response" toward something closer to a conversation. For developers, the next question is what products look different once an assistant can be interrupted, can interrupt you, and can watch what you're pointing at while it talks.

*Abhishek Mohanty*
