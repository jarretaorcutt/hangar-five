/* Writes two course files: course-file/hangar-five-course.imscc, everything, and course-file/drone-course.imscc, the 16-week drone course from tools/drone-course.mjs.
   It also writes drone-course.html and skills-check.html, so the website and the files always say the same.
   The first one is the whole course in one file, for Canvas, Moodle, Blackboard, Brightspace and other course systems.
   The format is IMS Common Cartridge 1.1. All of them read that version, and it is a plain zip with web pages, links and quizzes in it.
   Run it after you change a lesson, a lab sheet or a question:   node tools/course.mjs
   With --check it changes nothing and fails when the file is out of date.

   For each lesson: a page about it, a link to the lesson on the site, a lab sheet and a quiz of 10 questions. The lesson itself stays on the site, so a correction there reaches every class.
   Two things the systems do that shape this file. Moodle takes frames, scripts and styles out of a page, so a page here needs none of them.
   Moodle also shows the feedback of every condition with continue="Yes" for all answers, so only the general one has it.
   Designed by Jarret A. Orcutt, instructional designer. */
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { BAYS as EVERY } from '../js/catalog.js'; import { Q as PART107, AREAS } from '../js/questions.js'; import * as General from '../exam/general.js'; import * as Shop from '../exam/shop-ready.js'; import { WEEKS, POINTS, OUTCOMES, CHECKS, LOG, ROOM } from './drone-course.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SITE = 'https://jarretaorcutt.github.io/hangar-five/', CHART = JSON.parse(fs.readFileSync(path.join(root, 'tools/chart-questions.json'), 'utf8'));
/** This file is the aerospace and drone course. Manufacturing and safety are not in it. */
const BAYS = EVERY.filter(b => ['drones', 'electrical', 'structures', 'quality', 'aircraft'].includes(b.id));
const CREDIT = 'Designed by Jarret A. Orcutt, instructional designer', EACH = 10;

/** Questions that only make sense beside the 3D picture or the step before them. They stay in the lesson and out of the quiz. The start of the question is enough. */
const NEEDS_THE_LESSON = {
  'box-test': ['Why does the test use a load on J2', 'All eight test points', 'TP4 is dead', 'TP6 reads'], charts: ['A mesa under the same', 'Job A moves'], corrosion: ['Which one gets eaten'],
  'drone-build': ['You change to a mount plate', 'The case only fits'], electricity: ['You swap the probes', 'You move the meter', 'You take the switch out'], harness: ['On the next harness', 'You notice that blue'],
  'how-it-flies': ['The same airplane descends', 'Now only the front hole'], nonconformance: ['Another clip measures', 'Lot 419', 'How could you prove', 'Two months later'], rivets: ['The same rivet'],
  schematics: ['What does CB4', 'CB3 opens', 'The list says P1-D', 'Only the blower'], turbine: ['The screen shows silver'], weather: ['Same night', 'Same field'], 'weight-balance': ['You level it on jacks', 'You could put the ballast'] };

