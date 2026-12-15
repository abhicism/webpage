---
title: One Azure Storage Fault Grounded 287 IndiGo Flights
subtitle: A Microsoft cloud outage cancelled 12% of India's largest airline's schedule in a day. Here's what happened and what builders should take from it.
date: 2026-12-15
tags: Cloud, Azure, Outage, System Design
---
On Monday, December 14, India's largest airline cancelled 287 flights. No weather event, strike or aircraft fault was behind it. A storage problem in Microsoft's Azure cloud took down the systems IndiGo uses for reservations and check-in.

## What happened

According to Microsoft's status update, the incident began at around 10:50 pm IST on December 13 and ran until roughly 10 am IST on December 14. Reports say IndiGo's systems started failing around 12:45 am.

IndiGo restored its digital systems by about 6:30 am, but a restored system doesn't mean a restored schedule. Aircraft and crews were out of position, so the airline cancelled flights to contain the knock-on effects. By Tuesday morning, full normalisation still hadn't been confirmed.

## The numbers

India's Ministry of Civil Aviation put the damage at:

- **287** cancellations out of **2,253** scheduled flights, nearly 13% of the day's schedule
- **51,264** passengers affected
- **31,134** passengers rebooked and **3,497** who opted for refunds, as of the ministry's figures
- **Delhi** worst hit with 90 cancellations, then Mumbai (53), Kolkata (46), Hyderabad (43) and Bengaluru (42), with Chennai around 40

FlightAware also counted 812 IndiGo flights delayed. Passengers reported long queues, packed terminals, trouble getting boarding passes and little assistance. Indian Railways announced six special trains to help stranded travellers.

## It wasn't only an airline problem

Azure services that depend on the affected storage, including virtual machines and databases, also had disruptions. Microsoft said the outage did not hit all storage resources in the affected regions, which is the nature of these failures: partial, and hard to predict.

The same day, Microsoft reported separate "network-level issues" affecting Microsoft 365 in Europe (Word, Teams, PowerPoint and Outlook), and said it was still investigating that one.

It also followed a global Outlook and Teams outage on November 12, which lasted more than five hours. That one only disrupted airline email support: IndiGo and Akasa said flights were unaffected, although SpiceJet reportedly cancelled a few Delhi flights.

## What caused it

The honest answer is that the full root cause hasn't been published yet. A preliminary investigation attributed the outage to a faulty Microsoft deployment that affected cloud storage across multiple regions. Microsoft said it identified the cause, stopped the issue from spreading and restored services, and that engineers were clearing residual impact.

Treat that as an early finding. Microsoft's post-incident report will say more.

## The response

- The government said IndiGo must process full refunds for cancelled flights as quickly as possible.
- Days earlier, on December 10, the DGCA had advised all airlines to have alternative systems ready to keep operating through an IT outage.
- Trade body CTI has called for a DGCA probe and for safeguards making backup systems mandatory for critical aviation services.
- IndiGo's shares fell about 1.5% on the day.

The market backdrop matters too. IndiGo carries nearly two-thirds of India's domestic passengers, and with the Air India group controls more than 90% of the market. When the biggest airline stalls, there's little spare capacity for passengers to move to.

## What builders can take from this

I don't know how IndiGo's architecture is set up, so none of this is a verdict on their engineering. But the pattern is common enough to learn from:

- **Know what your critical path depends on.** If check-in can't run without one cloud region's storage, that storage is part of your safety system.
- **Multi-region is not multi-cloud.** The reported fault crossed multiple regions. Spreading across regions inside one provider helps, but it doesn't remove provider-level risk. Many companies accept that trade-off for simplicity, and it's worth deciding on purpose.
- **Design a degraded mode.** The goal isn't zero downtime. It's being able to keep doing the essential 20% (manual check-in, cached bookings) when the platform is down.
- **Rehearse recovery, not just failover.** The restart took hours. The schedule took far longer to untangle. Recovery time includes everything downstream.
- **Practice the manual fallback.** A backup process nobody has tried is a document, not a backup.

## My take

Cloud outages are not rare enough to be treated as freak events anymore. The real question is what happens to your users in the hours after a provider goes down.

For most of us building apps, the stakes are lower than a grounded airline. The habits are the same: map your dependencies, decide which ones you can't live without, and build a way to keep serving people when they fail.

*Based on reporting from Gulf News, The Guardian, Business Standard and Outlook India. Figures come from India's civil aviation ministry and Microsoft, and may be revised as the investigation continues.*

---

**Abhishek Mohanty**
