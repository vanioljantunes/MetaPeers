// Sprints: the MetaHub conference sprints, applied for from MetaPeers. Each month's sprint targets the conferences
// whose abstract deadline falls in the following month (the MetaHub rule). Applications stay in this browser.
(function () {
  var MP = window.MP, D = MP.D, S = MP.S, esc = MP.esc, ST = MP.ST, I = MP.I, m = MP.main();
  S.sprintApps = S.sprintApps || [];
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var SH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var today = new Date().toISOString().slice(0, 10), thisMonth = today.slice(0, 7);
  function short(d) { var p = d.split('-'); return SH[+p[1] - 1] + ' ' + (+p[2]) + ', ' + p[0]; }
  function prevMonth(ym) { var y = +ym.slice(0, 4), mo = +ym.slice(5, 7) - 1; if (!mo) { y--; mo = 12; } return y + '-' + String(mo).padStart(2, '0'); }
  // one sprint per month that has target conferences; dates from the MetaHub sprint entry, else the 1st to the 10th
  // MetaHub lists its own sprints among the conferences ("DECEMBER SPRINT"); they give the sprint dates, the rest are targets
  var by = {}, win = {}, isSprint = function (c) { return /^[A-Z]+ SPRINT$/.test(c.title.trim()); };
  D.conferences.filter(isSprint).forEach(function (c) { win[c.start.slice(0, 7)] = c; });
  D.conferences.filter(function (c) { return !isSprint(c); }).forEach(function (c) { var k = prevMonth(c.deadline.slice(0, 7)); (by[k] = by[k] || []).push(c); });
  var sprints = Object.keys(by).sort().map(function (k) {
    var confs = by[k].sort(function (a, b) { return a.deadline < b.deadline ? -1 : 1; });
    var w = win[k];
    return { id: k, label: MON[+k.slice(5) - 1] + ' ' + k.slice(0, 4), start: w ? w.start : k + '-01', end: w ? w.end : k + '-10', confs: confs, open: today < confs[0].deadline };
  });
  var upcoming = sprints.filter(function (s) { return s.id >= thisMonth || s.open; }), past = sprints.filter(function (s) { return upcoming.indexOf(s) < 0; }).reverse();

  function confRow(c) {
    return '<div class="mp-wrap" style="display: flex; align-items: flex-start; gap: 14px; padding: 14px 0; border-top: 1px solid var(--k5);"><div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px;">' +
      '<span style="font: 600 15px / 1.35 Figtree, sans-serif; color: var(--k13);">' + esc(c.title) + (c.super ? ' <span style="display: inline-flex; vertical-align: middle; padding: 3px 10px; border-radius: 99px; background: var(--k37); color: var(--k33); font: 600 12px / 1.3 Figtree, sans-serif;">Supersprint</span>' : '') + '</span>' +
      '<span style="' + ST.row + ' font-size: 13px;">' + I.globe + esc(c.location) + ' · ' + short(c.start) + ' to ' + short(c.end) + '</span></div>' +
      '<div style="flex: 0 0 auto; display: flex; flex-direction: column; gap: 4px; align-items: flex-end;"><span style="' + ST.label + '">Abstract deadline</span><strong style="font: 700 15px / 1.2 Figtree, sans-serif; color: var(--k13);">' + short(c.deadline) + '</strong>' +
      (c.link ? '<a href="' + esc(c.link) + '" target="_blank" rel="noopener noreferrer" style="font: 600 13px / 1.3 Figtree, sans-serif; color: var(--k2);">Official page</a>' : '') + '</div></div>';
  }
  function card(s) {
    var app = S.sprintApps.find(function (a) { return a.sprint === s.id; });
    var tag = app ? ['var(--k30)', 'var(--k18)', 'Applied'] : s.open ? ['var(--k8)', 'var(--k3)', 'Open'] : ['var(--k38)', 'var(--k4)', 'Closed'];
    return '<div data-sprint="' + s.id + '" style="' + ST.card + ' padding: 22px 24px; display: flex; flex-direction: column; gap: 12px;">' +
      '<div class="mp-wrap" style="display: flex; align-items: center; gap: 14px; justify-content: space-between;"><div style="display: flex; flex-direction: column; gap: 4px;">' +
      '<span style="font: 700 22px / 1.25 Figtree, sans-serif; color: var(--k13);">' + esc(s.label) + ' sprint</span>' +
      '<span style="' + ST.row + '">' + I.cal + 'Team sprint: <strong style="' + ST.strong + '">' + short(s.start) + ' to ' + short(s.end) + '</strong></span></div>' +
      '<div style="display: flex; align-items: center; gap: 12px;"><span style="display: inline-flex; padding: 5px 12px; border-radius: 99px; font: 600 13px / 1.3 Figtree, sans-serif; background: ' + tag[0] + '; color: ' + tag[1] + ';">' + tag[2] + '</span>' +
      (s.open && !app ? '<button type="button" data-act="apply" style="' + ST.btn + '">Apply</button>' : app ? '<button type="button" data-act="withdraw" class="mp-ghost">Withdraw</button>' : '') + '</div></div>' +
      (app ? '<p style="margin: 0; font: 400 14px / 1.5 Figtree, sans-serif; color: var(--k7);">You applied for ' + esc(app.conference) + ' as ' + esc(app.role) + ', ' + app.hours + 'h/week. The MetaHub team forms the sprint teams before day 1.</p>' : '') +
      '<div><span style="' + ST.label + '">Target conferences · ' + s.confs.length + '</span>' + s.confs.map(confRow).join('') + '</div></div>';
  }
  function draw() {
    m.innerHTML = '<header style="display: flex; flex-direction: column; gap: 6px; margin-bottom: 22px;"><h1 class="mp-h1" style="margin: 0; font: 800 36px / 1.15 Figtree, sans-serif; letter-spacing: -0.02em; color: var(--k13);">Sprints</h1>' +
      '<p style="margin: 0; font: 400 16px / 1.5 Figtree, sans-serif; color: var(--k7);">Ten days with a team to get an abstract ready for a conference. Each month\'s sprint targets the conferences whose abstract deadline falls in the next month.</p></header>' +
      '<div style="display: flex; flex-direction: column; gap: 18px;">' + (upcoming.map(card).join('') || '<p style="color: var(--k7);">No sprint is scheduled yet.</p>') + '</div>' +
      (past.length ? '<details style="margin-top: 26px;"><summary style="cursor: pointer; font: 700 15px / 1.4 Figtree, sans-serif; color: var(--k21);">Past sprints (' + past.length + ')</summary><div style="display: flex; flex-direction: column; gap: 18px; margin-top: 14px;">' + past.map(card).join('') + '</div></details>' : '');
  }
  draw();
  m.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var s = sprints.find(function (x) { return x.id === b.closest('[data-sprint]').dataset.sprint; });
    if (b.dataset.act === 'withdraw') { S.sprintApps = S.sprintApps.filter(function (a) { return a.sprint !== s.id; }); MP.save(); draw(); MP.toast('Application withdrawn.'); return; }
    MP.modal('<h2>Apply to the ' + esc(s.label) + ' sprint</h2><p>Sprint days ' + short(s.start) + ' to ' + short(s.end) + '. The MetaHub team groups applicants by conference and role.</p>' +
      '<label>Target conference<select data-c>' + s.confs.map(function (c) { return '<option>' + esc(c.title) + '</option>'; }).join('') + '</select></label>' +
      '<label>Your role<select data-r><option>Screening or data extraction</option><option>Statistics</option><option>Writing</option><option>Lead (I bring the idea)</option></select></label>' +
      '<label>Hours per week during the sprint<select data-h><option>4</option><option>6</option><option selected>8</option><option>12</option></select></label>' +
      '<label>Idea or topic (optional)<textarea rows="3" maxlength="300" data-t placeholder="Only if you are the Lead"></textarea></label>' +
      '<div class="mp-modal-actions"><button type="button" class="mp-ghost" data-close>Cancel</button><button type="button" data-ok style="' + ST.btn + '">Send application</button></div>', function (box, close) {
      box.querySelector('[data-ok]').addEventListener('click', function () {
        var conf = box.querySelector('[data-c]').value;
        S.sprintApps.push({ sprint: s.id, conference: conf, role: box.querySelector('[data-r]').value, hours: +box.querySelector('[data-h]').value, topic: box.querySelector('[data-t]').value.trim(), at: new Date().toISOString() });
        MP.note('You applied to the ' + s.label + ' sprint (' + conf + ').', 'sprints.html');
        MP.save(); close(); draw(); MP.navBadge('Notifications', S.notes.filter(function (n) { return !n.read; }).length); MP.toast('Application sent.');
      });
    });
  });
})();
