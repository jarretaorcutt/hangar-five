/* Writes course-file/hangar-five-course.imscc: the whole course in one file, for Canvas, Moodle, Blackboard, Brightspace and other course systems.
   The format is IMS Common Cartridge 1.1. All of them read that version, and it is a plain zip with web pages, links and quizzes in it.
   Run it after you change a lesson, a lab sheet or a question:   node tools/course.mjs
   With --check it changes nothing and fails when the file is out of date.

   For each lesson: a page about it, a link to the lesson on the site, a lab sheet and a quiz of 10 questions. The lesson itself stays on the site, so a correction there reaches every class.
   Two things the systems do that shape this file. Moodle takes frames, scripts and styles out of a page, so a page here needs none of them.
   Moodle also shows the feedback of every condition with continue="Yes" for all answers, so only the general one has it.
   Designed by Jarret A. Orcutt, instructional designer. */
import fs from 'node:fs'; import vm from 'node:vm'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
import { BAYS } from '../js/catalog.js'; import { Q as PART107, AREAS } from '../js/questions.js'; import * as General from '../exam/general.js'; import * as Shop from '../exam/shop-ready.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SITE = 'https://jarretaorcutt.github.io/hangar-five/', OUT = 'course-file/hangar-five-course.imscc';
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
  aircraft: 'Somebody asks you to sign for work that you did not see. What do you answer?' };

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
const weeks = Array.from({ length: 15 }, (_, i) => LESSONS.slice(i * 2, i * 2 + 2)), after = { 3: 'Part 107 practice test A', 4: 'Part 107 practice test B', 13: 'Shop ready practice test A', 14: 'Shop ready practice test B, Mechanic General practice test A', 15: 'Mechanic General practice tests B and C' };
const guide = page('Teacher guide', `<p>Students cannot see this page in most course systems. Look at your course as a student once, to be sure.</p>
<h2>Start in ten minutes</h2>
${list(['Open one lesson and do it yourself. Most take about 20 minutes.', 'Delete the bays that you do not need. Each bay stands alone.', 'Set the points and the due dates. The file brings none.', 'Look at the quiz settings: how many tries, and when students see the reasons.', 'Publish the modules, if your system hides them at first.', 'Check that your school’s network allows <b>jarretaorcutt.github.io</b>. The 3D lessons load from there.'], 'ol')}
<h2>What gets a grade</h2>
<p>The quizzes and the practice tests go to your grade book. The 3D lesson opens in its own tab, and its score does not come back by itself. There are two ways to get it:</p>
${list([`Make a lesson file on the ${out(SITE + 'class.html#course', 'class page')}. It uses SCORM 1.2 and sends the score of one lesson to your grade book. Your system needs SCORM turned on.`, `Give your class one link from the ${out(SITE + 'class.html', 'class page')}. Students send you a report of what they got right the first time.`])}
<h2>A plan for 15 weeks</h2>
<p>Two lessons a week, about three hours with the lab work. For a full year, take one lesson a week.</p>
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

// ---------- the parts of the file ----------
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
  return `<item ident="${id}" title="Question ${n}"><itemmetadata><qtimetadata>${field('cc_profile', 'cc.multiple_choice.v0p1')}</qtimetadata></itemmetadata><presentation>${mat(`<p>${q.q}</p>`)}<response_lid ident="${id}_r" rcardinality="Single"><render_choice>${q.a.map((a, i) => `<response_label ident="${L[i]}">${mat(a)}</response_label>`).join('')}</render_choice></response_lid></presentation>`
    + `<resprocessing><outcomes><decvar maxvalue="100" minvalue="0" varname="SCORE" vartype="Decimal"/></outcomes><respcondition continue="Yes"><conditionvar><other/></conditionvar><displayfeedback feedbacktype="Response" linkrefid="general_fb"/></respcondition>`
    + q.a.map((_, i) => `<respcondition continue="No"><conditionvar><varequal respident="${id}_r">${L[i]}</varequal></conditionvar>${i === q.c ? '<setvar action="Set" varname="SCORE">100</setvar>' : ''}<displayfeedback feedbacktype="Response" linkrefid="${L[i]}_fb"/></respcondition>`).join('')
    + `</resprocessing>${says('general_fb', `<p>${q.why}</p>`)}${q.a.map((_, i) => says(`${L[i]}_fb`, `<p>${i === q.c ? right : q.not[i]}</p>`)).join('')}</item>`;
}
const quiz = t => part(t.id, 'imsqti_xmlv1p2/imscc_xmlv1p1/assessment', `<questestinterop xmlns="http://www.imsglobal.org/xsd/ims_qtiasiv1p2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsglobal.org/xsd/ims_qtiasiv1p2 http://www.imsglobal.org/profile/cc/ccv1p1/ccv1p1_qtiasiv1p2p1_v1p0.xsd"><assessment ident="${t.id}_t" title="${x(t.title)}"><qtimetadata>${field('cc_profile', 'cc.exam.v0p1')}${field('qmd_assessmenttype', 'Examination')}${field('qmd_scoretype', 'Percentage')}${field('qmd_feedbackpermitted', 'Yes')}${field('qmd_hintspermitted', 'No')}${field('qmd_solutionspermitted', 'Yes')}${t.minutes ? field('qmd_timelimit', t.minutes) : ''}${field('cc_maxattempts', 'unlimited')}</qtimetadata><section ident="root_section">\n${t.items.map((q, i) => item(q, `${t.id}_${i + 1}`, i + 1)).join('\n')}\n</section></assessment></questestinterop>\n`);

web('p_welcome', 'welcome.html', welcome); web('p_guide', 'teacher-guide.html', guide, [], TEACHER); web('p_tests', 'practice-tests.html', testPage);
link('l_home', 'Hangar Five website', SITE); talk('d_start', 'Which job do you want?', '<p>Look at the jobs on the welcome page. Which one would you like to have in two years, and why? What do you already know how to do that will help you?</p>');
for (const l of LESSONS) { put(`web/${l.id}.webp`, fs.readFileSync(path.join(root, `img/class/${l.id}-1.webp`))); web(`p_${l.id}`, `${l.id}.html`, about(l), [`web/${l.id}.webp`]); link(`l_${l.id}`, `3D lesson: ${l.t}`, l.url); web(`s_${l.id}`, `lab-${l.id}.html`, lab(l)); }
for (const b of BAYS) talk(`d_${b.id}`, `Talk about it: ${b.n}`, `<p>${x(TALK[b.id])}</p>`);
[...QUIZZES, ...EXAMS].forEach(quiz);

const one = (id, title) => `<item identifier="i_${id}" identifierref="${id}"><title>${x(title)}</title></item>`, box = (id, title, inside) => `<item identifier="m_${id}"><title>${x(title)}</title>\n${inside.join('\n')}\n</item>`;
const outline = [
  box('start', 'Start here', [one('p_welcome', 'Welcome to Hangar Five'), one('p_guide', 'Teacher guide'), one('l_home', 'Hangar Five website'), one('d_start', 'Which job do you want?')]),
  ...BAYS.map((b, i) => box(b.id, `Bay ${i + 1}: ${b.n}`, [...LESSONS.filter(l => l.bay === b).map(l => box(`x_${l.id}`, `Lesson ${l.no}: ${l.t}`, [one(`p_${l.id}`, `About the lesson: ${l.t}`), one(`l_${l.id}`, `3D lesson: ${l.t}`), one(`q_${l.id}`, `Quiz: ${l.t}`), one(`s_${l.id}`, `Lab sheet: ${l.t}`)])), one(`d_${b.id}`, `Talk about it: ${b.n}`)])),
  box('tests', 'Practice tests', [one('p_tests', 'About the practice tests'), ...EXAMS.map(t => one(t.id, t.title))])];
const NAME = 'Hangar Five: aerospace and drone skills', manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest identifier="hangar-five-course" xmlns="http://www.imsglobal.org/xsd/imsccv1p1/imscp_v1p1" xmlns:lom="http://ltsc.ieee.org/xsd/imsccv1p1/LOM/resource" xmlns:lomimscc="http://ltsc.ieee.org/xsd/imsccv1p1/LOM/manifest" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.imsglobal.org/xsd/imsccv1p1/imscp_v1p1 http://www.imsglobal.org/profile/cc/ccv1p1/ccv1p1_imscp_v1p2_v1p0.xsd http://ltsc.ieee.org/xsd/imsccv1p1/LOM/resource http://www.imsglobal.org/profile/cc/ccv1p1/LOM/ccv1p1_lomresource_v1p0.xsd http://ltsc.ieee.org/xsd/imsccv1p1/LOM/manifest http://www.imsglobal.org/profile/cc/ccv1p1/LOM/ccv1p1_lommanifest_v1p0.xsd">
<metadata><schema>IMS Common Cartridge</schema><schemaversion>1.1.0</schemaversion><lomimscc:lom><lomimscc:general><lomimscc:title><lomimscc:string language="en-US">${NAME}</lomimscc:string></lomimscc:title><lomimscc:description><lomimscc:string language="en-US">${LESSONS.length} lessons with quizzes, lab sheets and practice tests. ${CREDIT}. ${SITE}</lomimscc:string></lomimscc:description></lomimscc:general><lomimscc:rights><lomimscc:copyrightAndOtherRestrictions><lomimscc:value>yes</lomimscc:value></lomimscc:copyrightAndOtherRestrictions><lomimscc:description><lomimscc:string language="en-US">Copyright (c) 2026 Jarret A. Orcutt. Free for your own class with the author’s name left on it. https://github.com/jarretaorcutt/hangar-five/blob/main/LICENSE</lomimscc:string></lomimscc:description></lomimscc:rights></lomimscc:lom></metadata>
<organizations><organization identifier="org" structure="rooted-hierarchy"><item identifier="root">
${outline.join('\n')}
</item></organization></organizations>
<resources>
${resources.join('\n')}
</resources>
</manifest>
`;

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
// The note at the end of the zip is a fingerprint of the words inside. Two versions of Node can pack the same words differently, so --check compares this and not the bytes.
const all = [{ name: 'imsmanifest.xml', data: Buffer.from(manifest, 'utf8') }, ...files], mark = crypto.createHash('sha256').update(all.map(f => f.name + ' ' + crypto.createHash('sha256').update(f.data).digest('hex')).join('\n')).digest('hex');
const made = zip(all, mark), place = path.join(root, OUT), had = fs.existsSync(place) ? fs.readFileSync(place) : null;
const total = `${LESSONS.length} lessons, ${QUIZZES.length} quizzes, ${EXAMS.length} practice tests, ${count} questions, ${Math.round(made.length / 1024)} KB`;
if (had?.subarray(-64).toString() === mark) console.log('The course file is up to date:', total);
else if (process.argv.includes('--check')) { console.log('OUT OF DATE', OUT, '  run: node tools/course.mjs'); process.exit(1); }
else { fs.mkdirSync(path.dirname(place), { recursive: true }); fs.writeFileSync(place, made); console.log('wrote', OUT, total); }
