// Freezes the captured MetaPeers screens into static pages (same markup and styles as the live app).
// Input: the read-only capture in claudeOS/data/metapeers/capture (not in this repo: it holds real member data).
// Output: one HTML page per screen at the repo root. Lists that held real people are emptied; assets/app.js fills
// them from assets/data.js (made-up people). Side bar items become links; Forum and Sprints are added.
// Run: NODE_PATH=C:/Users/vanio/claudeOS/node_modules node tools/freeze.cjs [captureDir]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const CAP = process.argv[2] || 'C:/Users/vanio/claudeOS/data/metapeers/capture';
const OUT = path.resolve(__dirname, '..');
const V = '202612181500';

const PAGES = [ // file, captured screen, side bar label, title
  ['index', 'home', 'Home', 'Home'], ['projects', 'projects', 'Projects', 'Open projects'], ['project', 'project-detail', 'Projects', 'Project'],
  ['new', 'new', 'Create a project', 'New project'], ['people', 'people', 'People', 'Find collaborators'],
  ['forum', 'rules', 'Forum', 'Forum'], ['sprints', 'rules', 'Sprints', 'Sprints'],
  ['me', 'me', 'My profile', 'My profile'], ['my-projects', 'my-projects', 'My projects & tokens', 'My projects'],
  ['invites', 'invites', 'Invites', 'Invites'], ['notifications', 'notifications', 'Notifications', 'Notifications'],
  ['feedback', 'feedback', 'Leave your feedback', 'Feedback'], ['rules', 'rules', 'Platform rules', 'Platform rules'],
];
const LINKS = { 'Home': 'index.html', 'Projects': 'projects.html', 'Create a project': 'new.html', 'People': 'people.html', 'Forum': 'forum.html', 'Sprints': 'sprints.html',
  'My profile': 'me.html', 'My projects & tokens': 'my-projects.html', 'Invites': 'invites.html', 'Notifications': 'notifications.html',
  'Leave your feedback': 'feedback.html', 'Platform rules': 'rules.html', 'Terms of Use': 'rules.html#terms', 'Contact & FAQ': 'rules.html#faq', 'Sign out': 'index.html' };
const ICONS = { // Forum: speech bubble; Sprints: flag (same 20px stroke style as the side bar icons)
  Forum: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/></svg>',
  Sprints: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>',
};
// the shared login on the live app shows a personal phone and an e-mail; any phone or e-mail is replaced before publishing
const SCRUB = [[/\(\d{2}\)\s*9?\d{4}-\d{4}/g, '(11) 90000-0000'], [/\b\d{12,13}\b/g, '5511900000000'], [/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[a-z]{2,}/g, 'you@example.org']];

(async () => {
  const b = await chromium.launch(); const page = await b.newPage();
  for (const [file, cap, label, title] of PAGES) {
    let src = fs.readFileSync(path.join(CAP, cap + '.html'), 'utf8').replace(/<script[\s\S]*?<\/script>/g, '');
    SCRUB.forEach(([re, to]) => { src = src.replace(re, to); });
    await page.setContent(src);
    const body = await page.evaluate(({ file, label, LINKS, ICONS }) => {
      const nav = document.querySelector('.mp-nav');
      const item = (t) => [...nav.querySelectorAll('div, a')].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim() === t));
      // Forum and Sprints go after People, built like People
      const people = item('People');
      let after = people;
      for (const name of ['Forum', 'Sprints']) {
        const c = people.cloneNode(true);
        c.querySelector('svg').outerHTML = ICONS[name];
        [...c.childNodes].forEach((n) => { if (n.nodeType === 3 && n.textContent.trim()) n.textContent = name; });
        after.after(c); after.after(document.createTextNode(' ')); after = c;
      }
      const plain = (item('Sign out') || {}).getAttribute ? item('Sign out').getAttribute('style') : ''; // the look of a small side bar link that is not current
      // every side bar entry becomes a link; one active entry
      Object.keys(LINKS).forEach((t) => {
        const e = item(t); if (!e) return;
        const a = document.createElement('a');
        a.setAttribute('href', LINKS[t]); a.setAttribute('style', e.getAttribute('style') || ''); a.style.textDecoration = 'none';
        if (e.className) a.className = e.className;
        a.innerHTML = e.innerHTML;
        if ((e.style.padding || '').startsWith('10px')) { // main items: reset, then mark the current one
          a.style.background = t === label ? 'var(--k8)' : 'transparent';
          a.style.color = t === label ? 'var(--k3)' : 'var(--k21)';
          a.style.font = (t === label ? '600' : '500') + ' 15px / 1.2 Figtree, sans-serif';
          if (t === label) a.setAttribute('aria-current', 'page');
        }
        else if (t !== label && plain) a.setAttribute('style', plain + ';text-decoration:none'); // small links: only the current page stays highlighted
        e.replaceWith(a);
      });
      const logo = nav.querySelector('[aria-label=MetaPeers]').parentElement;
      logo.outerHTML = '<a href="index.html" style="' + logo.getAttribute('style') + ';text-decoration:none">' + logo.innerHTML + '</a>';
      document.querySelectorAll('img').forEach((i) => i.setAttribute('src', 'assets/' + i.getAttribute('src').split('/').pop()));
      // lists of real people are emptied here and filled by app.js from made-up data
      const main = document.querySelector('main') || document.querySelector('.mp-main-inner');
      const big = [...main.querySelectorAll('.mp-cols')].find((e) => e.children.length > 6);
      if (big) { big.innerHTML = ''; big.setAttribute('data-list', file); }
      if (file === 'project' || file === 'forum' || file === 'sprints') { main.innerHTML = file === 'forum' ? '<div class="fo-page" data-view="student"></div>' : ''; main.setAttribute('data-view', file); }
      return document.getElementById('root').outerHTML;
    }, { file, label, LINKS, ICONS });
    const html = '<!doctype html>\n<html lang="en" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
      '<title>' + title + ' | MetaPeers</title><link rel="icon" type="image/png" href="assets/favicon.png">' +
      '<script>try { var t = localStorage.getItem("mp-theme"); if (t === "dark" || t === "light") document.documentElement.setAttribute("data-theme", t); } catch (e) {}</script>' +
      '<link rel="stylesheet" href="assets/app.css?v=' + V + '">' + (file === 'forum' ? '<link rel="stylesheet" href="assets/forum.css?v=' + V + '">' : '') + '<link rel="stylesheet" href="assets/peers.css?v=' + V + '"></head>\n<body data-page="' + file + '">' + body +
      '<script src="assets/data.js?v=' + V + '"></script><script src="assets/app.js?v=' + V + '"></script>' + (file === 'forum' ? '<script src="assets/search-engine.js?v=' + V + '"></script><script src="assets/forum.js?v=' + V + '"></script>' : file === 'sprints' ? '<script src="assets/sprints.js?v=' + V + '"></script>' : '') + '</body></html>\n';
    fs.writeFileSync(path.join(OUT, file + '.html'), html);
    console.log('wrote', file + '.html');
  }
  await b.close();
})();
