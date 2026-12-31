/* Writes manufacturing.html: the five manufacturing pathways, their courses, and the lessons that are ready.
   A course shows up once at least one of its lessons is there. Run it after tools/lesson.mjs:   node tools/manufacturing.mjs
   Designed by Jarret A. Orcutt, instructional designer. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { BAYS } from '../js/catalog.js';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), SITE = 'https://jarretaorcutt.github.io/hangar-five/', L = Object.fromEntries(BAYS.flatMap(b => b.lessons.map(l => [l.id, l])));
// course: [name, what you learn, lessons]
const C = {
  electric: ['Electrical circuits and testing', 'Volts, amps and ohms, reading a schematic, and finding a fault with a meter.', ['electricity', 'schematics']],
  motors: ['Motor controls', 'Starters, overloads, start and stop circuits, and reversing a motor.', ['motor-control']],
  plc: ['PLCs and ladder logic', 'Inputs, outputs, timers and counters, and finding out why a rung is not true.', ['plc']],
  fluid: ['Hydraulics and pneumatics', 'Pressure, force, valves, cylinders and the symbols on a fluid power drawing.', ['hydraulics', 'pneumatics']],
  drives: ['Mechanical drives', 'Belts, chains, gears, bearings, and lining up two shafts.', ['drives']],
  maint: ['Maintenance', 'Planned checks, early warning signs, and a repair that stays fixed.', ['maintenance']],
  prints: ['Print reading and tolerances', 'Views, lines, dimensions, title blocks and geometric tolerances.', ['blueprint', 'tolerances']],
  measure: ['Precision measuring', 'Calipers, micrometers, indicators, and knowing if a tool tells the truth.', ['measuring']],
  quality: ['Quality control', 'Control charts, capability, first article checks, and what to do with a bad part.', ['spc', 'first-article', 'nonconformance']],
  safety: ['General industry safety', 'Hazards, guards, lockout, protective gear and chemical labels.', ['guards', 'lockout', 'suit-up', 'whats-in-the-bottle', 'live-parts', 'get-out']],
  lift: ['Moving material', 'Forklifts, hoists, slings, and lifting without getting hurt.', ['forklift', 'move-it', 'body-work']],
  auto1: ['Automated lines and sensors', 'How a line knows where a part is, and what stops it from hurting someone.', ['sensors']],
  auto2: ['Running and improving a line', 'Closed loops, stoppages, and counting what a line really makes.', ['line']],
  smart: ['Factory data and tracking', 'Barcodes, tags, and the system that knows where every part is.', ['tracking']],
  bench: ['Benchwork and layout', 'Hand tools, layout, drilling, tapping and tool control.', ['bench-layout', 'tool-control']],
  lathe: ['Manual lathe', 'Hold it, face it, turn it, bore it and cut a thread.', ['lathe']],
  mill: ['Manual mill', 'Square the head and the vise, then cut slots and pockets to size.', ['mill']],
  metals: ['Metals and heat treatment', 'Pick an alloy, test its hardness, and harden and temper steel.', ['metals']],
  cturn: ['CNC lathe', 'X and Z, tool offsets, and roughing and threading cycles.', ['cnc-lathe']],
  cmill: ['CNC mill', 'Work offsets, tool lengths, drill cycles, and proving out a program.', ['cnc-mill']],
  cam: ['CAM and toolpaths', 'From a computer model to a toolpath to code the machine can run.', ['cam']],
  net: ['Industrial networks', 'How machines talk, and how to find the one that went quiet.', ['networks']],
  rob1: ['Robot operation', 'Frames, the teach pendant, grippers and safety zones.', ['robot-arm']],
  rob2: ['Robot programming', 'Moves, signals between robot and PLC, and recovering from a fault.', ['robot-program']],
  cell: ['Robot cells on a computer', 'Lay out a cell, check reach, and find a crash before it is real.', ['robot-cell']],
  cobot: ['Robots that work beside people', 'Force limits, distance, speed and a risk assessment.', ['cobot']],
  vis1: ['Machine vision', 'Light, lens, camera and the test that passes or fails a part.', ['vision']],
  vis2: ['3D scanning', 'Laser scans, calibration and a measured cloud of points.', ['scan-3d']],
  vis3: ['Vision-guided robots', 'A camera that steers a robot while it moves.', ['vision-guided']],
  sim: ['Simulation and digital twins', 'Find the slowest station and try the fix on a model first.', ['digital-twin']],
  dfm: ['Design for manufacturing', 'Tolerance stacks, fixtures, and a part that is cheaper to make right.', ['design-to-make']]
};
const P = [
  ['controls', 'Industrial controls and mechatronics', 'You keep motors, valves and drives running, and you find out why they stopped.', 'Maintenance technician, controls technician, industrial mechanic', ['safety', 'electric', 'motors', 'plc', 'fluid', 'drives', 'maint'], [['SACA', 'https://www.saca.org/'], ['MSSC Certified Production Technician', 'https://www.msscusa.org/']]],
  ['inspection', 'Precision inspection and quality', 'You read the print, measure the part and decide.', 'Quality inspector, quality control technician, calibration technician', ['safety', 'prints', 'measure', 'quality', 'lift'], [['ASQ quality inspector', 'https://asq.org/cert'], ['NIMS', 'https://www.nims-skills.org/']]],
  ['machining', 'CNC and precision machining', 'You turn a print and a piece of metal into a part that measures right.', 'Machinist, CNC operator, CNC programmer', ['safety', 'prints', 'measure', 'bench', 'metals', 'lathe', 'mill', 'cturn', 'cmill', 'cam'], [['NIMS', 'https://www.nims-skills.org/']]],
  ['smart-factory', 'Plant operations and the smart factory', 'You run the line, read its numbers and stop trouble early.', 'Production technician, process technician, reliability technician', ['safety', 'lift', 'maint', 'auto1', 'auto2', 'net', 'smart'], [['MSSC Certified Production Technician', 'https://www.msscusa.org/'], ['SACA', 'https://www.saca.org/']]],
  ['robotics', 'Robots and machine vision', 'You teach robots and cameras to do steady, safe work.', 'Robotics technician, machine vision technician, automation integrator', ['electric', 'plc', 'rob1', 'rob2', 'cell', 'cobot', 'vis1', 'vis2', 'vis3', 'sim', 'dfm'], [['NIST smart manufacturing', 'https://www.nist.gov/smart-manufacturing']]]];
const ready = k => C[k][2].filter(s => L[s]), used = new Set(P.flatMap(p => p[4])), lost = Object.keys(C).filter(k => !used.has(k)); if (lost.length) throw new Error('no pathway for ' + lost);
const acc = fs.readFileSync(path.join(root, 'accessibility.html'), 'utf8').replace(/\r\n/g, '\n'), title = 'Advanced manufacturing: free 3D training in five pathways', desc = 'Free 3D lessons for factory jobs: motor controls, fluid power, machining, CNC, inspection and safety, in five pathways.';
const all = new Set(P.flatMap(p => p[4].flatMap(ready)));
const main = `<main id="main">
<h1>Advanced manufacturing</h1>
<p class="lead">Five ways into factory work. Each one lists its courses in order, and every lesson is hands-on, in 3D and free. ${all.size} lessons are ready.</p>
<nav class="bays" aria-label="Pathways">${P.map(p => `<a href="#${p[0]}">${p[1]}</a>`).join('')}</nav>
${P.map(([id, n, what, jobs, cs, ex]) => { const r = cs.filter(k => ready(k).length); return r.length ? `<section id="${id}">
<h2>${n}</h2>
<p>${what} <b>Jobs:</b> ${jobs.toLowerCase()}.</p>
<ol>${r.map(k => `<li><b>${C[k][0]}.</b> ${C[k][1]} ${ready(k).map(s => `<a href="lessons/${s}.html">${L[s].t}</a>`).join(', ')}.</li>`).join('\n')}</ol>
<p class="small">Look at next: ${ex.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`).join(', ')}. These groups run their own programs and tests. This site gives practice, not their credentials.</p>
</section>` : ''; }).join('\n')}
<p><a class="btn go" href="lessons.html">See all lessons</a></p>
<p class="by">Designed by Jarret A. Orcutt, instructional designer. <a href="https://github.com/jarretaorcutt/hangar-five/blob/main/LICENSE">Terms of use</a>. <a href="accessibility.html">Accessibility</a>.</p>
</main>`;
const was = [/<title>([^<]+)/.exec(acc)[1], /name="description" content="([^"]+)/.exec(acc)[1]], out = acc.replaceAll(was[0], title).replaceAll(was[1], desc).replaceAll('accessibility.html">', 'manufacturing.html">').replace('data-holo="drone-build"', 'data-holo="robot-arm"').replace('</head>', '<style>.bays{display:flex;flex-wrap:wrap;gap:8px 18px;margin:0 0 8px}main ol li{margin:0 0 12px}section{scroll-margin-top:80px}</style>\n</head>').replace(/<main[\s\S]*<\/main>/, () => main);
const f = path.join(root, 'manufacturing.html'); if (process.argv.includes('--check')) { if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n') !== out) { console.log('manufacturing.html is out of date'); process.exit(1); } } else { fs.writeFileSync(f, out); console.log('wrote manufacturing.html:', all.size, 'lessons,', Object.keys(C).filter(k => ready(k).length).length, 'of', Object.keys(C).length, 'courses'); }