// ---------- words ----------
const x = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Lesson words may have <b> and nothing else. */
const rich = t => x(t).replace(/&lt;(\/?)b&gt;/g, '<$1b>').replace(/&amp;(lt|gt|amp|deg);/g, '&$1;');
const list = (l, tag = 'ul') => `<${tag}>${l.map(t => `<li>${t}</li>`).join('')}</${tag}>`, out = (href, words) => `<a href="${href}" target="_blank" rel="noopener">${words}</a>`;
/** The same mix every time, so the file only changes when the words do. */
const seeded = s => { let a = 2166136261; for (const c of s) a = Math.imul(a ^ c.charCodeAt(0), 16777619); return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const mix = (l, s) => { const r = seeded(s), a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- what is in the course ----------
const w = { console }; w.window = w; vm.createContext(w);
const LESSONS = BAYS.flatMap(b => b.lessons.map(l => ({ ...l, bay: b }))).map((l, i) => {
  vm.runInContext(fs.readFileSync(path.join(root, `extra/${l.id}.js`), 'utf8'), w, { filename: `extra/${l.id}.js` });
  const e = w.Extra[l.id], skip = NEEDS_THE_LESSON[l.id] || [], used = new Set, all = Object.values(e.stops).flatMap(s => s.more || []);
  const ask = all.filter(q => { const s = skip.find(k => q.q.startsWith(k)); if (s) used.add(s); return !s; });
  for (const k of skip) if (!used.has(k)) throw new Error(`${l.id}: no question starts with “${k}”`);
  if (ask.length < EACH) throw new Error(`${l.id}: only ${ask.length} questions for the quiz`);
  const drop = ask.length - EACH, out = new Set(Array.from({ length: drop }, (_, k) => Math.floor((k + .5) * ask.length / drop)));
  return { ...l, no: i + 1, page: e.page, sheet: e.sheet, ask: ask.filter((_, k) => !out.has(k)), url: `${SITE}lessons/${l.id}.html` };
});
const from = (S, src) => src?.length ? `<br>Source: ${src.map(([id, at]) => `${x(S[id].short || S[id].title)}, ${x(at)}`).join('; ')}.` : '';
const lessonQuiz = l => ({ id: `q_${l.id}`, title: `Quiz: ${l.t}`, kind: 'lesson', items: l.ask.map(q => { const o = mix([0, 1, 2], q.q); return { q: rich(q.q), a: o.map(i => rich(q.a[i])), c: o.indexOf(q.c), not: o.map(i => rich(q.not[i])), why: rich(q.why) + from(w.Sources, q.src) }; }) });

/** Practice tests with no question twice. Each has the shares of the real test plan, or of the site's own test. */
function forms(id, title, bank, area, share, n, minutes) {
  const left = Object.fromEntries(Object.keys(share).map(k => [k, mix(bank.filter(q => area(q) === k), id + k)]));
  return Array.from({ length: n }, (_, i) => {
    const pick = Object.entries(share).flatMap(([k, m]) => { const got = left[k].splice(0, m); if (got.length < m) throw new Error(`${id}: not enough questions in ${k}`); return got; }), name = `${title} ${'ABC'[i]}`;
    return { id: `x_${id}_${'abc'[i]}`, title: name, kind: 'exam', minutes, items: mix(pick, name) };
  });
}
const exam = (q, S) => { const o = mix([0, 1, 2], q.q); return { q: x(q.q), a: o.map(i => x(q.o[i])), c: o.indexOf(q.c), not: o.map(i => x(q.not[i])), why: x(q.why) + S }; };
const shares = E => Object.fromEntries(Object.entries(E.areas).map(([k, v]) => [k, v[1]])), turn = (l, f) => l.map(t => ({ ...t, items: t.items.map(f) }));
const TESTS = {
  part107: turn(forms('part107', 'Part 107 practice test', PART107, q => q[0], Object.fromEntries(Object.entries(AREAS).map(([k, v]) => [k, v[1]])), 2, 120),
    ([, q, o, why, src, no]) => exam({ q, o, c: 0, not: ['', ...no], why }, `<br>Source: ${/^\d/.test(src) ? '14 CFR ' : ''}${x(src)}.`)),
  shop: turn(forms('shop', 'Shop ready practice test', Shop.Q, q => q.a, shares(Shop.EXAM), 2, Shop.EXAM.minutes), q => exam(q, from(Shop.SOURCES, q.src))),
  general: turn(forms('general', 'Mechanic General practice test', General.Q, q => q.a, shares(General.EXAM), 3, General.EXAM.minutes), q => exam(q, from(General.SOURCES, q.src))) };
const QUIZZES = LESSONS.map(lessonQuiz), EXAMS = Object.values(TESTS).flat(), count = [...QUIZZES, ...EXAMS].reduce((n, q) => n + q.items.length, 0);
const TALK = { drones: 'Pick one flight job near you: a roof, a tower, a farm or a road. Say what you would check before you take off, and what would make you stay on the ground.',
  electrical: 'Tell about a time when something electrical did not work. What did you check first? What would you check first now?',
  structures: 'You find a fault in your own work, and nobody else saw it. What do you do, and what does it cost if you say nothing?',
  quality: 'A part is a tiny bit out of tolerance, and the order is late. What do you say to the person who wants to ship it?',
  aircraft: 'Somebody asks you to sign for work that you did not see. What do you answer?',
  controls: 'A machine stopped and the line is waiting. Say what you check first, second and third, and why in that order.',
  machining: 'The first part is good and the tenth part is too big. What changed? Say how you would find out.',
  robotics: 'A robot takes over a job that a person did by hand. Which new jobs does that make, and which one would you want?',
  plant: 'A coworker reaches past a guard to clear a jam and it works. What do you say, and when do you say it?',
  safety: 'Your boss is in a hurry and tells you to skip the lockout this one time. What do you say, word for word?',
  'site-safety': 'Tell about a building site you have seen. What could have hurt somebody there, and who could have fixed it before work started?' };

// ---------- pages ----------
const STYLE = 'body{font:17px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1b2127;background:#fff;max-width:46rem;margin:0 auto;padding:1.25rem}h1{font-size:1.7rem;line-height:1.2}h2{font-size:1.2rem;margin-top:1.8rem}img{max-width:100%;height:auto;border-radius:6px}a{color:#0b5fa5}li{margin:.3rem 0}table{border-collapse:collapse;width:100%}th,td{border:1px solid #aab4be;padding:.45rem .6rem;text-align:left;vertical-align:top}';
const BY = `<p>${CREDIT}. ${out(SITE, 'Hangar Five')}. Free for your class, with the author’s name left on it. ${out('https://github.com/jarretaorcutt/hangar-five/blob/main/LICENSE', 'Terms of use')}.</p>`;
const page = (title, body) => `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta http-equiv="Content-Type" content="text/html; charset=utf-8">\n<title>${title}</title>\n<style>${STYLE}</style>\n</head>\n<body>\n<h1>${title}</h1>\n${body}\n<hr>\n${BY}\n</body>\n</html>\n`;
const about = l => page(l.t, `<p><img src="${l.id}.webp" alt="A picture from the 3D lesson ${x(l.t)}" width="720" height="507"></p>
<p><b>${x(l.goal)}</b></p>
<p>${l.time}. ${l.steps.length} steps. It runs in your browser, free and with no account.</p>
<p><b>${out(l.url, 'Open the 3D lesson')}</b></p>
<h2>After this lesson you can</h2>
${list(Object.values(l.skills).map(rich))}
<h2>Do this</h2>
${list(['Open the 3D lesson and do every step. When you get one wrong, read the question that comes back. It helps you see why.', 'Take the quiz. It has 10 questions, and you may take it again.', 'Take the lab sheet to the bench and do the work with real tools, when your teacher says so.'], 'ol')}
<h2>Safety</h2>
<p>${rich(l.page.warn || 'Practice here first. Do the real work only with training, the right protection and a supervisor with you.')}</p>
<h2>The steps</h2>
${list(l.steps.map(rich), 'ol')}
<p>${rich(l.page.note || 'Your shop’s drawing and the maker’s instructions come first. When they ask for something else, follow them.')}</p>`);
const lab = l => page(`Lab sheet: ${l.t}`, `<p>Name: ____________________ Partner: ____________________ Date: ____________</p>
<p><b>Goal:</b> ${rich(l.sheet.goal)}</p>
<p><b>Time:</b> ${rich(l.sheet.time)}</p>
<p>${out(`${SITE}lab-sheets.html#${l.id}`, 'Print this sheet on one page')}</p>
<h2>You need</h2>
${list([].concat(l.sheet.need).map(rich))}
<h2>Safety first</h2>
${list([].concat(l.sheet.safety).map(rich))}
<h2>Do this</h2>
${list([].concat(l.sheet.steps).map(rich), 'ol')}
<h2>Check your work</h2>
${list([].concat(l.sheet.check).map(rich))}
<h2>Turn in</h2>
<p>${rich(l.sheet.turnIn)}</p>
<p>Teacher saw it done: ____________________</p>`);
const welcome = page('Welcome to Hangar Five', `<p><b>Train for aerospace and drone jobs.</b> You do the real work in 3D: strip a wire, set a torque wrench, read a print, find the fault in a drone. Then you do it with real tools.</p>
<h2>What is in this course</h2>
${list([`${LESSONS.length} lessons in ${BAYS.length} bays. Each has a 3D lesson, a quiz and a lab sheet.`, `${EXAMS.length} practice tests: FAA Part 107 for drone pilots, Shop ready for a first shop job, and the General section for aircraft mechanics.`, 'A question to talk about in each bay.'])}
<table><tr><th>Bay</th><th>What you learn</th><th>Jobs</th></tr>${BAYS.map(b => `<tr><td>${b.n}</td><td>${b.d}</td><td>${b.jobs}</td></tr>`).join('')}</table>
<h2>How each lesson works</h2>
${list(['Read the first page. It says what you will learn.', 'Open the 3D lesson. It opens in a new tab. You need the internet, a current browser and about 20 minutes.', 'Come back here and take the quiz.', 'Do the lab sheet when your teacher says so.'], 'ol')}
<p>The 3D lessons are free and need no account. Your progress in them stays in your own browser, so use the same computer when you can. The quiz scores are kept here in your course.</p>
<h2>What it is not</h2>
<p>It is practice. It does not give a certificate, a license or FAA credit, and it does not promise a job. The practice tests were written for this site. They are not FAA questions.</p>
<h2>How to cite it</h2>
<p>Orcutt, J. A. (2026). <i>Hangar Five</i> [Computer software]. ${SITE}</p>`);
const weeks = Array.from({ length: Math.ceil(LESSONS.length / 2) }, (_, i) => LESSONS.slice(i * 2, i * 2 + 2)), last = weeks.length, after = { 4: 'Part 107 practice test A', 6: 'Part 107 practice test B', [last - 2]: 'Shop ready practice test A', [last - 1]: 'Shop ready practice test B, Mechanic General practice test A', [last]: 'Mechanic General practice tests B and C' };
const guide = page('Teacher guide', `<p>Students cannot see this page in most course systems. Look at your course as a student once, to be sure.</p>
<h2>Start in ten minutes</h2>
${list(['Open one lesson and do it yourself. Most take about 20 minutes.', 'Delete the bays that you do not need. Each bay stands alone.', 'Set the points and the due dates. The file brings none.', 'Look at the quiz settings: how many tries, and when students see the reasons.', 'Publish the modules, if your system hides them at first.', 'Check that your school’s network allows <b>jarretaorcutt.github.io</b>. The 3D lessons load from there.'], 'ol')}
<h2>What gets a grade</h2>
<p>The quizzes and the practice tests go to your grade book. The 3D lesson opens in its own tab, and its score does not come back by itself. There are two ways to get it:</p>
${list([`Make a lesson file on the ${out(SITE + 'class.html#course', 'class page')}. It uses SCORM 1.2 and sends the score of one lesson to your grade book. Your system needs SCORM turned on.`, `Give your class one link from the ${out(SITE + 'class.html', 'class page')}. Students send you a report of what they got right the first time.`])}
<h2>A plan for ${weeks.length} weeks</h2>
<p>Two lessons a week, about three hours with the lab work. For a full year, take one lesson a week. To teach drones only, use the ${out(SITE + 'drone-course.html', '16-week drone course')}.</p>
<table><tr><th>Week</th><th>Lessons</th><th>Practice test</th></tr>${weeks.map((l, i) => `<tr><td>${i + 1}</td><td>${l.map(q => q.t).join('<br>')}</td><td>${after[i + 1] || ''}</td></tr>`).join('')}</table>
<h2>How to use the scores</h2>
<p>Use them to decide what to teach next. The questions and the answers are on a public website, and nobody watches the student work. For a skill, watch the student do it with real tools.</p>
<h2>More for you</h2>
${list([out(SITE + 'lab-sheets.html', 'All lab sheets, ready to print'), out(SITE + '#teach', 'Lesson plans, a kit list and a big-screen quiz'), out(SITE + 'schools.html', 'Facts for your school: cost, privacy and how to start')])}
<h2>Your terms</h2>
<p>You may put this course into the course system of your own school or class and take out or add what you need, with the author’s name left on it. You may not sell it or publish it somewhere else.</p>`);
const testPage = page('About the practice tests', `<p>These tests were written for this site. They are not FAA questions, and a good score is not a certificate.</p>
<table><tr><th>Test</th><th>Questions</th><th>Time</th><th>To pass</th></tr><tr><td>Part 107, forms A and B</td><td>60</td><td>120 minutes</td><td>70 percent on the real test</td></tr><tr><td>Shop ready, forms A and B</td><td>${Shop.EXAM.pick}</td><td>${Shop.EXAM.minutes} minutes</td><td>${Shop.EXAM.pass} percent, set by this site</td></tr><tr><td>Mechanic General, forms A, B and C</td><td>${General.EXAM.pick}</td><td>${General.EXAM.minutes} minutes</td><td>${General.EXAM.pass} percent on the real test</td></tr></table>
<p>No question comes twice in two forms of the same test. So form A shows what to study, and form B shows if it worked.</p>
<h2>Mechanic General</h2>
<p>${x(General.EXAM.about)}</p>
<h2>Shop ready</h2>
<p>${x(Shop.EXAM.about)}</p>
<p>Rules change. Read the current FAA pages before you take a real test.</p>`);

// ---------- the zip. The date in it never changes, so the same words always make the same file ----------
function zip(l, note) {
  const DAY = 2026 - 1980 << 9 | 12 << 5 | 29, parts = [], dir = []; let at = 0;
  const head = (sign, f) => { const b = Buffer.alloc(4 + f.reduce((n, [s]) => n + s, 0)); b.writeUInt32LE(sign, 0); let p = 4; for (const [s, v] of f) { b.writeUIntLE(v, p, s); p += s; } return b; };
  for (const { name, data } of l) {
    const n = Buffer.from(name), z = zlib.deflateRawSync(data, { level: 9 }), same = [[2, 20], [2, 0x0800], [2, 8], [2, 0], [2, DAY], [4, zlib.crc32(data)], [4, z.length], [4, data.length], [2, n.length], [2, 0]];
    parts.push(head(0x04034b50, same), n, z); dir.push(head(0x02014b50, [[2, 20], ...same, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), n); at += 30 + n.length + z.length;
  }
  const size = dir.reduce((n, b) => n + b.length, 0); return Buffer.concat([...parts, ...dir, head(0x06054b50, [[2, 0], [2, 0], [2, l.length], [2, l.length], [4, size], [4, at], [2, note.length]]), Buffer.from(note)]);
}
// ---------- one course file: o = {id, name, about, out, total, fill(tools) that puts the parts in and gives the outline} ----------
let old = 0;
function cartridge(o) {
const files = [], resources = [], put = (name, data) => files.push({ name, data: Buffer.isBuffer(data) ? data : Buffer.from(data, 'utf8') });
const TEACHER = '<metadata><lom:lom><lom:educational><lom:intendedEndUserRole><lom:source>IMSGLC_CC_Rolesv1p1</lom:source><lom:value>Instructor</lom:value></lom:intendedEndUserRole></lom:educational></lom:lom></metadata>';
const web = (id, name, html, more = [], role = '') => { put(`web/${name}`, html); resources.push(`<resource identifier="${id}" type="webcontent" href="web/${name}">${role}${['web/' + name, ...more].map(f => `<file href="${f}"/>`).join('')}</resource>`); };
const part = (id, type, xml) => { const f = `${id}/${id}.xml`; put(f, '<?xml version="1.0" encoding="UTF-8"?>\n' + xml); resources.push(`<resource identifier="${id}" type="${type}"><file href="${f}"/></resource>`); };
const link = (id, title, url) => part(id, 'imswl_xmlv1p1', `<webLink xmlns="http://www.imsglobal.org/xsd/imsccv1p1/imswl_v1p1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsglobal.org/xsd/imsccv1p1/imswl_v1p1 http://www.imsglobal.org/profile/cc/ccv1p1/ccv1p1_imswl_v1p1.xsd"><title>${x(title)}</title><url href="${x(url)}" target="_blank"/></webLink>\n`);
const talk = (id, title, html) => part(id, 'imsdt_xmlv1p1', `<topic xmlns="http://www.imsglobal.org/xsd/imsccv1p1/imsdt_v1p1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsglobal.org/xsd/imsccv1p1/imsdt_v1p1 http://www.imsglobal.org/profile/cc/ccv1p1/ccv1p1_imsdt_v1p1.xsd"><title>${x(title)}</title><text texttype="text/html">${x(html)}</text></topic>\n`);
const field = (k, v) => `<qtimetadatafield><fieldlabel>${k}</fieldlabel><fieldentry>${v}</fieldentry></qtimetadatafield>`, mat = t => `<material><mattext texttype="text/html">${x(t)}</mattext></material>`, says = (id, t) => `<itemfeedback ident="${id}"><flow_mat>${mat(t)}</flow_mat></itemfeedback>`;
/** One question. Every wrong answer has its own reason, and the general feedback has the full reason with its source. */
function item(q, id, n) {
  const L = ['a', 'b', 'c'].map(l => `${id}_${l}`), right = 'That is right.';
  return `<item ident="${id}" title="Question ${n}"><itemmetadata><qtimetadata>${field('cc_profile', 'cc.multiple_choice.v0p1')}</qtimetadata></itemmetadata><presentation>${mat(`${q.pic ? `<p><img src="${SITE}course-file/charts/${q.pic}" alt="Practice chart of a made-up place" width="960" height="705"></p>` : ''}<p>${q.q}</p>`)}<response_lid ident="${id}_r" rcardinality="Single"><render_choice>${q.a.map((a, i) => `<response_label ident="${L[i]}">${mat(a)}</response_label>`).join('')}</render_choice></response_lid></presentation>`
    + `<resprocessing><outcomes><decvar maxvalue="100" minvalue="0" varname="SCORE" vartype="Decimal"/></outcomes><respcondition continue="Yes"><conditionvar><other/></conditionvar><displayfeedback feedbacktype="Response" linkrefid="general_fb"/></respcondition>`
    + q.a.map((_, i) => `<respcondition continue="No"><conditionvar><varequal respident="${id}_r">${L[i]}</varequal></conditionvar>${i === q.c ? '<setvar action="Set" varname="SCORE">100</setvar>' : ''}<displayfeedback feedbacktype="Response" linkrefid="${L[i]}_fb"/></respcondition>`).join('')
    + `</resprocessing>${says('general_fb', `<p>${q.why}</p>`)}${q.a.map((_, i) => says(`${L[i]}_fb`, `<p>${i === q.c ? right : q.not[i]}</p>`)).join('')}</item>`;
}
const quiz = t => part(t.id, 'imsqti_xmlv1p2/imscc_xmlv1p1/assessment', `<questestinterop xmlns="http://www.imsglobal.org/xsd/ims_qtiasiv1p2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsglobal.org/xsd/ims_qtiasiv1p2 http://www.imsglobal.org/profile/cc/ccv1p1/ccv1p1_qtiasiv1p2p1_v1p0.xsd"><assessment ident="${t.id}_t" title="${x(t.title)}"><qtimetadata>${field('cc_profile', 'cc.exam.v0p1')}${field('qmd_assessmenttype', 'Examination')}${field('qmd_scoretype', 'Percentage')}${field('qmd_feedbackpermitted', 'Yes')}${field('qmd_hintspermitted', 'No')}${field('qmd_solutionspermitted', 'Yes')}${t.minutes ? field('qmd_timelimit', t.minutes) : ''}${field('cc_maxattempts', 'unlimited')}</qtimetadata><section ident="root_section">\n${t.items.map((q, i) => item(q, `${t.id}_${i + 1}`, i + 1)).join('\n')}\n</section></assessment></questestinterop>\n`);

const one = (id, title) => `<item identifier="i_${id}" identifierref="${id}"><title>${x(title)}</title></item>`, box = (id, title, inside) => `<item identifier="m_${id}"><title>${x(title)}</title>\n${inside.join('\n')}\n</item>`;
const outline = o.fill({ put, web, part, link, talk, quiz, one, box, TEACHER });
const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="${o.id}" xmlns="http://www.imsglobal.org/xsd/imsccv1p1/imscp_v1p1" xmlns:lom="http://ltsc.ieee.org/xsd/imsccv1p1/LOM/resource" xmlns:lomimscc="http://ltsc.ieee.org/xsd/imsccv1p1/LOM/manifest" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsglobal.org/xsd/imsccv1p1/imscp_v1p1 http://www.imsglobal.org/profile/cc/ccv1p1/ccv1p1_imscp_v1p2_v1p0.xsd http://ltsc.ieee.org/xsd/imsccv1p1/LOM/resource http://www.imsglobal.org/profile/cc/ccv1p1/LOM/ccv1p1_lomresource_v1p0.xsd http://ltsc.ieee.org/xsd/imsccv1p1/LOM/manifest http://www.imsglobal.org/profile/cc/ccv1p1/LOM/ccv1p1_lommanifest_v1p0.xsd">
<metadata><schema>IMS Common Cartridge</schema><schemaversion>1.1.0</schemaversion><lomimscc:lom><lomimscc:general><lomimscc:title><lomimscc:string language="en-US">${x(o.name)}</lomimscc:string></lomimscc:title><lomimscc:description><lomimscc:string language="en-US">${x(o.about)} ${CREDIT}. ${SITE}</lomimscc:string></lomimscc:description></lomimscc:general><lomimscc:rights><lomimscc:copyrightAndOtherRestrictions><lomimscc:value>yes</lomimscc:value></lomimscc:copyrightAndOtherRestrictions><lomimscc:description><lomimscc:string language="en-US">Copyright (c) 2026 Jarret A. Orcutt. Free for your own class with the author’s name left on it. https://github.com/jarretaorcutt/hangar-five/blob/main/LICENSE</lomimscc:string></lomimscc:description></lomimscc:rights></lomimscc:lom></metadata>
<organizations><organization identifier="org" structure="rooted-hierarchy"><item identifier="root">
${outline.join('\n')}
</item></organization></organizations>
<resources>
${resources.join('\n')}
</resources>
</manifest>
`;

// The note at the end of the zip is a fingerprint of the words inside. Two versions of Node can pack the same words differently, so --check compares this and not the bytes.
const all = [{ name: 'imsmanifest.xml', data: Buffer.from(manifest, 'utf8') }, ...files], mark = crypto.createHash('sha256').update(all.map(f => f.name + ' ' + crypto.createHash('sha256').update(f.data).digest('hex')).join('\n')).digest('hex');
const made = zip(all, mark), place = path.join(root, o.out), had = fs.existsSync(place) ? fs.readFileSync(place) : null;
const total = `${o.total}, ${Math.round(made.length / 1024)} KB`;
if (had?.subarray(-64).toString() === mark) console.log(`${o.out} is up to date:`, total);
else if (process.argv.includes('--check')) { console.log('OUT OF DATE', o.out, '  run: node tools/course.mjs'); old++; }
else { fs.mkdirSync(path.dirname(place), { recursive: true }); fs.writeFileSync(place, made); console.log('wrote', o.out, total); }
}

// ---------- the whole course ----------
cartridge({ id: 'hangar-five-course', name: 'Hangar Five: aerospace and drone skills', about: `${LESSONS.length} lessons with quizzes, lab sheets and practice tests.`, out: 'course-file/hangar-five-course.imscc', total: `${LESSONS.length} lessons, ${QUIZZES.length} quizzes, ${EXAMS.length} practice tests, ${count} questions`, fill({ put, web, link, talk, quiz, one, box, TEACHER }) {
web('p_welcome', 'welcome.html', welcome); web('p_guide', 'teacher-guide.html', guide, [], TEACHER); web('p_tests', 'practice-tests.html', testPage);
link('l_home', 'Hangar Five website', SITE); talk('d_start', 'Which job do you want?', '<p>Look at the jobs on the welcome page. Which one would you like to have in two years, and why? What do you already know how to do that will help you?</p>');
for (const l of LESSONS) { put(`web/${l.id}.webp`, fs.readFileSync(path.join(root, `img/class/${l.id}-1.webp`))); web(`p_${l.id}`, `${l.id}.html`, about(l), [`web/${l.id}.webp`]); link(`l_${l.id}`, `3D lesson: ${l.t}`, l.url); web(`s_${l.id}`, `lab-${l.id}.html`, lab(l)); }
for (const b of BAYS) talk(`d_${b.id}`, `Talk about it: ${b.n}`, `<p>${x(TALK[b.id])}</p>`);
[...QUIZZES, ...EXAMS].forEach(quiz);
return [
  box('start', 'Start here', [one('p_welcome', 'Welcome to Hangar Five'), one('p_guide', 'Teacher guide'), one('l_home', 'Hangar Five website'), one('d_start', 'Which job do you want?')]),
  ...BAYS.map((b, i) => box(b.id, `Bay ${i + 1}: ${b.n}`, [...LESSONS.filter(l => l.bay === b).map(l => box(`x_${l.id}`, `Lesson ${l.no}: ${l.t}`, [one(`p_${l.id}`, `About the lesson: ${l.t}`), one(`l_${l.id}`, `3D lesson: ${l.t}`), one(`q_${l.id}`, `Quiz: ${l.t}`), one(`s_${l.id}`, `Lab sheet: ${l.t}`)])), one(`d_${b.id}`, `Talk about it: ${b.n}`)])),
  box('tests', 'Practice tests', [one('p_tests', 'About the practice tests'), ...EXAMS.map(t => one(t.id, t.title))])];
} });

// ---------- the 16-week drone course ----------
const LINE = '____________________', byId = Object.fromEntries(LESSONS.map(l => [l.id, l])), missing = WEEKS.filter(w => w.lesson && !byId[w.lesson]).map(w => w.lesson);
if (missing.length) { console.log('The drone course waits for these lessons:', missing.join(', ')); process.exit(process.argv.includes('--check') ? 1 : old ? 1 : 0); }
const inCourse = WEEKS.filter(w => w.lesson).map(w => byId[w.lesson]), checkOf = Object.fromEntries(CHECKS.map(c => [c.id, c])), full = POINTS.reduce((n, [, a, b]) => n + a * b, 0);
if (full !== 1000) throw new Error(`the points add up to ${full}`);
if (WEEKS.flatMap(w => w.checks || []).sort().join() !== CHECKS.map(c => c.id).sort().join()) throw new Error('a skills check is missing from the weeks, or comes twice');
for (const [what, n] of [['Lesson quizzes', inCourse.length], ['Lab sheets', inCourse.length], ['Skills check-off', CHECKS.length], ['Class discussions', WEEKS.filter(w => w.talk).length]]) if (POINTS.find(p => p[0] === what)[1] !== n) throw new Error(`${what}: the points say another number than ${n}`);
/** Two tests of 60 questions with the shares of the real test. Ten of the twelve airspace questions have a chart picture. */
const UAS = turn(forms('uas', 'Part 107 test with charts', PART107, q => q[0], Object.fromEntries(Object.entries(AREAS).map(([k, v]) => [k, k === 'a' ? v[1] - CHART.a.length : v[1]])), 2, 120),
  ([, q, o, why, src, no]) => exam({ q, o, c: 0, not: ['', ...no], why }, `<br>Source: ${/^\d/.test(src) ? '14 CFR ' : ''}${x(src)}.`)).map((t, i) => ({ ...t, items: mix([...t.items, ...CHART['ab'[i]].map(q => ({ pic: q.pic, q: x(q.q), a: q.o.map(x), c: q.c, not: q.not.map(x), why: `${x(q.why)}<br>Source: ${/^\d/.test(q.src) ? '14 CFR ' : ''}${x(q.src)}.` }))], t.id) }));
const testOf = Object.fromEntries(UAS.map(t => [t.id, t])), quizOf = Object.fromEntries(QUIZZES.map(q => [q.id, q]));
const LINKS = `${SITE}class.html#list=${inCourse.map(l => l.id).join(',')}&name=Drone+course`;
const rows = l => l.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join(''), grid = (head, l) => `<table><tr>${head.map(c => `<th>${c}</th>`).join('')}</tr>${rows(l)}</table>`;
const pointsTable = grid(['What', 'How many', 'Points each', 'Together', 'How it works'], [...POINTS.map(([n, a, b, how]) => [n, a, b, a * b, how]), ['<b>All</b>', '', '', '<b>1,000</b>', '900 is an A, 800 a B, 700 a C. Use your own school’s scale if it has one.']]);
const before = w => w.lesson ? [`Do the 3D lesson <b>${out(byId[w.lesson].url, byId[w.lesson].t)}</b>. It takes about 20 minutes the first time. Then do it again and open “Go deeper” on each step.`, 'Take the quiz: 10 questions.', 'Read the lab sheet, so you know what you will do in class.'] : w.before.map(rich);
const checkRows = c => `<table><tr><th>The teacher sees that the student</th><th>Pass</th><th>Do it again</th></tr>${c.see.map(s => `<tr><td>${x(s)}</td><td>&#9744;</td><td>&#9744;</td></tr>`).join('')}</table>`;
const weekPage = (w, i) => page(`Week ${i + 1}: ${w.t}`, `<p><b>${x(w.aim)}</b></p>
<h2>Before class, about one hour</h2>
${list(before(w), 'ol')}
<h2>In class, three hours</h2>
${list(w.room.map(x), 'ol')}
${w.checks ? `<h2>Skills check-off this week</h2>\n${list(w.checks.map(c => x(checkOf[c].n)))}\n` : ''}<h2>Due</h2>
<p>${x(w.due)}.</p>`);
const checkPage = c => page(`Skills check: ${c.n}`, `<p>Name: ${LINE} Date: ____________</p>
<p>Do all of it in one go while your teacher watches. If one line is missing, practice and do it again. There is no half pass.</p>
${checkRows(c)}
<p><b>This ends the try at once:</b> ${x(c.stop)}.</p>
<p>Teacher: ${LINE} Points: 20 for a pass</p>
<p>The numbers in this check were set by this course. They are not FAA numbers.</p>`);
const logPage = page('Flight log', `<p>Write one line for each flight, on the same day. A stranger must be able to read it. ${out(SITE + 'skills-check.html#log', 'Print the log')}</p>
${grid(LOG, Array.from({ length: 3 }, () => LOG.map(() => '&nbsp;')))}
<p>Write problems down, too. A log with no problems in it teaches nobody.</p>`);
const finalPage = page('The final job', `<p>Your team does one whole job for a real or a made-up client: a roof, a field, a tower or a building.</p>
<h2>What you hand in</h2>
${grid(['Part', 'Points', 'It is complete when'], [['Plan', 50, 'It has the scope, the chart, the weather limits, the risks, the crew and the price.'], ['Checks and safety', 50, 'The team works by the checklist, and somebody can say stop.'], ['Flight and files', 40, 'The files are sharp, named and handed over. The log is filled in.'], ['Briefing', 30, 'Five minutes, clear words, and answers to the questions of the class.']])}
<h2>Rules</h2>
${list(['Fly only with a certificated pilot in charge, and only where the plan says it is allowed.', 'Bad weather is a reason to stop, not to lose points. Fly the job on the simulator and hand in your no-go decision.', 'No person outside the crew under the drone.'])}`);
const schedule = grid(['Week', 'Topic', '3D lesson', 'Due'], WEEKS.map((w, i) => [i + 1, x(w.t), w.lesson ? out(byId[w.lesson].url, byId[w.lesson].t) : 'None', x(w.due)]));
const syllabus = page('Drone course: 16 weeks', `<p><b>Fly for pay, build and repair.</b> You do each job in 3D first. Then you do it in class with real tools.</p>
<h2>After this course you can</h2>
${list(OUTCOMES.map(x))}
<h2>How a week works</h2>
${list(['Before class: one 3D lesson, its quiz and the lab sheet to read. About one hour.', 'In class: three hours with real tools and your team.', 'After class: finish the sheet and your flight log.'], 'ol')}
<h2>The 16 weeks</h2>
${schedule}
<h2>Your grade</h2>
${pointsTable}
<h2>What it is not</h2>
<p>This course is practice. It does not give a certificate, a license or FAA credit. To fly for pay you take the FAA’s own test at a test center.</p>
<h2>How to cite it</h2>
<p>Orcutt, J. A. (2026). <i>Hangar Five</i> [Computer software]. ${SITE}</p>`);
const droneGuide = page('Teacher guide for the drone course', `<p>Students cannot see this page in most course systems. Look at your course as a student once, to be sure.</p>
<h2>Start here</h2>
${list(['Do the first lesson yourself.', 'Set the points and the due dates. The table below adds up to 1,000. The file brings none of them.', 'Make one assignment each for the lab sheets, the skills checks, the flight log and the final job. A course file of this kind can bring quizzes and pages, but no assignments.', 'Set the time and the number of tries for the two Part 107 tests.', 'Check that your school’s network allows <b>jarretaorcutt.github.io</b>. The 3D lessons and the chart pictures load from there.', 'A certificated remote pilot has to be in charge of each flight for class that falls under Part 107. Ask your school about its own flight rules and insurance before week 10.'], 'ol')}
<h2>Hours</h2>
<p>16 classes of three hours are 48 hours. The work before class adds about one hour a week. Your school decides how many credits that is.</p>
<h2>Points</h2>
${pointsTable}
<h2>Where the scores are kept</h2>
${list(['<b>Quizzes and Part 107 tests:</b> in your grade book. Your course system grades them.', `<b>3D lessons:</b> in the student’s own browser. Give your class ${out(LINKS, 'this one link for all 14 lessons')}. Each student sends you one report link. Paste them into the ${out(SITE + 'report.html', 'report page')} and save one table with the whole class.`, `<b>One 3D lesson straight into the grade book:</b> make a lesson file on the ${out(SITE + 'class.html#course', 'class page')}. Your system needs SCORM turned on.`, '<b>Skills checks and the flight log:</b> on paper, with your signature. You type the points in.'])}
<h2>What you need in the room</h2>
${grid(['Item', 'How many'], ROOM.map(r => r.map(x)))}
<h2>Shorter or longer</h2>
${list(['Part 107 only: weeks 1 to 5 and the two tests.', 'Build and repair only: weeks 6 to 11.', 'Work for clients only: weeks 12 to 16, for students who have their certificate.'])}
<h2>Your terms</h2>
<p>You may put this course into the course system of your own school or class and take out or add what you need, with the author’s name left on it. You may not sell it or publish it somewhere else.</p>`);
const droneCount = [...inCourse.map(l => quizOf[`q_${l.id}`]), ...UAS].reduce((n, q) => n + q.items.length, 0);
cartridge({ id: 'hangar-five-drone-course', name: 'Hangar Five: drone course, 16 weeks', about: `A 16-week drone course: ${inCourse.length} 3D lessons, quizzes, lab sheets, ${CHECKS.length} skills checks and two Part 107 tests with charts.`, out: 'course-file/drone-course.imscc', total: `16 weeks, ${inCourse.length} lessons, ${droneCount} questions`, fill({ put, web, link, talk, quiz, one, box, TEACHER }) {
  web('p_syllabus', 'syllabus.html', syllabus); web('p_guide', 'teacher-guide.html', droneGuide, [], TEACHER); link('l_home', 'Hangar Five website', SITE); link('l_class', 'All 14 lessons in one list', LINKS); web('p_log', 'flight-log.html', logPage); web('p_final', 'final-job.html', finalPage);
  WEEKS.forEach((w, i) => { web(`w_${i + 1}`, `week-${i + 1}.html`, weekPage(w, i)); if (w.talk) talk(`d_${i + 1}`, `Talk about it: week ${i + 1}`, `<p>${x(w.talk)}</p>`); });
  for (const l of inCourse) { put(`web/${l.id}.webp`, fs.readFileSync(path.join(root, `img/class/${l.id}-1.webp`))); web(`p_${l.id}`, `${l.id}.html`, about(l), [`web/${l.id}.webp`]); link(`l_${l.id}`, `3D lesson: ${l.t}`, l.url); web(`s_${l.id}`, `lab-${l.id}.html`, lab(l)); quiz(quizOf[`q_${l.id}`]); }
  for (const c of CHECKS) web(`c_${c.id}`, `check-${c.id}.html`, checkPage(c)); UAS.forEach(quiz);
  return [box('start', 'Start here', [one('p_syllabus', 'Drone course: 16 weeks'), one('p_guide', 'Teacher guide'), one('l_home', 'Hangar Five website'), one('l_class', 'All 14 lessons in one list'), one('p_log', 'Flight log')]),
    ...WEEKS.map((w, i) => box(`w${i + 1}`, `Week ${i + 1}: ${w.t}`, [one(`w_${i + 1}`, `Plan for week ${i + 1}`), ...(w.lesson ? [one(`p_${w.lesson}`, `About the lesson: ${byId[w.lesson].t}`), one(`l_${w.lesson}`, `3D lesson: ${byId[w.lesson].t}`), one(`q_${w.lesson}`, `Quiz: ${byId[w.lesson].t}`), one(`s_${w.lesson}`, `Lab sheet: ${byId[w.lesson].t}`)] : []), ...(w.checks || []).map(c => one(`c_${c}`, `Skills check: ${checkOf[c].n}`)), ...(w.test ? [one(w.test, testOf[w.test].title)] : []), ...(w.final ? [one('p_final', 'The final job')] : []), ...(w.talk ? [one(`d_${i + 1}`, `Talk about it: week ${i + 1}`)] : [])]))];
} });

// ---------- the two pages on the website ----------
const shell = fs.readFileSync(path.join(root, 'accessibility.html'), 'utf8').replace(/\r\n/g, '\n');
function site(file, title, words, main, body = 'doc') {
  let t = shell.replace(/<main id="main">[\s\S]*<\/main>/, () => main).replaceAll('accessibility.html"', `${file}"`).replace(/<title>.*?<\/title>/, () => `<title>${title}</title>`).replace(/(property="og:title" content=")[^"]*/, (_, a) => a + title).replace(/((?:name="description"|property="og:description") content=")[^"]*/g, (_, a) => a + words).replace('class="doc"', `class="${body}"`);
  t = t.replace(/(<p class="by">[^\n]*?)<\/p>/, (_, a) => `${a} <a href="accessibility.html">Accessibility</a>.</p>`);
  const at = path.join(root, file), had = fs.existsSync(at) ? fs.readFileSync(at, 'utf8').replace(/\r\n/g, '\n') : '';
  if (had === t) return; if (process.argv.includes('--check')) { console.log('OUT OF DATE', file, '  run: node tools/course.mjs'); old++; return; } fs.writeFileSync(at, t); console.log('wrote', file);
}
/** On a phone each row turns into a small list with the names of the columns. */
const cards = (head, l) => `<table class="stack weeks"><thead><tr>${head.map(c => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr>${r.map((c, i) => `<td data-l="${head[i]}">${c || 'None'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const local = h => h.replaceAll(SITE, './').replaceAll(' target="_blank" rel="noopener"', ''), stack = h => `<div class="scroll">${h}</div>`, END = `<p class="by">${CREDIT}. <a href="https://github.com/jarretaorcutt/hangar-five/blob/main/LICENSE">Terms of use</a>.</p>`;
site('drone-course.html', 'Free 16-week drone course for teachers | Hangar Five', `A free 16-week drone course: ${inCourse.length} 3D lessons, lab sheets, skills checks, a flight log and two Part 107 tests with charts, in one file for Canvas and Moodle.`, `<main id="main" class="wide">
<h1>A 16-week drone course</h1>
<p class="lead">Rules, building, repair, flying and paid work. One 3D lesson before class, then three hours with real tools.</p>
<p><a class="btn go" href="course-file/drone-course.imscc" download>Download the course file</a> <a class="btn" href="skills-check.html">Print the skills checks and the flight log</a></p>
<p class="small">For Canvas, Moodle, Blackboard and Brightspace. Free, no account. Do not unzip it. <a href="course-file.html#main">How to put it in</a>.</p>
<h2>What is in it</h2>
<ul>
<li><b>${inCourse.length} 3D lessons</b>, each with a quiz of 10 questions and a lab sheet.</li>
<li><b>Two Part 107 tests</b> with 60 questions each. Ten questions in each test have a chart picture. Your course system grades them.</li>
<li><b>${CHECKS.length} skills checks</b>: pass, or do it again.</li>
<li><b>A flight log</b> and a final job for a client.</li>
<li><b>A plan for each week</b>, a grade of 1,000 points and a list of what you need in the room.</li>
</ul>
<h2>The 16 weeks</h2>
${stack(local(cards(['Week', 'Topic', 'Before class', 'In class', 'Skills check'], WEEKS.map((w, i) => [i + 1, `<b>${x(w.t)}</b><br>${x(w.aim)}`, w.lesson ? out(byId[w.lesson].url, byId[w.lesson].t) : list(w.before.map(rich)), list(w.room.map(x)), (w.checks || []).map(c => `<a href="skills-check.html#${c}">${x(checkOf[c].n)}</a>`).join('<br>')]))))}
<h2>After the course a student can</h2>
${list(OUTCOMES.map(x))}
<h2>The grade</h2>
${stack(pointsTable)}
<h2>Where the scores are kept</h2>
<p>Hangar Five has no accounts and no server that collects scores. Quizzes and tests are graded and kept in your own course system. A 3D lesson keeps its score in the student’s browser. <a href="${x(LINKS.replace(SITE, ''))}">One link for all ${inCourse.length} lessons</a> gives each student one report to send you, and the <a href="report.html">report page</a> turns the reports into one table.</p>
<h2>What you need in the room</h2>
${stack(grid(['Item', 'How many'], ROOM.map(r => r.map(x))))}
<h2>What it is not</h2>
<p>It is practice. It does not give a certificate, a license or FAA credit. The test questions were written for this site, and they are not FAA questions. A certificated remote pilot has to be in charge of class flights that fall under Part 107.</p>
${END}
</main>`);
const box2 = '<span aria-hidden="true">&#9744;</span>';
site('skills-check.html', 'Drone skills checks and flight log to print | Hangar Five', `${CHECKS.length} drone skills checks and a flight log to print. A teacher watches, and the student passes or does it again.`, `<main id="main" class="wide">
<div class="noprint">
<h1>Drone skills checks</h1>
<p class="lead">A teacher watches. The student passes, or does it again.</p>
<p>Print this page for ${CHECKS.length} checks and a flight log. They belong to the <a href="drone-course.html">16-week drone course</a>, and you can use them alone. The numbers in them were set by this course. They are not FAA numbers.</p>
<ul class="sheetList">${CHECKS.map(c => `<li><a href="#${c.id}">${x(c.n)}</a></li>`).join('')}<li><a href="#log">Flight log</a></li></ul>
</div>
${CHECKS.map(c => `<article class="sheet" id="${c.id}"><div class="sheetTop"><div><p class="small">Hangar Five skills check. Week ${c.week}</p><h2>${x(c.n)}</h2></div></div><p class="who"><span>Name</span><span>Teacher</span><span>Date</span></p>
<table class="checks"><thead><tr><th>The teacher sees that the student</th><th>Try 1</th><th>Try 2</th><th>Try 3</th></tr></thead><tbody>${c.see.map(s => `<tr><td>${x(s)}</td><td>${box2}</td><td>${box2}</td><td>${box2}</td></tr>`).join('')}</tbody></table>
<p><b>This ends the try at once:</b> ${x(c.stop)}.</p><p>${box2} Pass &nbsp; &nbsp; ${box2} Do it again. Practice first: ________________________________________</p><footer>${CREDIT}. jarretaorcutt.github.io/hangar-five</footer></article>`).join('\n')}
<article class="sheet log" id="log"><div class="sheetTop"><div><p class="small">Hangar Five</p><h2>Flight log</h2></div></div><p class="who"><span>Name</span><span>Course</span><span>Page</span></p>
<table class="checks"><thead><tr>${LOG.map(t => `<th>${x(t)}</th>`).join('')}</tr></thead><tbody>${`<tr>${LOG.map(() => '<td>&nbsp;</td>').join('')}</tr>`.repeat(12)}</tbody></table><footer>${CREDIT}. jarretaorcutt.github.io/hangar-five</footer></article>
<div class="noprint">${END}</div>
</main>`);

process.exit(old ? 1 : 0);
