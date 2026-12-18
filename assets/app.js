// MetaPeers replica: makes the frozen pages interactive. Data: window.MP_DATA (assets/data.js, made-up people).
// Everything the visitor does (applications, invites, created projects, profile edits) stays in this browser
// (localStorage 'mp-demo-v1'); "Reset demo" in the side bar clears it.
(function () {
  var D = window.MP_DATA, PAGE = document.body.dataset.page, KEY = 'mp-demo-v1';
  var S = load();
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { return fresh(); } }
  function fresh() { return { tokens: { app: 4, project: 3 }, applications: [], invites: [], created: [], notes: [], profile: {}, sprintApps: [] }; }
  function save() { localStorage.setItem(KEY, JSON.stringify(S)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function main() { return $('main') || $('.mp-main-inner'); }
  function now() { return new Date().toISOString(); }
  function note(text, link) { S.notes.unshift({ at: now(), text: text, link: link || '', read: false }); }

  // ---------- labels (as the live app shows them) ----------
  var TYPE = { pairwise: 'Pairwise meta-analysis', single_arm: 'Single-arm meta-analysis', prognostic: 'Prognostic meta-analysis', systematic_review: 'Systematic review',
    diagnostic: 'Diagnostic accuracy meta-analysis', bayesian: 'Bayesian meta-analysis', network: 'Network meta-analysis', dose_response: 'Dose-response meta-analysis' };
  var LANG = { en: 'English', pt: 'Portuguese', es: 'Spanish' };
  var SKILL = { literature_search: 'Literature search', screening: 'Screening', data_extraction: 'Data extraction', risk_of_bias: 'Risk of bias', statistics: 'Statistics', writing: 'Writing', submission: 'Submission' };
  var ROLE = { screening: ['Screening or Data Extraction', 'Screening of studies or data extraction.'], statistics: ['Statistics', 'Statistical analysis of the data.'],
    writing: ['Writing, Risk of Bias, Tables or Supplementary Material', 'Writing the article, assessing risk of bias, building the tables or the supplementary material.'],
    senior: ['Senior', 'Acts as the expert in the specialty covered by the project, providing supervision when needed.'] };
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function spec(c) { return D.specialties[c] || c; }
  function langs(a) { return (a || []).map(function (l) { return LANG[l] || l; }).join(', '); }
  function longDate(d) { if (!d) return ''; var p = d.split('-'); return MONTHS[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; }
  function weeks(d) { if (!d) return null; return Math.max(0, Math.round((new Date(d + 'T12:00:00') - new Date()) / 6048e5)); }
  function initials(n) { return n.split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase(); }
  function allProjects() { return S.created.concat(D.projects); }
  function project(id) { return allProjects().find(function (p) { return p.id === id; }); }

  // ---------- shared pieces, same inline styles as the live app ----------
  var I = {
    clock: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--k4)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: 0 0 auto;"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>',
    award: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--k33)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: 0 0 auto;"><circle cx="12" cy="8" r="5"></circle><path d="m8.5 12.5-1.5 8.5 5-3 5 3-1.5-8.5"></path></svg>',
    globe: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--k4)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: 0 0 auto;"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path></svg>',
    bolt: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--k4)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: 0 0 auto;"><path d="M13 2 4 14h7l-1 8 9-12h-7z"></path></svg>',
    cal: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--k4)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: 0 0 auto;"><rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M16 3v4M8 3v4M3 10h18"></path></svg>',
    mail: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m3 7 9 6 9-6"></path></svg>',
    check: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"></path></svg>',
    globeS: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--k36)" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" style="flex: 0 0 auto;"><circle cx="12" cy="12" r="10"></circle><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path><path d="M2 12h20"></path></svg>'
  };
  var ST = {
    card: 'background: var(--k6); border: 1px solid var(--k5); border-radius: 16px; box-shadow: 0 1px 2px var(--k22);',
    chip: 'align-self: flex-start; display: inline-flex; align-items: center; background: var(--k8); color: var(--k2); border: 1px solid var(--k9); font: 600 12px / 1.3 Figtree, sans-serif; letter-spacing: 0.02em; padding: 5px 12px; border-radius: 99px;',
    row: 'display: inline-flex; align-items: center; gap: 8px; font: 400 14px / 1.5 Figtree, sans-serif; color: var(--k7);',
    strong: 'font-weight: 600; color: var(--k13);',
    btn: 'display: inline-flex; align-items: center; background: linear-gradient(90deg,var(--k11) 0%,var(--k19) 100%); color: var(--k12); font: 700 15px / 1.2 Figtree, sans-serif; padding: 10px 22px; border-radius: 10px; box-shadow: 0 1px 2px var(--k31); cursor: pointer; text-decoration: none; border: 0;',
    btnOff: 'opacity: .45; cursor: default;',
    avatar: 'width: 32px; height: 32px; border-radius: 99px; background: var(--k8); border: 1px solid var(--k9); color: var(--k2); font: 700 12px / 30px Figtree, sans-serif; text-align: center; flex: 0 0 auto;',
    label: 'font: 700 11px / 1.4 Figtree, sans-serif; letter-spacing: 0.12em; text-transform: uppercase; color: var(--k4);',
    skill: 'display: inline-flex; align-items: center; padding: 5px 12px; border-radius: 99px; background: var(--k30); color: var(--k18); border: 1px solid var(--k35); font: 500 13px / 1.3 Figtree, sans-serif;',
    topic: 'display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 99px; background: var(--k38); color: var(--k7); border: 1px solid var(--k5); font: 500 12px / 1.3 Figtree, sans-serif;',
    lang: 'display: inline-flex; align-items: center; padding: 4px 11px; border-radius: 99px; background: var(--k40); color: var(--k41); border: 1px solid var(--k42); font: 600 12px / 1.3 Figtree, sans-serif;'
  };
  function title(p, big) {
    return '<div style="font: 700 ' + (big ? '26px / 1.28' : '22px / 1.28') + ' Figtree, sans-serif; letter-spacing: ' + (big ? '-0.02em' : '-0.01em') + '; color: var(--k13);"><span style="font-weight: 400;">' + esc(TYPE[p.study_type] || p.study_type) +
      '</span> <span style="font-weight: 400; color: var(--k4);">in</span> ' + esc(p.subspecialty) + '</div>';
  }
  function row(icon, label, value) { return '<span style="' + ST.row + '">' + icon + esc(label) + ' <strong style="' + ST.strong + '">' + esc(value) + '</strong></span>'; }
  function toast(msg) {
    var t = document.createElement('div'); t.className = 'mp-toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }
  function modal(html, onReady) {
    var d = document.createElement('div'); d.className = 'mp-modal'; d.innerHTML = '<div class="mp-modal-box" role="dialog" aria-modal="true">' + html + '</div>';
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) d.remove(); });
    document.body.appendChild(d); if (onReady) onReady(d.firstChild, function () { d.remove(); });
  }

  // ---------- shell: theme, phone menu, counts, reset ----------
  var tb = $('.mp-theme-btn');
  if (tb) tb.addEventListener('click', function () {
    var dark = document.documentElement.getAttribute('data-theme') !== 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light'); localStorage.setItem('mp-theme', dark ? 'dark' : 'light');
  });
  var shell = $('.mp-shell'), mb = $('.mp-topbar-btn');
  if (mb) mb.addEventListener('click', function () { var o = shell.dataset.navOpen !== 'true'; shell.dataset.navOpen = String(o); mb.setAttribute('aria-expanded', String(o)); });
  var bd = $('.mp-nav-backdrop'); if (bd) bd.addEventListener('click', function () { shell.dataset.navOpen = 'false'; });
  var lb = $('.mp-lang-btn'); if (lb) lb.addEventListener('click', function () { toast('This copy is in English only.'); });
  function navBadge(label, n) { // the side bar count next to Projects, Invites, Notifications
    var a = $$('.mp-nav a').find(function (x) { return x.textContent.trim().replace(/\d+$/, '').trim() === label; }); if (!a) return;
    var b = a.querySelector('span[data-badge]') || [].slice.call(a.querySelectorAll('span')).pop();
    if (!b || !/^\d*$/.test(b.textContent.trim())) { b = document.createElement('span'); a.appendChild(b); }
    b.setAttribute('data-badge', ''); b.setAttribute('style', 'margin-left: auto; background: var(--k11); color: var(--k12); font: 700 11px / 1 Figtree, sans-serif; padding: 3px 7px; border-radius: 99px;');
    b.textContent = n; b.hidden = !n;
  }
  navBadge('Projects', allProjects().length);
  navBadge('Invites', S.invites.length);
  navBadge('Notifications', S.notes.filter(function (n) { return !n.read; }).length);
  var more = $$('.mp-nav a').find(function (a) { return a.textContent.trim() === 'Sign out'; });
  if (more) {
    var r = document.createElement('a'); r.href = '#'; r.textContent = 'Reset demo'; r.setAttribute('style', more.getAttribute('style')); r.setAttribute('data-reset', '');
    more.after(r); more.after(document.createTextNode(' '));
    r.addEventListener('click', function (e) { e.preventDefault(); if (confirm('Clear everything you did in this demo?')) { localStorage.removeItem(KEY); localStorage.removeItem('mh-forum-v2'); location.reload(); } });
  }

  // ---------- Projects ----------
  function projectCard(p) {
    var w = weeks(p.congress_deadline || p.paper_deadline);
    return '<div class="ph-6bc8f03b" data-id="' + p.id + '" style="' + ST.card + ' padding: 22px; display: flex; flex-direction: column; gap: 14px;">' +
      '<span style="' + ST.chip + '">' + esc(spec(p.specialty)) + '</span> ' + title(p) +
      ' <div style="display: flex; flex-direction: column; gap: 6px;">' + row(I.clock, 'Estimated deadline:', w == null ? 'to be defined' : 'in ' + w + ' weeks') +
      row(I.award, 'Conference:', p.congress_name || 'No target conference') + row(I.globe, 'Languages:', langs(p.languages)) + '</div>' +
      ' <div class="mp-wrap" style="display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-top: 4px; padding-top: 16px; border-top: 1px solid var(--k5);">' +
      '<span style="display: inline-flex; align-items: center; gap: 10px; font: 400 14px / 1.4 Figtree, sans-serif; color: var(--k7);"><span style="' + ST.avatar + '">' + esc(initials(p.leader_name)) + '</span>' +
      '<span style="color: var(--k13); font-weight: 600;">' + esc(p.leader_name) + '</span></span> <a href="project.html?id=' + p.id + '" style="' + ST.btn + '">View details</a></div></div>';
  }
  function setCount(re, text) { var e = $$('main span, main div').find(function (x) { return x.children.length === 0 && re.test(x.textContent.trim()); }); if (e) e.textContent = text; }
  function tokenBox() { // the Application Tokens strip on Projects
    var nums = $$('main span').filter(function (x) { return x.children.length === 0 && /^(available|pending|active)$/i.test(x.textContent.trim()); });
    var pend = S.applications.filter(function (a) { return a.status === 'pending'; }).length, act = S.applications.filter(function (a) { return a.status === 'active'; }).length;
    var v = { available: S.tokens.app, pending: pend, active: act };
    nums.forEach(function (lab) { var n = lab.previousElementSibling; if (n) n.textContent = v[lab.textContent.trim().toLowerCase()]; });
  }
  if (PAGE === 'projects') {
    var list = $('[data-list=projects]'), inp = $('main input'), sels = $$('main select');
    var draw = function () {
      var q = (inp.value || '').toLowerCase(), area = sels[0].value, tl = sels[1].value, lg = sels[2].value;
      var shown = allProjects().filter(function (p) {
        var w = weeks(p.congress_deadline || p.paper_deadline);
        return (!q || (spec(p.specialty) + ' ' + p.subspecialty + ' ' + (TYPE[p.study_type] || '') + ' ' + p.congress_name + ' ' + p.leader_name).toLowerCase().indexOf(q) > -1) &&
          (!area || p.specialty === area) && (!lg || p.languages.indexOf(lg) > -1) && (tl === 'any' || (tl === 'next4' ? w != null && w <= 4 : w == null || w > 4));
      });
      list.innerHTML = shown.map(projectCard).join('') || '<p style="grid-column: 1 / -1; color: var(--k7); font: 400 15px / 1.5 Figtree, sans-serif;">No project matches. Try another area, another timeline, or clear the search.</p>';
      setCount(/^\d+ projects?$/, shown.length + (shown.length === 1 ? ' project' : ' projects'));
    };
    inp.addEventListener('input', draw); sels.forEach(function (s) { s.addEventListener('change', draw); });
    draw(); tokenBox();
    var how = $$('main span').find(function (x) { return x.textContent.trim() === 'How it works'; });
    if (how) { how.style.cursor = 'pointer'; how.addEventListener('click', function () { location.href = 'my-projects.html#how'; }); }
  }

  // ---------- Project page ----------
  function applied(p, role) { return S.applications.find(function (a) { return a.project === p.id && a.role === role; }); }
  function drawProject() {
    var id = new URLSearchParams(location.search).get('id'), p = project(id) || D.projects[0], m = main();
    var open = p.roles.reduce(function (s, r) { return s + r.open; }, 0), total = p.roles.reduce(function (s, r) { return s + r.total; }, 0);
    var mineApps = S.applications.filter(function (a) { return a.project === p.id; }).length, mine = S.created.some(function (c) { return c.id === p.id; });
    m.setAttribute('style', 'flex: 1 1 0%; min-width: 0px; padding: 32px 56px 48px; display: flex; flex-direction: column; gap: 22px;'); m.className = 'mp-px';
    m.innerHTML = '<a href="projects.html" class="mp-back">← All projects</a>' +
      '<div class="mp-stack mp-pad" style="background: var(--k6); border-top: 4px solid var(--k10); border-radius: 16px; box-shadow: 0 6px 18px var(--k34); padding: 24px 26px; display: flex; gap: 28px; align-items: flex-start;">' +
      '<div style="display: flex; flex-direction: column; gap: 14px; min-width: 0px; flex: 1 1 auto;"><span style="' + ST.chip + '">' + esc(spec(p.specialty)) + '</span> ' + title(p, true) +
      ' <div style="display: flex; flex-direction: column; gap: 9px;">' + row(I.award, 'Target conference:', p.congress_name || 'No target conference') + row(I.bolt, 'Expected commitment:', p.expected_hours + 'h/week') +
      row(I.globe, 'Project languages:', langs(p.languages)) + (p.congress_deadline ? row(I.cal, 'Conference submission:', longDate(p.congress_deadline)) : '') + row(I.cal, 'Journal submission:', longDate(p.paper_deadline) || 'to be defined') + '</div></div>' +
      '<div class="mp-full" style="flex: 0 0 auto; width: 320px; background: var(--k1); border: 1px solid var(--k5); border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 12px;">' +
      '<div style="display: flex; align-items: baseline; gap: 8px;"><span style="' + ST.label + ' color: var(--k21);">Team</span> <span style="font: 500 13px / 1.4 Figtree, sans-serif; color: var(--k4);">' + p.team.length + (p.team.length === 1 ? ' member' : ' members') + '</span></div>' +
      '<div style="display: flex; flex-direction: column; gap: 10px;">' + p.team.map(function (t) {
        return '<div style="display: flex; align-items: center; gap: 10px;"><span style="' + ST.avatar + '">' + esc(initials(t.name)) + '</span> <span style="display: flex; flex-direction: column; gap: 1px; min-width: 0px;"><span style="font: 600 14px / 1.3 Figtree, sans-serif; color: var(--k13);">' + esc(t.name) + '</span>' +
          '<span style="font: 400 12px / 1.3 Figtree, sans-serif; color: var(--k4);">' + (t.role === 'leader' ? 'Lead' : esc((ROLE[t.role] || [t.role])[0])) + ' · ' + esc(t.institution) + '</span></span></div>';
      }).join('') + '</div></div></div>' +
      '<div class="mp-cols" style="display: grid; grid-template-columns: 380px 1fr; gap: 20px; align-items: start;"><div style="display: flex; flex-direction: column; gap: 16px;">' +
      ['Remaining slots', 'Applicants'].map(function (l, i) {
        return '<div style="' + ST.card + ' padding: 26px 22px; display: flex; flex-direction: column; align-items: center; gap: 10px;"><span style="' + ST.label + '">' + l + '</span> <span style="font: 800 44px / 1 Figtree, sans-serif; letter-spacing: -0.02em; color: var(' + (i ? '--k18' : '--k3') + ');">' +
          (i ? p.candidates + mineApps : open + '<span style="font-size: 26px; color: var(--k36);">/' + total + '</span>') + '</span></div>';
      }).join('') + '</div><div style="display: flex; flex-direction: column; gap: 12px;"><span style="' + ST.label + ' color: var(--k21);">Open roles</span> ' +
      p.roles.map(function (r) {
        var a = applied(p, r.role), full = !r.open, lbl = ROLE[r.role] || [r.role, ''];
        var senior = r.role === 'senior' && !S.profile.senior;
        return '<div class="mp-wrap" data-role="' + r.role + '" style="' + ST.card + ' border-radius: 14px; padding: 16px 20px; display: flex; align-items: center; gap: 20px;"><div class="mp-grow mp-full" style="flex: 1 1 0%; min-width: 0px; display: flex; flex-direction: column; gap: 5px;">' +
          '<span style="font: 700 16px / 1.3 Figtree, sans-serif; color: var(--k13);">' + esc(lbl[0]) + '</span> <span style="font: 400 13px / 1.4 Figtree, sans-serif; color: var(--k4);">' + esc(lbl[1]) + '</span>' +
          ' <span class="mp-wrap" style="display: flex; align-items: center; gap: 16px; font: 400 13px / 1.4 Figtree, sans-serif; color: var(--k7);"><span style="display: inline-flex; align-items: center; gap: 6px;">' + I.mail + (r.candidates + (a ? 1 : 0)) + ' applicants</span> <span style="display: inline-flex; align-items: center; gap: 6px;">' + I.check + r.selected + ' selected</span></span></div>' +
          ' <span style="display: inline-flex; align-items: center; background: var(--k37); color: var(--k33); font: 600 13px / 1.3 Figtree, sans-serif; padding: 5px 12px; border-radius: 99px; flex: 0 0 auto;">' + r.open + (r.open === 1 ? ' slot' : ' slots') + '</span>' +
          ' <button type="button" data-act="apply" title="' + (senior ? 'Turn on Available as Senior in My profile to apply' : '') + '" style="' + ST.btn + ' font-size: 14px; padding: 9px 22px; flex: 0 0 auto;' + (a || full || senior || mine ? ST.btnOff : '') + '"' + (a || full || senior || mine ? ' disabled' : '') + '>' + (a ? 'Applied' : 'Apply') + '</button></div>';
      }).join('') + '</div></div>';
  }
  if (PAGE === 'project') {
    drawProject();
    main().addEventListener('click', function (e) {
      var b = e.target.closest('[data-act=apply]'); if (!b || b.disabled) return;
      var p = project(new URLSearchParams(location.search).get('id')) || D.projects[0], role = b.closest('[data-role]').dataset.role;
      if (S.tokens.app < 1) { toast('No application tokens left. They come back when an application is answered.'); return; }
      modal('<h2>Apply as ' + esc((ROLE[role] || [role])[0]) + '</h2><p>' + esc(TYPE[p.study_type]) + ' in ' + esc(p.subspecialty) + '. One application token goes on hold until the Lead answers.</p>' +
        '<label>Message to the Lead (optional)<textarea rows="4" maxlength="300" data-msg placeholder="Why you, in two lines"></textarea></label>' +
        '<div class="mp-modal-actions"><button type="button" class="mp-ghost" data-close>Cancel</button><button type="button" data-ok style="' + ST.btn + '">Apply · 1 token</button></div>', function (box, close) {
        box.querySelector('[data-ok]').addEventListener('click', function () {
          S.tokens.app--; S.applications.push({ project: p.id, role: role, at: now(), status: 'pending', msg: box.querySelector('[data-msg]').value.trim() });
          note('You applied as ' + (ROLE[role] || [role])[0] + ' in ' + spec(p.specialty) + ' · ' + p.subspecialty + '. The Lead will answer here.', 'project.html?id=' + p.id);
          save(); close(); drawProject(); navBadge('Notifications', S.notes.filter(function (n) { return !n.read; }).length); toast('Application sent. 1 token on hold.');
        });
      });
    });
  }

  // ---------- People ----------
  function personCard(u) {
    var inv = S.invites.some(function (i) { return i.person === u.id; });
    return '<div class="ph-6bc8f03b" data-id="' + u.id + '" style="' + ST.card + ' display: flex; flex-direction: column; overflow: hidden;"><div class="mp-cols" style="flex: 1 1 0%; padding: 22px; display: grid; grid-template-columns: 1fr 1fr; gap: 18px 16px; align-content: start;">' +
      '<div style="display: flex; flex-direction: column; gap: 12px; min-width: 0px;"><div style="display: flex; align-items: center; gap: 12px; min-width: 0px;"><span style="width: 42px; height: 42px; border-radius: 99px; font: 700 15px / 40px Figtree, sans-serif; text-align: center; flex: 0 0 auto; background: var(--k8); border: 1px solid var(--k9); color: var(--k2); overflow: hidden;">' + esc(initials(u.name)) + '</span>' +
      ' <span style="display: flex; flex-direction: column; gap: 2px; min-width: 0px;"><span style="font: 700 17px / 1.3 Figtree, sans-serif; color: var(--k13);">' + esc(u.name) + '</span> <span style="display: inline-flex; align-items: center; gap: 6px; font: 400 12px / 1.4 Figtree, sans-serif; color: var(--k4);">' + I.globeS + esc(u.country) + '</span></span></div>' +
      ' <span style="font: 400 13px / 1.45 Figtree, sans-serif; color: var(--k7);">' + esc(u.institution) + '</span></div>' +
      ' <div style="display: flex; flex-direction: column; gap: 8px; min-width: 0px;"><span style="' + ST.label + ' font-size: 10px;">Area of interest</span> <span style="align-self: flex-start; display: inline-flex; align-items: center; background: var(--k8); color: var(--k3); border: 1px solid var(--k9); font: 600 15px / 1.3 Figtree, sans-serif; padding: 8px 16px; border-radius: 99px;">' + esc((u.areas || [])[0] || spec(u.main_specialty)) + '</span></div>' +
      ' <div style="display: flex; flex-direction: column; gap: 8px; min-width: 0px;"><span style="' + ST.label + ' font-size: 10px;">Skills</span> <div style="display: flex; flex-wrap: wrap; gap: 7px;">' + u.skills.map(function (s) { return '<span style="' + ST.skill + '">' + esc(SKILL[s] || s) + '</span>'; }).join('') + '</div></div>' +
      ' <div style="display: flex; flex-direction: column; gap: 8px; min-width: 0px;"><span style="' + ST.label + ' font-size: 10px;">Topics</span> <div style="display: flex; flex-wrap: wrap; gap: 6px; align-items: center;">' + u.topics.slice(0, 3).map(function (t) { return '<span style="' + ST.topic + '">' + esc(t) + '</span>'; }).join('') +
      (u.topics.length > 3 ? ' <span style="font: 600 12px / 1.3 Figtree, sans-serif; color: var(--k2);">+' + (u.topics.length - 3) + '</span>' : '') + '</div></div>' +
      ' <div style="grid-column: 1 / -1; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding-top: 14px; border-top: 1px solid var(--k39);"><span style="' + ST.label + '">Languages</span> ' + u.languages.map(function (l) { return '<span style="' + ST.lang + '">' + esc(LANG[l] || l) + '</span>'; }).join(' ') + '</div></div>' +
      ' <div style="display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid var(--k5);"><button type="button" data-act="invite" style="display: inline-flex; align-items: center; justify-content: center; gap: 8px; font: 700 15px / 1.2 Figtree, sans-serif; padding: 15px 16px; cursor: pointer; border: 0; background: linear-gradient(90deg,var(--k11) 0%,var(--k19) 100%); color: var(--k12);' + (inv ? ST.btnOff : '') + '"' + (inv ? ' disabled' : '') + '>' + (inv ? 'Invited' : 'Invite') + '</button>' +
      ' <button type="button" data-act="profile" style="display: inline-flex; align-items: center; justify-content: center; background: var(--k6); color: var(--k21); font: 700 15px / 1.2 Figtree, sans-serif; padding: 15px 16px; border: 0; border-left: 1px solid var(--k5); cursor: pointer;">View profile</button></div></div>';
  }
  if (PAGE === 'people') {
    var plist = $('[data-list=people]'), pin = $('main input'), ps = $$('main select');
    var drawPeople = function () {
      var q = (pin.value || '').toLowerCase(), area = ps[0].value, sk = ps[1].value, av = ps[2].value, lg = ps[3].value;
      var shown = D.people.filter(function (u) {
        return (!q || (u.name + ' ' + u.skills.map(function (s) { return SKILL[s]; }).join(' ') + ' ' + u.topics.join(' ')).toLowerCase().indexOf(q) > -1) &&
          (!area || u.main_specialty === area) && (!sk || u.skills.indexOf(sk) > -1) && (!lg || u.languages.indexOf(lg) > -1) &&
          (!av || (av === 'upto3' ? u.weekly_hours <= 3 : u.weekly_hours >= 4));
      });
      plist.innerHTML = shown.map(personCard).join('') || '<p style="grid-column: 1 / -1; color: var(--k7);">Nobody matches these filters.</p>';
      setCount(/^\d+ people$/, shown.length + ' people');
    };
    pin.addEventListener('input', drawPeople); ps.forEach(function (s) { s.addEventListener('change', drawPeople); });
    drawPeople();
    plist.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
      var u = D.people.find(function (x) { return x.id === b.closest('[data-id]').dataset.id; });
      if (b.dataset.act === 'profile') {
        modal('<h2>' + esc(u.name) + '</h2><p>' + esc(u.institution) + ' · ' + esc(u.country) + '</p><dl class="mp-dl"><dt>Area</dt><dd>' + esc((u.areas || []).join(', ')) + '</dd><dt>Skills</dt><dd>' +
          esc(u.skills.map(function (s) { return SKILL[s]; }).join(', ')) + '</dd><dt>Topics</dt><dd>' + esc(u.topics.join(', ') || 'none listed') + '</dd><dt>Languages</dt><dd>' + esc(langs(u.languages)) + '</dd><dt>Availability</dt><dd>' + u.weekly_hours + 'h/week</dd>' +
          (u.is_senior ? '<dt>Senior</dt><dd>Available as advisor</dd>' : '') + '</dl><div class="mp-modal-actions"><button type="button" class="mp-ghost" data-close>Close</button></div>');
        return;
      }
      var mine = S.created;
      if (!mine.length) { modal('<h2>Invite ' + esc(u.name) + '</h2><p>Invites go to a project you lead. Create a project first.</p><div class="mp-modal-actions"><button type="button" class="mp-ghost" data-close>Cancel</button><a href="new.html" style="' + ST.btn + '">Create a project</a></div>'); return; }
      modal('<h2>Invite ' + esc(u.name) + '</h2><label>Project<select data-p>' + mine.map(function (p) { return '<option value="' + p.id + '">' + esc(TYPE[p.study_type] + ' in ' + p.subspecialty) + '</option>'; }).join('') + '</select></label>' +
        '<label>Role<select data-r>' + Object.keys(ROLE).map(function (k) { return '<option value="' + k + '">' + esc(ROLE[k][0]) + '</option>'; }).join('') + '</select></label>' +
        '<div class="mp-modal-actions"><button type="button" class="mp-ghost" data-close>Cancel</button><button type="button" data-ok style="' + ST.btn + '">Send invite</button></div>', function (box, close) {
        box.querySelector('[data-ok]').addEventListener('click', function () {
          S.invites.push({ person: u.id, name: u.name, project: box.querySelector('[data-p]').value, role: box.querySelector('[data-r]').value, at: now(), status: 'sent' });
          save(); close(); drawPeople(); navBadge('Invites', S.invites.length); toast('Invite sent to ' + u.name + '.');
        });
      });
    });
  }

  // ---------- My projects & tokens ----------
  if (PAGE === 'my-projects') {
    var pend = S.applications.filter(function (a) { return a.status === 'pending'; });
    var big = $$('main span').filter(function (x) { return x.children.length && /^\d+\/\d+$/.test(x.textContent.trim()); });
    if (big[0]) big[0].firstChild.textContent = S.tokens.app;
    if (big[1]) big[1].firstChild.textContent = S.tokens.project;
    setCount(/^\d+ awaiting a response$/, pend.length + ' awaiting a response');
    setCount(/^\d+ in an active project$/, S.created.length + ' in an active project');
    var empty = $$('main p, main div').find(function (x) { return x.children.length === 0 && /^You're not in any project yet/.test(x.textContent.trim()); });
    if (empty && (S.created.length || S.applications.length)) {
      empty.outerHTML = '<div class="mp-cols" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">' + S.created.map(function (p) { return projectCard(p).replace('View details', 'Open project'); }).join('') +
        S.applications.map(function (a) { var p = project(a.project); return p ? '<div style="' + ST.card + ' padding: 22px; display: flex; flex-direction: column; gap: 10px;"><span style="' + ST.chip + '">Application · ' + (a.status === 'pending' ? 'awaiting the Lead' : a.status) + '</span>' + title(p) + row(I.check, 'Role:', (ROLE[a.role] || [a.role])[0]) + '<a href="project.html?id=' + p.id + '" style="' + ST.btn + ' align-self: flex-start;">View project</a></div>' : ''; }).join('') + '</div>';
    }
  }

  // ---------- Invites and Notifications ----------
  function emptyText(re) { return $$('main p, main div, main span').find(function (x) { return x.children.length === 0 && re.test(x.textContent.trim()); }); }
  if (PAGE === 'invites' && S.invites.length) {
    var ie = emptyText(/no (sent )?invites|nothing|no invitations/i);
    var ihtml = '<div style="display: flex; flex-direction: column; gap: 12px;">' + S.invites.map(function (i) {
      var p = project(i.project);
      return '<div style="' + ST.card + ' padding: 16px 20px; display: flex; align-items: center; gap: 14px;"><span style="' + ST.avatar + '">' + esc(initials(i.name)) + '</span><span style="flex: 1; font: 400 14px / 1.4 Figtree, sans-serif; color: var(--k7);"><strong style="' + ST.strong + '">' + esc(i.name) + '</strong> invited as ' + esc((ROLE[i.role] || [i.role])[0]) + (p ? ' to ' + esc(p.subspecialty) : '') + '</span><span style="' + ST.chip + '">Sent</span></div>';
    }).join('') + '</div>';
    if (ie) { ie.insertAdjacentHTML('afterend', ihtml); ie.remove(); } else main().insertAdjacentHTML('beforeend', ihtml);
  }
  if (PAGE === 'notifications') {
    var hadNew = S.notes.some(function (n) { return !n.read; });
    S.notes.forEach(function (n) { n.read = true; }); if (hadNew) save(); navBadge('Notifications', 0);
    if (S.notes.length) {
      var ne = emptyText(/no notifications|nothing new|all caught up/i);
      var nhtml = '<div style="display: flex; flex-direction: column; gap: 12px;">' + S.notes.map(function (n) {
        return '<a href="' + esc(n.link || '#') + '" style="' + ST.card + ' padding: 16px 20px; display: block; text-decoration: none; font: 400 14px / 1.5 Figtree, sans-serif; color: var(--k13);">' + esc(n.text) + '<br><small style="color: var(--k4);">' + new Date(n.at).toLocaleString() + '</small></a>';
      }).join('') + '</div>';
      if (ne) { ne.insertAdjacentHTML('afterend', nhtml); ne.remove(); } else main().insertAdjacentHTML('beforeend', nhtml);
    }
  }

  // ---------- My profile: the Senior switch and the short introduction are kept ----------
  if (PAGE === 'me') {
    var sw = $$('main button, main [role=switch]').find(function (b) { var box = b.closest('div'); return !b.textContent.trim() && box && /Available as Senior/.test(box.parentElement ? box.parentElement.textContent : ''); });
    var intro = $('main textarea');
    if (intro) { intro.value = S.profile.intro || ''; intro.addEventListener('change', function () { S.profile.intro = intro.value; save(); toast('Saved'); }); }
    if (sw) {
      var paintSw = function () { sw.setAttribute('aria-pressed', String(!!S.profile.senior)); sw.style.background = S.profile.senior ? 'var(--k18)' : ''; var k = sw.firstElementChild; if (k) k.style.transform = S.profile.senior ? 'translateX(22px)' : ''; };
      paintSw(); sw.addEventListener('click', function () { S.profile.senior = !S.profile.senior; save(); paintSw(); toast(S.profile.senior ? 'You now appear as Senior.' : 'Senior turned off.'); });
    }
  }

  // ---------- Feedback ----------
  if (PAGE === 'feedback') {
    var fb = $$('main button').find(function (b) { return /send|submit|enviar/i.test(b.textContent); });
    if (fb) fb.addEventListener('click', function (e) { e.preventDefault(); toast('Thanks. Feedback in this copy stays in your browser.'); $$('main textarea').forEach(function (t) { t.value = ''; }); });
  }

  // ---------- Create a project: step 1 is the captured Viability Gate, steps 2 to 5 follow its look ----------
  if (PAGE === 'new') {
    var W = { q1: '', q2: '', ok: false, p: { specialty: '', subspecialty: '', study_type: 'pairwise', languages: ['en'], congress_name: '', congress_deadline: '', paper_deadline: '', expected_hours: 4 }, roles: { screening: 2, statistics: 1, writing: 1, senior: 1 }, terms: false };
    var card = $('main .mp-pad');
    var stepper = $('main .mp-px > div'); // the 1 to 5 bar
    var OPT = 'display: inline-flex; align-items: center; justify-content: center; padding: 14px 16px; border-radius: 12px; font: 500 15px / 1.3 Figtree, sans-serif; cursor: pointer; text-align: center; background: var(--k1); border: 1px solid var(--k5); color: var(--k21);';
    var OPT_ON = 'background: var(--k8); border: 1px solid var(--k10); color: var(--k3); font-weight: 600;';
    var FIELD = 'font: 400 15px / 1.4 Figtree, sans-serif; color: var(--k13); background: var(--k1); border: 1px solid var(--k5); border-radius: 10px; padding: 11px 13px; width: 100%; box-sizing: border-box;';
    var LBL = 'display: flex; flex-direction: column; gap: 7px; font: 600 14px / 1.3 Figtree, sans-serif; color: var(--k21);';
    var HEAD = function (n, t, sub) { return '<div style="display: flex; align-items: center; gap: 12px;"><span style="font: 700 21px / 1.3 Figtree, sans-serif; color: var(--k13);">Step ' + n + ' — ' + t + '</span></div>' + (sub ? '<p style="margin: 0; font: 400 14px / 1.6 Figtree, sans-serif; color: var(--k7);">' + sub + '</p>' : ''); };
    var NEXT = function (label, on) { return '<div style="display: flex; gap: 12px; flex-wrap: wrap;"><button type="button" data-w="back" class="mp-ghost">← Back</button><button type="button" data-w="next" style="' + ST.btn + ' flex: 1; justify-content: center; padding: 15px 22px;' + (on ? '' : ST.btnOff) + '"' + (on ? '' : ' disabled') + '>' + label + '</button></div>'; };
    var setStep = function (n) { // stepper: done and current filled, the rest muted
      [].slice.call(stepper.children).forEach(function (s, i) {
        var dot = s.children[0], name = s.children[1], on = i < n;
        dot.style.background = on ? 'linear-gradient(135deg,var(--k11) 0%,var(--k19) 100%)' : 'var(--k8)'; dot.style.color = on ? 'var(--k12)' : 'var(--k4)';
        if (name) { name.style.color = on ? 'var(--k13)' : 'var(--k4)'; name.style.fontWeight = i === n - 1 ? '700' : '500'; }
      });
    };
    // step 1, on the captured markup
    var s1 = card.innerHTML, go1 = function () {
      var spans = $$('span', card), cont = spans.concat($$('button', card)).find(function (x) { return /characterize your project/.test(x.textContent); });
      var groups = $$('div', card).filter(function (d) { return d.style.gridTemplateColumns === '1fr 1fr'; });
      groups.forEach(function (g, gi) {
        [].slice.call(g.children).forEach(function (o, oi) {
          var on = (gi === 0 ? W.q1 : W.q2) === String(oi);
          o.setAttribute('style', OPT + (on ? OPT_ON : ''));
          o.onclick = function () { if (gi === 0) W.q1 = String(oi); else W.q2 = String(oi); go1(); };
        });
      });
      var box = $$('span', card).find(function (x) { return x.style.borderRadius === '6px'; });
      if (box) { box.innerHTML = W.ok ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="var(--k12)" stroke-width="3"><path d="M20 6 9 17l-5-5"/></svg>' : ''; box.style.background = W.ok ? 'var(--k11)' : 'var(--k6)'; box.parentElement.style.cursor = 'pointer';
        box.parentElement.onclick = function () { W.ok = !W.ok; go1(); }; }
      var warn = card.querySelector('[data-warn]'); if (warn) warn.remove();
      if (W.q1 === '1') groups[0].insertAdjacentHTML('afterend', '<p data-warn style="margin: 0; font: 500 14px / 1.5 Figtree, sans-serif; color: var(--k33);">A meta-analysis needs at least 3 published studies. Come back when you have found them.</p>');
      var ready = W.q1 === '0' && W.q2 !== '' && W.ok;
      if (cont) { cont.style.opacity = ready ? '1' : '.5'; cont.style.cursor = ready ? 'pointer' : 'default'; cont.style.background = ready ? 'linear-gradient(90deg,var(--k11) 0%,var(--k19) 100%)' : ''; cont.style.color = ready ? 'var(--k12)' : '';
        cont.onclick = function () { if (ready) step(2); }; }
    };
    var step = function (n) {
      setStep(n); card.scrollIntoView({ block: 'start' });
      if (n === 1) { card.innerHTML = s1; go1(); return; }
      var p = W.p;
      if (n === 2) {
        card.innerHTML = HEAD(2, 'Characterize your project', 'Here you define what type of study this is, without revealing your research question. This information feeds the matching and keeps your idea protected.') +
          '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;" class="mp-cols">' +
          '<label style="' + LBL + '">Specialty<select data-f="specialty" style="' + FIELD + '"><option value="">Choose…</option>' + Object.keys(D.specialties).map(function (c) { return '<option value="' + c + '"' + (p.specialty === c ? ' selected' : '') + '>' + esc(D.specialties[c]) + '</option>'; }).join('') + '</select></label>' +
          '<label style="' + LBL + '">Subspecialty or theme<input data-f="subspecialty" maxlength="60" value="' + esc(p.subspecialty) + '" placeholder="e.g. Arrhythmias" style="' + FIELD + '"></label>' +
          '<label style="' + LBL + '">Study type<select data-f="study_type" style="' + FIELD + '">' + Object.keys(TYPE).map(function (t) { return '<option value="' + t + '"' + (p.study_type === t ? ' selected' : '') + '>' + esc(TYPE[t]) + '</option>'; }).join('') + '</select></label>' +
          '<label style="' + LBL + '">Expected commitment<select data-f="expected_hours" style="' + FIELD + '">' + [2, 3, 4, 6, 8].map(function (h) { return '<option value="' + h + '"' + (+p.expected_hours === h ? ' selected' : '') + '>' + h + 'h/week</option>'; }).join('') + '</select></label>' +
          '<label style="' + LBL + '">Target conference (optional)<input data-f="congress_name" maxlength="40" value="' + esc(p.congress_name) + '" placeholder="e.g. ESC 2027" style="' + FIELD + '"></label>' +
          '<label style="' + LBL + '">Conference submission<input type="date" data-f="congress_deadline" value="' + esc(p.congress_deadline) + '" style="' + FIELD + '"></label>' +
          '<label style="' + LBL + '">Journal submission<input type="date" data-f="paper_deadline" value="' + esc(p.paper_deadline) + '" style="' + FIELD + '"></label>' +
          '<div style="' + LBL + '">Project languages<div style="display: flex; gap: 10px; flex-wrap: wrap;">' + Object.keys(LANG).map(function (l) { return '<label style="display: inline-flex; gap: 6px; align-items: center; font-weight: 500;"><input type="checkbox" data-lang="' + l + '"' + (p.languages.indexOf(l) > -1 ? ' checked' : '') + '> ' + LANG[l] + '</label>'; }).join('') + '</div></div></div>' +
          NEXT('Next: roles →', p.specialty && p.subspecialty.trim() && p.paper_deadline && p.languages.length);
      }
      if (n === 3) {
        card.innerHTML = HEAD(3, 'Roles', 'How many people you need in each role. Applicants choose one role; you pick who joins.') +
          '<div style="display: flex; flex-direction: column; gap: 12px;">' + Object.keys(ROLE).map(function (r) {
            return '<div class="mp-wrap" style="' + ST.card + ' border-radius: 14px; padding: 14px 18px; display: flex; align-items: center; gap: 16px;"><div style="flex: 1; min-width: 0;"><div style="font: 700 16px / 1.3 Figtree, sans-serif; color: var(--k13);">' + esc(ROLE[r][0]) + '</div><div style="font: 400 13px / 1.4 Figtree, sans-serif; color: var(--k4);">' + esc(ROLE[r][1]) + '</div></div>' +
              '<label style="display: inline-flex; align-items: center; gap: 8px; font: 600 14px Figtree, sans-serif; color: var(--k21);">Slots <select data-slots="' + r + '" style="' + FIELD + ' width: auto;">' + [0, 1, 2, 3, 4, 5].slice(0, r === 'senior' ? 2 : 6).map(function (k) { return '<option' + (W.roles[r] === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></label></div>';
          }).join('') + '</div>' + NEXT('Next: preview →', Object.keys(W.roles).some(function (r) { return W.roles[r] > 0; }));
      }
      if (n === 4) {
        var prev = { id: 'preview', specialty: p.specialty, subspecialty: p.subspecialty, study_type: p.study_type, languages: p.languages, congress_name: p.congress_name, congress_deadline: p.congress_deadline || null, paper_deadline: p.paper_deadline, leader_name: 'MetaHub Team' };
        card.innerHTML = HEAD(4, 'Preview', 'This is how your project appears on the board.') + '<div style="max-width: 520px;">' + projectCard(prev).replace(/<a href="project\.html\?id=preview"[^>]*>View details<\/a>/, '<span style="' + ST.btn + ' ' + ST.btnOff + '">View details</span>') + '</div>' + NEXT('Next: terms →', true);
      }
      if (n === 5) {
        card.innerHTML = HEAD(5, 'Terms', 'Publishing uses one project token (you have ' + S.tokens.project + ').') +
          '<div style="display: flex; align-items: flex-start; gap: 13px; border-radius: 14px; padding: 18px 20px; border: 1px solid var(--k27); background: var(--k15);"><input type="checkbox" data-terms' + (W.terms ? ' checked' : '') + ' style="margin-top: 4px; width: 18px; height: 18px;"><span style="font: 400 14px / 1.65 Figtree, sans-serif; color: var(--k21);">I agree to the Platform rules and Terms of Use: contacts are shared only with selected members, and the team decides authorship order before starting.</span></div>' +
          NEXT('Publish project', W.terms && S.tokens.project > 0);
      }
      card.oninput = card.onchange = function (e) {
        var f = e.target.dataset.f;
        if (f) p[f] = f === 'expected_hours' ? +e.target.value : e.target.value;
        if (e.target.dataset.lang) p.languages = $$('[data-lang]', card).filter(function (x) { return x.checked; }).map(function (x) { return x.dataset.lang; });
        if (e.target.dataset.slots) W.roles[e.target.dataset.slots] = +e.target.value;
        if (e.target.hasAttribute('data-terms')) W.terms = e.target.checked;
        if (e.type === 'change' && (e.target.tagName === 'SELECT' || e.target.type === 'checkbox')) step(n); // text and date fields keep their element while typing
        else { var nb = card.querySelector('[data-w=next]'), ok = n !== 2 || (p.specialty && p.subspecialty.trim() && p.paper_deadline && p.languages.length); nb.disabled = !ok; nb.style.opacity = ok ? '1' : '.45'; }
      };
      card.onclick = function (e) {
        var b = e.target.closest('[data-w]'); if (!b || b.disabled) return;
        if (b.dataset.w === 'back') { step(n - 1); return; }
        if (n < 5) { step(n + 1); return; }
        var id = 'n' + Date.now().toString(36);
        S.tokens.project--;
        S.created.unshift({ id: id, specialty: p.specialty, subspecialty: p.subspecialty.trim(), study_type: p.study_type, languages: p.languages, featured: false, congress_name: p.congress_name.trim(),
          congress_deadline: p.congress_deadline || null, paper_deadline: p.paper_deadline, expected_hours: p.expected_hours, candidates: 0,
          roles: Object.keys(W.roles).filter(function (r) { return W.roles[r] > 0; }).map(function (r) { return { role: r, open: W.roles[r], total: W.roles[r], selected: 0, candidates: 0 }; }),
          team: [{ name: 'MetaHub Team', role: 'leader', institution: 'Federal University of Health Sciences of Porto Alegre' }], leader_name: 'MetaHub Team' });
        note('Your project ' + TYPE[p.study_type] + ' in ' + p.subspecialty.trim() + ' is live on the board.', 'project.html?id=' + id);
        save(); location.href = 'project.html?id=' + id;
      };
    };
    if (card && stepper) go1();
  }

  window.MP = { D: D, S: S, save: save, esc: esc, ST: ST, I: I, TYPE: TYPE, ROLE: ROLE, LANG: LANG, spec: spec, langs: langs, title: title, row: row, modal: modal, toast: toast, note: note, navBadge: navBadge, project: project, longDate: longDate, initials: initials, main: main };
})();
