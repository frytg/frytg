---
title: Weeknotes no.19 – happy holidays 🎄
draft: false
seo_description: i used to build software. now i build the system that builds software.
summary: i used to build software. now i build the system that builds software.
image: images/og-card/2026-weeknotes/2026-11-15-w46-weeknotes-og.jpg
date: '2026-12-21T07:07:00+00:00'
categories:
  - weeknotes
tags:
  - weeknotes
  - ai
  - tech
atUri: at://did:plc:jttpxcpdum6st5hh6dwf6f72/site.standard.document/3n57cxjkvq22o
---

making the weeknotes actually weekly has been a fun failure of this year. i had a good streak and then dropped off here and there when life and work got in the way. 🫤

## shopify tobi

anyways, i had a full draft written for last week (see below). then saw the interview with tobi from shopify on david senra's podcast, which triggered a lot of thoughts...  
watch their 1h discussion on [youtube](https://www.youtube.com/watch?v=w0oOxs0WKNk).

besides the discussion of founder vs. CEO, they obviously talked about the trends in software development. i really liked how we're using computers now in the form of **spells and wishes**, meaning saying (yes saying, not typing) to an ai agent what features or systems we want built.

one thing that really resonated was that he currently has "**zero ability to stay away from computers**" with all the ongoing rapid changes.

## a lot has changed this year

AI has changed my role.  
i used to build software; now i [build the system](./2026-11-10-state-of-software-factory) that builds software.

to get there, i had to write down what used to live only in people's heads: how our systems work, which rules apply, when something is good enough. agents do the implementation on that basis, automated checks catch mistakes, and i decide what gets built and what goes live. every mistake and every repeated manual step improves the system, because i record the solution once and it then applies to every task that follows.

that shifts what is worth doing.

implementation was always the expensive part, so we spent a lot of time prioritising and aligning. therefore left a lot undone.

now a working prototype can be ready before the meeting where we would have discussed it. we can try ideas before we commit to them, and clear legacy work we never had time for.

**we can now also build, develop, ship from anywhere**. it used to be a dream a few years ago to only take my ipad on holidays. now that can be a reality.

the mac at home is always on. always connected. controlled and triggered remotely over tailscale, i can make it ship anything i want.

![abstract internet dependency blocks](images/blog/2026-weeknotes/2026-12-21-w51-dependency-blocks.svg)

(_adapted from [xkcd.com/2347](https://xkcd.com/2347/)_)

## tightening the screws

as we were away for a few days, the reports about possible loopholes in the whole encryption architecture started coming in.

while we (the dumb public) are still kept in the dark to what extent exactly, changes will come. at the same time, i never had as many "_sorry, some third party lost your data_" type emails as in the past few weeks. but then again, it doesn't astonish me; there are so many legacy systems in SMBs and larger companies. stuff without updates. stuff no one touched in a while.

amongst some of the recent changes:

- **workload identity**: we were obviously using it before, but i recently went through our systems and still found a bunch of fixed keys
- **updated SOPS config**: i am a heavy user of [SOPS](https://github.com/getsops/sops) for keys and encrypted secrets in repos. filippo from the age encryption project [has a good article](https://age-encryption.org/pq-warning) how to check for the `age1pq1` keys
- **new SSH keys**: [GitHub](https://blog.github.com/changelog/2026-09-22-security-improvements-for-ssh/) and [Tangled](https://tangled.org/blog/pq-ssh-keys/) are both supporting newer keys, though 1password is a bit slow in adopting them natively

## `social signals 2026_v3`

[@mattstasoff](https://x.com/mattstasoff/status/2133619396992000468) created another one of the social signals presentations.  
[486 (!!) pages of trends, signals, and collected screenshots](https://docs.google.com/presentation/d/1EoXbhG2u64v2FETMuLQQP2yhmo4JVLcyx1SfYdSntgE/edit?slide=id.h4cccf5f12c74f48a_2_32#slide=id.h4cccf5f12c74f48a_2_32).  
it's a fantastic slide deck to click through!

some key points: ✨ _stop optimizing, be weird, bet on craft_.

- **people are retreating from the feed**: surveillance tech, anxiety and performance pressure push people toward religion, vices, wellness and "offline"
- **more is the problem**: US media time rose to ~91 hours a week, with only 28% of it focused, and slop is everywhere. the result is his "K-shaped economy" of craft versus crap, where human-made becomes the luxury tier
- **best practices are broken; conviction is not**: every best practice has been broken by someone. long versus short is the wrong debate, because loyalty comes from quality rather than format
- **now is the time to be weird**: small media where "size < impact"; creators treated as artists rather than celebrities; small in-person moments, since the algorithm is not the only place small can scale
- his sign-off is to make the things you want to exist 🎨

## the draft from week 51: weeknotes ins/outs

in

- automating every annoyance
- [vlt.io npm proxy](https://www.vlt.io/blog/free-public-npm-mirror)
- `main` = live. changing some of our CI to auto deploying
- dependency cronjobs, not in the dependabot kind of way, more interactive with ai agents
- factory droid usage, the factory app has become a go-to staple; just works and great access to models
  - also in: gemini model family – they have a really strong lineup, big fan of neon and carbon at the moment
- figma mcp – i'd say i have decent design knowledge and taste, but neon + figma mcp is just another level of productivity; it can easily whip up examples, alternatives, options in minutes

out

- accepting undocumented systems
- claude max plan – lots are cancelling their plans after [anthropic's recent announcement](https://www.anthropic.com/news/expanding-safeguards-ai-research) to reserve ai research / training for themselves
