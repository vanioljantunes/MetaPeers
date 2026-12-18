# MetaPeers (interactive copy)

A static, clickable copy of [MetaPeers](https://metapeers.metaanalysisacademy.com), the Meta-Analysis Academy platform
where members find collaborators and open meta-analysis projects. It adds two sections that do not exist on the live
platform yet:

- **Forum**: the MetaHub forum (questions, answers, MetaHub team answers that close a thread, reports, Reddit workflow),
  running inside MetaPeers.
- **Sprints**: the MetaHub conference sprints. Each month's sprint targets the conferences whose abstract deadline
  falls in the next month, and members apply from MetaPeers instead of MetaHub.

Live copy: https://vanioljantunes.github.io/MetaPeers/

## What is real and what is made up

- Layout, styles, texts and the 27 open projects (topics, study types, roles, dates, languages) come from the live
  platform as it was on 2026-12-18.
- Every person is made up: project leaders, team members and the 60 profiles on People. No real member name, photo,
  e-mail or phone number is in this repository.
- What you do here (applications, invites, created projects, forum posts, sprint applications) stays in your browser.
  "Reset demo" in the side bar clears it.

## Build

The pages are frozen from a read-only capture of the live app that is kept outside this repository, because it holds
real member data.

```
node tools/freeze.cjs        # capture -> one HTML page per screen (lists of people emptied)
node tools/build_data.cjs    # capture -> assets/data.js (projects with made-up people, conferences)
python tools/port_forum.py   # MetaHub forum -> assets/forum.js, forum.css, forum-seed.json
```

## Tests

```
node tests/replay.cjs   # every page loads; apply, create a project, invite, sprint, forum
node tests/phone.cjs    # iPhone 13: no page scrolls sideways, the menu opens
```

Both need Playwright (`NODE_PATH` pointing at a node_modules that has it).
