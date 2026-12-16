'use strict';
const KEY = 'groundwork.project.v1', PKEY = 'groundwork.persist';
const MAXFILE = 2e6, MAXSTR = 20000, MAXITEMS = 500;
let lang = (navigator.language || '').toLowerCase().startsWith('mk') ? 'mk' : 'en';
const t = (k, soft) => (STR[lang] && STR[lang][k]) || STR.en[k] || (soft ? '' : k);

const RESP = ['t_investigate', 't_share', 't_support', 't_adapt', 't_connect', 't_test', 't_pause'];
const STAGES = [
 { id: 'start', single: 1, fields: [['team','text'],['title','text'],['group','text'],['location','text'],['concern','area'],['solution','area'],['prompt','area'],['known','area'],['assumed','area'],['questions','area']] },
 { id: 'knowledge', fields: [['kind','select',['initiative','network','strength','report','resource','collaborator']],['title','text'],['date','text'],['ref','url'],['contributes','area'],['limits','area'],['update','area']] },
 { id: 'people', fields: [['group','text'],['why','area'],['participates','select',['yes','no']],['approach','area'],['barriers','area'],['adjust','area'],['method','text'],['status','select',['notApproached','invited','contributed','notReached']]] },
 { id: 'kit', single: 1, kit: 1, fields: [['purpose','area'],['format','select',['conversations','group','observation','questionnaire','review','mapping']],['time','text'],['setting','select',['inperson','remote','both']],['groupsize','text'],['access','area'],['children','select',['no','yes']],['sensitive','select',['no','yes']],['intro','area'],['roles','area'],['closing','area']] },
 { id: 'evidence', fields: [['date','text'],['source','text'],['who','text'],['report','area'],['kind','select',['paraphrase','quote']],['tags','text'],['interp','area'],['alt','area'],['supports','text'],['conflicts','text'],['open','area']] },
 { id: 'responses', fields: [['type','select',RESP],['title','text'],['c_evidence','area'],['c_people','area'],['c_existing','area'],['c_resources','area'],['c_resp','area'],['c_risks','area'],['c_feedback','area'],['c_check','area'],['a_action','area'],['a_who','text'],['a_when','text'],['a_consult','area'],['a_learn','area'],['a_share','area']] }
];
const ST = Object.fromEntries(STAGES.map(s => [s.id, s]));
const CATS = ['strengths','everyday','barriers','differences','overlooked','priorities','responses','followup'];

function blank() {
  const o = { schema: 'groundwork-project', version: 1, meta: { dismissed: [], fictional: false } };
  STAGES.forEach(s => { o[s.id] = s.single ? {} : { items: [] }; });
  o.kit.questions = []; o.kit.seeded = false;
  return o;
}
let S = blank(), view = 'home', dirty = false, persist = false, storeOK = true;

const $ = (s, e = document) => e.querySelector(s);
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  kids.flat().forEach(c => { if (c != null && c !== false) e.append(c instanceof Node ? c : document.createTextNode(String(c))); });
  return e;
}
const say = m => { const l = $('#live'); l.textContent = ''; setTimeout(() => l.textContent = m, 30); };
const safeUrl = u => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
const count = id => (ST[id].single ? 0 : S[id].items.length);

