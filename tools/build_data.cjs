// Builds assets/data.js: the 27 live MetaPeers projects (topics, roles, dates, languages as captured) with made-up
// leaders and team members, 60 made-up people drawn from the real mix of areas, skills, countries and languages,
// and the MetaHub conferences used by the Sprints page. No real member name, photo or contact leaves the capture.
// Run: node tools/build_data.cjs [captureDir] [metahubCalendarJson]
const fs = require('fs'), path = require('path');
const CAP = process.argv[2] || 'C:/Users/vanio/claudeOS/data/metapeers/capture';
const CAL = process.argv[3] || 'C:/Users/vanio/metahub-site/app/assets/calendar.json';
const BUNDLE = path.join(CAP, '..', 'bundle.js');
const api = (f) => JSON.parse(fs.readFileSync(path.join(CAP, 'api', f), 'utf8')).body;

// specialty labels as the app shows them (en), read from the app's own list
const SPEC = {};
const b = fs.readFileSync(BUNDLE, 'utf8'); let m; const re = /\{code:"([a-z-]+)",en:"([^"]+)",pt:"([^"]+)"/g;
while ((m = re.exec(b))) SPEC[m[1]] = m[2];

// made-up names: first x last, picked in a fixed order so rebuilds are stable
const FIRST = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elena', 'Felipe', 'Gabriela', 'Hassan', 'Isabela', 'Jonas', 'Karina', 'Lucas', 'Marina', 'Nadia', 'Otávio', 'Paula',
  'Rafael', 'Sofia', 'Tiago', 'Valeria', 'Wesley', 'Yara', 'Amir', 'Beatriz', 'Caio', 'Daniela', 'Emre', 'Fernanda', 'Gustavo', 'Helena', 'Igor', 'Julia', 'Kenji', 'Laura',
  'Mateus', 'Nina', 'Omar', 'Priya', 'Renata', 'Samuel', 'Tânia', 'Vitor', 'Zara', 'Aline', 'Bernardo', 'Clara', 'Davi', 'Eva', 'Fabio', 'Giovana'];
const LAST = ['Moreira', 'Castro', 'Nogueira', 'Ribas', 'Lacerda', 'Prado', 'Okafor', 'Haddad', 'Vasconcelos', 'Brandt', 'Quintana', 'Sato', 'Menezes', 'Farias', 'Torres',
  'Rocha', 'Aziz', 'Bianchi', 'Duarte', 'Esteves', 'Fontes', 'Guerra', 'Ibrahim', 'Kowalski', 'Lima', 'Mendes', 'Novak', 'Ortega', 'Pinheiro', 'Reyes', 'Salgado', 'Tavares'];
let ni = 0; const fake = () => { const n = FIRST[ni % FIRST.length] + ' ' + LAST[(ni * 7 + 3) % LAST.length]; ni++; return n; };
const INST = ['University Hospital', 'Federal University Medical School', 'National Institute of Cardiology', 'Children\'s Hospital', 'School of Medicine', 'Regional Medical Center', 'Faculty of Health Sciences'];

const board = api('api_rest_v1_rpc_list_board_5.json').items;
const details = Object.fromEntries(fs.readdirSync(path.join(CAP, 'api/detail')).map((f) => { const d = JSON.parse(fs.readFileSync(path.join(CAP, 'api/detail', f), 'utf8')); return [d.id, d]; }));
const projects = board.map((p, i) => {
  const d = details[p.id] || {};
  const team = (d.team || [{ role: 'leader' }]).map((t) => ({ name: fake(), role: t.role, institution: INST[(i + (t.role === 'leader' ? 0 : 3)) % INST.length] }));
  return { id: p.id.slice(0, 8), specialty: p.specialty, subspecialty: p.subspecialty, study_type: p.study_type, languages: p.languages, featured: p.featured,
    congress_name: p.congress_name || '', congress_deadline: p.congress_deadline, paper_deadline: p.paper_deadline, expected_hours: d.expected_hours || 4,
    roles: (d.roles || []).map((r) => ({ role: r.role, open: r.open, total: r.total, selected: r.selected, candidates: r.candidates })),
    candidates: d.candidates || 0, team, leader_name: team[0].name };
});

// people: the live list's first 60 profiles keep their areas, skills, topics, country, languages and hours; names and institutions are made up
const people = api('api_rest_v1_rpc_list_people_15.json').items.slice(0, 60).map((p, i) => ({
  id: 'u' + i, name: fake(), country: p.country, institution: INST[i % INST.length], areas: p.areas, main_specialty: p.main_specialty, skills: p.skills,
  topics: (p.topics || []).slice(0, 4), languages: p.languages, weekly_hours: p.weekly_hours, is_senior: p.is_senior }));

const cal = JSON.parse(fs.readFileSync(CAL, 'utf8'));
const conferences = cal.sprints.map((c) => ({ title: c.title.replace(/^\[SUPERSPRINT\]\s*/, ''), super: /SUPERSPRINT/.test(c.title), location: c.location, start: c.start, end: c.end, deadline: c.deadline, link: c.link }));

const out = { generated: new Date().toISOString().slice(0, 10), specialties: SPEC, projects, people, conferences };
fs.writeFileSync(path.resolve(__dirname, '../assets/data.js'), '// built by tools/build_data.cjs; people are made up\nwindow.MP_DATA = ' + JSON.stringify(out) + ';\n');
console.log('projects', projects.length, 'people', people.length, 'conferences', conferences.length, 'specialties', Object.keys(SPEC).length);
