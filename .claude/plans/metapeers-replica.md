# MetaPeers replica with Forum and Sprints
Progress: 3/14 (21%)
Started: 2026-12-18 13:14 BRT   Updated: 2026-12-18 13:45 BRT

## Goal
Public repo vanioljantunes/MetaPeers on GitHub Pages: an interactive static copy of metapeers.metaanalysisacademy.com
(same layout, real project topics, made-up people), plus a Forum section (the MetaHub forum, simplified roles) and a
Sprints section (MetaHub conferences, applied for from MetaPeers). Headless replay and phone check pass.

## Steps
- [x] 1. Probe live MetaPeers with the MetaHub login -> signed in, side bar mapped (scripts/metapeers-probe.mjs)
- [x] 2. Capture every route (home, projects, new, people, me, my-projects, invites, notifications, feedback, rules) -> HTML, PNG, app CSS, read-only RPC JSON (scripts/metapeers-capture.mjs)
- [x] 3. Capture all 27 project details (get_project) -> data/metapeers/capture/api/detail
- [ ] 4. Repo skeleton at C:\Users\vanio\metapeers (README, .gitignore, assets/)
- [ ] 5. Freeze the captured pages: strip the React bundle, local CSS, side bar links to page files (tools/freeze.py)
- [ ] 6. Demo data: 27 real projects with made-up leaders and teams; ~60 made-up people with the real mix of areas, skills, countries (tools/build_data.py)
- [ ] 7. app.js: projects list + filters + detail + Apply with tokens; people list + filters + Invite; my projects, invites, notifications, profile; dark mode (w=3)
- [ ] 8. Create a project wizard (5 steps) saved in the browser
- [ ] 9. Forum section: MetaHub forum ported into the MetaPeers shell and light theme (w=2)
- [ ] 10. Sprints section: MetaHub conferences as sprints, apply from MetaPeers
- [ ] 11. Headless replay + phone check (tests/)
- [ ] 12. gh repo create vanioljantunes/MetaPeers (public), push, enable Pages
- [ ] 13. Verify the live Pages URL serves every page
- [ ] 14. One Make entry "MetaPeers" pointing to the Pages URL; report

## Notes
- Operator choice 2026-12-18: public repo, made-up people (real names, photos and contacts never published).
- Capture is read-only: no app form was submitted; the Create a project wizard autosaves drafts server-side, so its
  steps 2-5 were not clicked through live.