/* ---------- storage ---------- */
function store(fn) { try { return fn(); } catch { storeOK = false; return null; } }
function touch() { dirty = true; if (persist) store(() => localStorage.setItem(KEY, JSON.stringify(S))); renderAside(); }
function initStorage() {
  persist = store(() => localStorage.getItem(PKEY)) === '1';
  if (persist) {
    const raw = store(() => localStorage.getItem(KEY));
    if (raw) { try { S = clean(JSON.parse(raw)); view = 'home'; } catch { /* ignore corrupt */ } }
  }
}
window.addEventListener('beforeunload', e => { if (dirty && !persist) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- save / import ---------- */
function download(name, text, type) {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function saveFile() {
  download('groundwork-project.json', JSON.stringify(S, null, 2), 'application/json');
  dirty = false; say(t('saved'));
}
const hasData = () => JSON.stringify(S) !== JSON.stringify(blank());
function clean(src) {
  if (!src || typeof src !== 'object' || Array.isArray(src)) throw new Error('Not a Groundwork project file.');
  if (src.schema !== 'groundwork-project') throw new Error('Unrecognised file type.');
  if (src.version !== 1) throw new Error('Unsupported version: ' + String(src.version).slice(0, 10));
  const str = v => (typeof v === 'string' ? v.slice(0, MAXSTR) : '');
  const o = blank();
  o.meta.fictional = src.meta && src.meta.fictional === true;
  o.meta.dismissed = Array.isArray(src.meta && src.meta.dismissed) ? src.meta.dismissed.map(str).slice(0, 50) : [];
  for (const st of STAGES) {
    const from = src[st.id];
    if (from !== undefined && (typeof from !== 'object' || from === null)) throw new Error('Invalid section: ' + st.id);
    if (st.single) st.fields.forEach(([k]) => { o[st.id][k] = str(from && from[k]); });
    else {
      const arr = from && from.items;
      if (arr !== undefined && !Array.isArray(arr)) throw new Error('Invalid list: ' + st.id);
      if (arr && arr.length > MAXITEMS) throw new Error('Too many entries in ' + st.id);
      (arr || []).forEach((it, i) => {
        const n = { id: str(it && it.id) || String(i + 1) };
        st.fields.forEach(([k]) => { n[k] = str(it && it[k]); });
        o[st.id].items.push(n);
      });
    }
  }
  const q = src.kit && src.kit.questions;
  if (q !== undefined && !Array.isArray(q)) throw new Error('Invalid questions.');
  (q || []).slice(0, MAXITEMS).forEach(x => {
    const cat = CATS.includes(x && x.cat) ? x.cat : 'followup';
    o.kit.questions.push({ cat, text: str(x && x.text), on: x && x.on === true, lib: x && x.lib === true });
  });
  o.kit.seeded = !!(src.kit && src.kit.seeded === true);
  return o;
}
function importFile(file) {
  if (!file) return;
  if (file.size > MAXFILE) return fail('File is larger than 2 MB.');
  const r = new FileReader();
  r.onerror = () => fail('Could not read the file.');
  r.onload = () => {
    let next;
    try { next = clean(JSON.parse(r.result)); } catch (e) { return fail(e.message.startsWith('Unexpected') ? 'Not valid JSON.' : e.message); }
    if (hasData() && !confirm(t('confirmReplace'))) return;
    S = next; dirty = false; go('start'); say(t('importOk'));
  };
  r.readAsText(file);
}
function fail(m) { say(t('importBad') + m); const e = $('#importerr'); if (e) e.textContent = t('importBad') + m; }

/* ---------- demo ---------- */
function demo() {
  if (hasData() && !confirm(t('confirmReplace'))) return;
  const d = blank(); d.meta.fictional = true;
  Object.assign(d.start, { team: 'Example Neighbourhood Group (FICTIONAL)', title: 'Evening study space (FICTIONAL EXAMPLE)', group: 'Teenagers and parents in a fictional district', location: 'Imaginary town, community hall area',
    concern: 'Teenagers say they have nowhere calm to study in the evening.', solution: 'Open a new study room.', prompt: 'Two parents mentioned it at a meeting.', known: 'The library closes at 17:00.', assumed: 'That the problem is a lack of space rather than transport or noise at home.', questions: 'Where do teenagers study now?\nWhat stops them using existing places?' });
  d.knowledge.items.push(
    { id: '1', kind: 'initiative', title: 'Library opening hours notice', date: '', ref: 'https://example.org', contributes: 'Shows when the library is open.', limits: 'Does not say who uses it.', update: 'Check current hours.' },
    { id: '2', kind: 'strength', title: 'Youth club volunteers', date: '2024', ref: '', contributes: 'Volunteers already know many teenagers.', limits: '', update: '' });
  d.people.items.push(
    { id: '1', group: 'Teenagers who already attend the youth club', why: 'Easy to reach', participates: 'yes', approach: 'Through club leaders', barriers: '', adjust: '', method: 'Small-group discussion', status: 'contributed' },
    { id: '2', group: 'Teenagers who work evenings', why: 'May face different constraints', participates: 'no', approach: 'Ask via parents or employers', barriers: 'Little free time', adjust: 'Short conversations at their convenience', method: 'Individual conversations', status: 'notApproached' });
  d.evidence.items.push(
    { id: 'E1', date: '2026-03', source: 'Group discussion', who: 'Teenagers, youth club', report: 'Said the library closes too early.', kind: 'paraphrase', tags: 'opening hours', interp: 'Hours may matter more than space.', alt: 'Library may also be too far.', supports: '', conflicts: 'E2', open: '' },
    { id: 'E2', date: 'Date unknown', source: 'Conversation', who: 'A parent', report: 'Said the main problem is noise at home, not opening hours.', kind: 'paraphrase', tags: 'noise at home', interp: '', alt: '', supports: '', conflicts: 'E1', open: 'Is this common?' });
  d.responses.items.push({ id: '1', type: 't_support', title: 'Ask the library about evening hours', c_evidence: 'E1', c_people: 'Might exclude teenagers with noise at home who live far away.', c_existing: 'Library exists.', c_resources: 'A volunteer to ask.', c_resp: '', c_risks: '', c_feedback: '', c_check: 'Whether E2 is common.', a_action: 'Ask library about trial hours', a_who: 'Team lead', a_when: 'Next month', a_consult: 'Library staff', a_learn: 'Whether hours are flexible', a_share: 'Tell participants what was found' });
  S = d; dirty = false; go('start');
}

/* ---------- guidance ---------- */
function guidance() {
  const g = [], ev = S.evidence.items;
  if (!ev.length) g.push('noev');
  if ((S.start.solution || '').trim() && !ev.length) g.push('sol');
  const p = S.people.items;
  if (p.length && p.every(x => x.participates === 'yes')) g.push('nonpart');
  if (S.knowledge.items.some(x => !x.date.trim() || /unknown|непознат/i.test(x.date))) g.push('dates');
  const tc = tagCounts(); const single = Object.keys(tc).filter(k => tc[k].length === 1);
  if (single.length) g.push('single');
  if (ev.some(x => x.conflicts.trim())) g.push('conf');
  return g.filter(x => !S.meta.dismissed.includes(x)).map(id => ({ id, single }));
}
function tagCounts() {
  const m = {};
  S.evidence.items.forEach(e => e.tags.split(',').map(x => x.trim()).filter(Boolean).forEach(tg => { (m[tg] = m[tg] || []).push(e.id); }));
  return m;
}
function renderAside() {
  const a = $('#aside'); a.replaceChildren(h('h2', {}, t('guide')));
  const gs = guidance();
  if (!gs.length) a.append(h('p', {}, t('noGuide')));
  gs.forEach(x => {
    a.append(h('div', { class: 'card' },
      h('p', { class: 'pre' }, t('g_' + x.id) + (x.id === 'single' ? x.single.join(', ') + '.' + t('g_single_x') : '')),
      h('details', {}, h('summary', {}, t('why')), h('p', {}, t('g_' + x.id + '_w'))),
      h('button', { type: 'button', class: 'ghost', onclick: () => { S.meta.dismissed.push(x.id); touch(); say(t('dismiss')); } }, t('dismiss'))));
  });
}

/* ---------- field rendering ---------- */
function labelFor(sid, k) {
  return t(`f_${sid}_${k}`, true) || t(sid === 'knowledge' && k === 'kind' ? 'f_knowledge_kind' : sid === 'evidence' && k === 'kind' ? 'f_evidence_kind' : sid === 'responses' && k === 'title' ? 'f_resp_title' : 'f_' + k);
}
function fieldEl(sid, obj, [k, type, opts], uid) {
  const id = `${uid}-${k}`; let c;
  if (type === 'area') c = h('textarea', { id, rows: 3, maxlength: MAXSTR });
  else if (type === 'select') {
    c = h('select', { id }, ['', 'unsure', ...opts].map(v => h('option', { value: v }, v === '' ? '—' : v === 'unsure' ? t('unsure') : t('o_' + v))));
  } else c = h('input', { id, type: type === 'url' ? 'url' : 'text', maxlength: MAXSTR });
  c.value = obj[k] || '';
  c.addEventListener('input', () => { obj[k] = c.value; touch(); });
  const wrap = h('div', {}, h('label', { for: id }, labelFor(sid, k)), c);
  if (type === 'url') {
    const note = h('p', { class: 'err', id: id + '-e' });
    c.setAttribute('aria-describedby', id + '-e');
    c.addEventListener('change', () => { note.textContent = c.value && !safeUrl(c.value) ? 'Use a link starting with http:// or https://' : ''; });
    wrap.append(note);
  }
  return wrap;
}

/* ---------- views ---------- */
function stageView(sid) {
  const st = ST[sid], m = $('#main');
  m.replaceChildren(h('h1', { tabindex: -1 }, t('s_' + sid)), h('p', {}, t('d_' + sid)));
  if (sid === 'evidence') m.append(h('p', { class: 'notice' }, t('anon')));
  if (st.single) {
    const f = h('div', { class: 'entry' }, st.fields.map(fd => fieldEl(sid, S[sid], fd, sid)));
    m.append(h('div', { class: 'card' }, f));
    if (sid === 'start') m.append(startSummary());
    if (sid === 'kit') kitExtras(m);
  } else {
    S[sid].items.forEach((it, i) => {
      m.append(h('fieldset', { class: 'card' }, h('legend', {}, `${t('entry')} ${it.id.length < 5 ? it.id : i + 1}`),
        h('div', { class: 'entry' }, st.fields.map(fd => fieldEl(sid, it, fd, `${sid}${i}`))),
        sid === 'knowledge' && safeUrl(it.ref) ? h('p', {}, h('a', { href: safeUrl(it.ref), rel: 'noopener noreferrer', target: '_blank' }, it.ref)) : null,
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'ghost', onclick: () => { if (confirm(t('confirmRemove'))) { S[sid].items.splice(i, 1); touch(); stageView(sid); say(t('remove')); } } }, t('remove')))));
    });
    m.append(h('button', { type: 'button', onclick: () => { addItem(sid); stageView(sid); const f = $('main fieldset:last-of-type input,main fieldset:last-of-type select'); f && f.focus(); } }, t('add')));
    if (sid === 'evidence') themeView(m);
    if (sid === 'people') m.append(h('div', { class: 'notice' }, [...new Set(S.people.items.map(x => x.status || 'unsure'))].length ? S.people.items.map(x => `${x.group || '—'}: ${t('o_' + x.status, true) || t('unsure')}`).join(' · ') : ''));
  }
  m.append(stageNav(sid));
}
function addItem(sid) {
  const items = S[sid].items, it = {}; ST[sid].fields.forEach(([k]) => it[k] = '');
  if (sid === 'evidence') { const n = Math.max(0, ...items.map(x => parseInt(x.id.slice(1), 10) || 0)) + 1; it.id = 'E' + n; }
  else it.id = String(items.length + 1);
  items.push(it); touch();
}
function startSummary() {
  const s = S.start, c = h('div', { class: 'card' }, h('h2', {}, t('sum_title')));
  [['concern'], ['solution'], ['known'], ['assumed'], ['questions']].forEach(([k]) => { if (s[k] && s[k].trim()) c.append(h('h3', {}, labelFor('start', k)), h('p', { class: 'pre' }, s[k])); });
  return c;
}
function stageNav(sid) {
  const i = STAGES.findIndex(s => s.id === sid);
  return h('div', { class: 'row' },
    i > 0 ? h('button', { type: 'button', class: 'ghost', onclick: () => go(STAGES[i - 1].id) }, '← ' + t('s_' + STAGES[i - 1].id)) : null,
    i < STAGES.length - 1 ? h('button', { type: 'button', onclick: () => go(STAGES[i + 1].id) }, t('s_' + STAGES[i + 1].id) + ' →') : h('button', { type: 'button', onclick: () => go('review') }, t('review') + ' →'));
}
function kitExtras(m) {
  const k = S.kit;
  if (k.children === 'yes' || k.sensitive === 'yes') m.append(h('div', { class: 'notice warn', role: 'note' }, t('safeguard')));
  if (!k.seeded) { QLIB.forEach(([cat, en, mk]) => k.questions.push({ cat, text: lang === 'mk' ? mk : en, on: false, lib: true })); k.seeded = true; touch(); }
  m.append(h('h2', {}, t('methods')));
  k && ['conversations','group','observation','questionnaire','review','mapping'].forEach(id => m.append(
    h('details', {}, h('summary', {}, t('m_' + id)), h('p', {}, h('strong', {}, t('reveals') + ': '), t('m_' + id + '_r')), h('p', {}, h('strong', {}, t('misses') + ': '), t('m_' + id + '_m')))));
  m.append(h('h2', {}, t('q_title')), h('p', {}, t('q_help')));
  const list = h('div', {});
  k.questions.forEach((q, i) => {
    const id = 'q' + i;
    list.append(h('div', { class: 'card' },
      h('div', { class: 'row' }, h('input', { type: 'checkbox', id: id + 'c', checked: q.on, 'aria-label': t('q_title') + ': ' + t('cat_' + q.cat), onchange: e => { q.on = e.target.checked; touch(); } }),
        h('span', { class: 'tag' }, t('cat_' + q.cat))),
      h('label', { for: id }, t('q_new')),
      Object.assign(h('textarea', { id, rows: 2, maxlength: MAXSTR, oninput: e => { q.text = e.target.value; touch(); } }), { value: q.text }),
      h('div', { class: 'row' },
        h('button', { type: 'button', class: 'ghost', disabled: i === 0, onclick: () => mv(k.questions, i, -1) }, t('up')),
        h('button', { type: 'button', class: 'ghost', disabled: i === k.questions.length - 1, onclick: () => mv(k.questions, i, 1) }, t('down')),
        h('button', { type: 'button', class: 'ghost', onclick: () => { if (confirm(t('confirmRemove'))) { k.questions.splice(i, 1); touch(); stageView('kit'); } } }, t('remove')))));
  });
  m.append(list);
  const sel = h('select', { id: 'newqcat' }, CATS.map(c => h('option', { value: c }, t('cat_' + c))));
  const inp = h('input', { id: 'newq', type: 'text', maxlength: MAXSTR });
  m.append(h('div', { class: 'card' }, h('h3', {}, t('q_add')), h('label', { for: 'newqcat' }, t('cat_strengths').length ? '' : ''), sel, h('label', { for: 'newq' }, t('q_new')), inp,
    h('div', { class: 'row' }, h('button', { type: 'button', onclick: () => { if (!inp.value.trim()) return; k.questions.push({ cat: sel.value, text: inp.value, on: true, lib: false }); touch(); stageView('kit'); } }, t('q_add')))));
}
function mv(arr, i, d) { const j = i + d; [arr[i], arr[j]] = [arr[j], arr[i]]; touch(); stageView('kit'); const b = $(`#q${j}`); b && b.focus(); }
function themeView(m) {
  const tc = tagCounts(), tags = Object.keys(tc);
  if (!tags.length) return;
  const c = h('div', { class: 'card' }, h('h2', {}, t('themes')));
  tags.forEach(tg => c.append(h('p', {}, h('strong', {}, tg + ': '), tc[tg].join(', '))));
  m.append(c);
  // Grouping without drag: pick an existing tag to append to an entry.
  m.querySelectorAll('fieldset.card').forEach((fs, i) => {
    const it = S.evidence.items[i]; if (!it) return;
    const sel = h('select', { 'aria-label': t('addTheme') + ' (' + it.id + ')', onchange: e => {
      const v = e.target.value; if (!v) return;
      const cur = it.tags.split(',').map(x => x.trim()).filter(Boolean);
      if (!cur.includes(v)) { cur.push(v); it.tags = cur.join(', '); touch(); stageView('evidence'); }
    } }, h('option', { value: '' }, t('addTheme')), tags.map(tg => h('option', { value: tg }, tg)));
    fs.append(h('div', { class: 'row' }, sel));
  });
}
function reviewView() {
  const m = $('#main'); m.replaceChildren(h('h1', { tabindex: -1 }, t('sum_title')), h('p', { class: 'notice' }, t('sum_note')));
  if (S.meta.fictional) m.append(h('p', { class: 'notice warn' }, 'FICTIONAL EXAMPLE'));
  const gaps = [];
  STAGES.forEach(st => {
    const c = h('div', { class: 'card' }, h('h2', {}, t('s_' + st.id)));
    let any = false;
    const show = (obj, title) => {
      const box = h('div', {}, title ? h('h3', {}, title) : null);
      st.fields.forEach(([k, type]) => { const v = obj[k]; if (v && v.trim()) { any = true; box.append(h('p', { class: 'pre' }, h('strong', {}, labelFor(st.id, k) + ': '), type === 'select' ? (t('o_' + v, true) || t('unsure')) : v)); } });
      c.append(box);
    };
    if (st.single) show(S[st.id]); else S[st.id].items.forEach(it => show(it, it.id));
    if (st.kit) { const qs = S.kit.questions.filter(q => q.on && q.text.trim()); qs.forEach(q => c.append(h('p', { class: 'pre' }, '• ' + q.text))); if (qs.length) any = true; }
    if (!any) gaps.push(t('s_' + st.id)); else m.append(c);
  });
  if (gaps.length) m.append(h('div', { class: 'card' }, h('h2', {}, t('gaps')), h('ul', {}, gaps.map(g => h('li', {}, g)))));
}
function homeView() {
  const m = $('#main');
  const file = h('input', { type: 'file', id: 'imp', accept: 'application/json,.json', class: 'sr', onchange: e => { importFile(e.target.files[0]); e.target.value = ''; } });
  m.replaceChildren(h('h1', { tabindex: -1 }, CONFIG.appName), h('p', {}, h('strong', {}, t('tagline'))), h('p', {}, t('intro')),
    h('h2', {}, '→'),
    h('div', { class: 'row' }, h('button', { type: 'button', onclick: () => go('start') }, t('e1')), h('button', { type: 'button', onclick: () => go('people') }, t('e2')), h('button', { type: 'button', onclick: () => go('evidence') }, t('e3'))),
    h('div', { class: 'row' },
      h('button', { type: 'button', class: 'ghost', onclick: () => { if (hasData() && !confirm(t('confirmReplace'))) return; S = blank(); dirty = false; go('start'); } }, t('newp')),
      h('button', { type: 'button', class: 'ghost', onclick: () => file.click() }, t('importp')),
      h('button', { type: 'button', class: 'ghost', onclick: demo }, t('demo')), file),
    h('p', { class: 'err', id: 'importerr', role: 'alert' }),
    h('h2', {}, t('map')), h('p', {}, t('mapHelp')),
    h('ol', {}, STAGES.map(s => h('li', {}, h('button', { type: 'button', class: 'ghost', onclick: () => go(s.id) }, t('s_' + s.id)), s.single ? '' : ` — ${count(s.id)} ${t('entries')}`))));
}
function textView(titleKey, bodyKey, extra) {
  const m = $('#main'); m.replaceChildren(h('h1', { tabindex: -1 }, t(titleKey)), t(bodyKey).map(p => h('p', {}, p)));
  if (extra) extra(m);
}
function aboutView() {
  const m = $('#main'); textView('aboutTitle', 'about');
  m.append(h('h2', {}, t('reqTitle')), t('req').map(p => h('p', {}, p)), h('p', { class: 'card' }, t('copyWord')),
    h('button', { type: 'button', onclick: () => { (navigator.clipboard ? navigator.clipboard.writeText(t('copyWord')) : Promise.reject()).then(() => say(t('copied')), () => say(t('copyWord'))); } }, t('copy')),
    h('p', {}, t('reqNote')));
}

