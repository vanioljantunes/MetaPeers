# MetaPeers replica with Forum and Sprints
Progress: 17/17 (100%)
Started: 2026-12-18 13:14 BRT   Updated: 2026-12-18 15:40 BRT

## Goal
Public repo vanioljantunes/MetaPeers on GitHub Pages: an interactive static copy of metapeers.metaanalysisacademy.com
(same layout, real project topics, made-up people), plus a Forum section (the MetaHub forum, simplified roles) and a
Sprints section (MetaHub conferences, applied for from MetaPeers). Headless replay and phone check pass.

## Steps
- [x] 1. Probe live MetaPeers with the MetaHub login -> signed in, side bar mapped (scripts/metapeers-probe.mjs)
- [x] 2. Capture every route (home, projects, new, people, me, my-projects, invites, notifications, feedback, rules) -> HTML, PNG, app CSS, read-only RPC JSON (scripts/metapeers-capture.mjs)
- [x] 3. Capture all 27 project details (get_project) -> data/metapeers/capture/api/detail
- [x] 4. Repo skeleton at C:\Users\vanio\metapeers (README, .gitignore, assets/)
- [x] 5. Freeze the captured pages: strip the React bundle, local CSS, side bar links to page files (tools/freeze.py)
- [x] 6. Demo data: 27 real projects with made-up leaders and teams; ~60 made-up people with the real mix of areas, skills, countries (tools/build_data.py)
- [x] 7. app.js: projects list + filters + detail + Apply with tokens; people list + filters + Invite; my projects, invites, notifications, profile; dark mode (w=3)
- [x] 8. Create a project wizard (5 steps) saved in the browser
- [x] 9. Forum section: MetaHub forum ported into the MetaPeers shell and light theme (w=2)
- [x] 10. Sprints section: MetaHub conferences as sprints, apply from MetaPeers
- [x] 11. Headless replay + phone check (tests/)
- [x] 12. gh repo create vanioljantunes/MetaPeers (public), push, enable Pages
- [x] 13. Verify the live Pages URL serves every page
- [x] 14. One Make entry "MetaPeers" pointing to the Pages URL; report

## Notes
- Operator choice 2026-12-18: public repo, made-up people (real names, photos and contacts never published).
- Capture is read-only: no app form was submitted; the Create a project wizard autosaves drafts server-side, so its
  steps 2-5 were not clicked through live; they are built in the same look from the app's own texts.
- Live: https://vanioljantunes.github.io/MetaPeers/ (commit 2f9a19e). Make entry a_792dd71c.
- Not copied: PT/EN switch (button shows a note), the project team dashboard behind 'My projects'.