/* ---------- shell ---------- */
function go(v) {
  view = v;
  const m = $('#main');
  if (ST[v]) stageView(v); else if (v === 'review') reviewView(); else if (v === 'about') aboutView();
  else if (v === 'privacy') textView('privTitle', 'priv'); else homeView();
  renderNav(); renderAside();
  const hd = $('h1', m); if (hd) { document.title = hd.textContent + ' · ' + CONFIG.appName; hd.focus(); }
  window.scrollTo(0, 0);
}
function renderNav() {
  const items = [['home', t('home')], ...STAGES.map(s => [s.id, t('s_' + s.id)]), ['review', t('review')], ['about', t('about')], ['privacy', t('privacy')]];
  $('#nav').replaceChildren(...items.map(([id, label]) => h('button', { type: 'button', 'aria-current': id === view ? 'page' : null, onclick: () => go(id) }, label)));
}
function renderBar() {
  const cb = h('input', { type: 'checkbox', id: 'persist', checked: persist, onchange: e => {
    persist = e.target.checked;
    const ok = store(() => { localStorage.setItem(PKEY, persist ? '1' : '0'); if (persist) localStorage.setItem(KEY, JSON.stringify(S)); else localStorage.removeItem(KEY); return true; });
    if (!ok) { persist = false; e.target.checked = false; say(t('storeOff')); }
  } });
  $('#bar').replaceChildren(h('button', { type: 'button', onclick: saveFile }, t('save')),
    h('span', {}, cb, ' ', h('label', { for: 'persist', style: 'display:inline;font-weight:400' }, t('persist'))),
    h('button', { type: 'button', class: 'ghost', onclick: () => { store(() => { localStorage.removeItem(KEY); localStorage.removeItem(PKEY); }); persist = false; $('#persist').checked = false; say(t('cleared')); } }, t('clear')));
}
function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
  $('#appname').textContent = CONFIG.appName; $('#lang').textContent = t('langBtn');
  $('#logo-ek').alt = lang === 'mk' ? 'Лого на EKOLiTiKA' : 'EKOLiTiKA logo';
  $('#logo-num').alt = lang === 'mk' ? 'Лого на NUM' : 'NUM logo';
  $('#foot').textContent = t('credit') + ' ' + t('foot');
  renderBar();
}
$('#lang').addEventListener('click', () => { lang = lang === 'en' ? 'mk' : 'en'; applyLang(); go(view); });
initStorage(); applyLang(); go('home');
