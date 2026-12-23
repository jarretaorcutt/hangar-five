// Question factory: fixed bank plus charts and weather reports that are new every time.
import { Q, AREAS } from './questions.js';
import { shuffle, pickOne, rand } from './engine.js';
import { h } from './ui.js';
const int = (a, b) => Math.floor(rand(a, b + 1));
const mk0 = (a, q, right, wrong, why, src, media = null, id = null) => ({ a, q, why, src, media, id, opts: shuffle([{ t: right, ok: true }, ...shuffle([...new Set(wrong)].filter(x => x !== right)).slice(0, 2).map(t => ({ t }))]) });
const mk = mk0;
export const fixed = (i) => { const [a, q, o, why, src] = Q[i]; return mk(a, q, o[0], o.slice(1), why, src, null, 'q' + i); };

// ---------- charts ----------
const BLUE = '#1d4f91', MAG = '#a02a6c', NAMES = ['Dry Creek', 'Sage Valley', 'Mustang', 'Antelope', 'Granite Point', 'Juniper Flat', 'Silver Wash', 'Coyote Springs', 'Alkali Lake', 'Pinyon', 'Red Butte', 'Willow Bend'];
const ft = n => n.toLocaleString('en-US');
export function makeChart(kind = pickOne(['D', 'C', 'E', 'G', 'D', 'C'])) {
  const W = 640, H = 470, nm = kind === 'C' ? 19 : 27, cx = int(230, 400), cy = int(190, 280), [name, n2, town] = shuffle(NAMES);
  const elev = int(38, 52) * 100 + int(0, 9) * 10, top = Math.round((elev + 2500) / 100), cTop = Math.round((elev + 4000) / 100), floor = Math.round((elev + 1300) / 100);
  const tower = kind === 'D' || kind === 'C', col = tower ? BLUE : MAG, ct = `${int(118, 126)}.${pickOne(['1', '25', '4', '55', '7', '85', '9'])}`, ctaf = `12${int(2, 3)}.${pickOne(['0', '05', '075', '7', '725', '8', '95'])}`;
  const R = { D: 4.2, E: 4.3, C: 5, G: 0 }[kind] * nm, R2 = 10 * nm, sh = kind === 'G' ? 4.6 * nm : 6.6 * nm;
  const where = kind === 'G' ? 'near' : pickOne(kind === 'C' ? ['in', 'ring', 'ring'] : ['in', 'in', 'out']), ang = rand(0, 6.28);
  let d = { in: rand(.45, .72) * R, ring: rand(1.3, 1.62) * R, out: rand(1.18, 1.36) * R, near: rand(1.6, 3) * nm }[where], sx, sy;
  for (let i = 0, a = ang; i < 60; i++, a += .37) { sx = cx + Math.cos(a) * d; sy = cy + Math.sin(a) * d; if (sx > 40 && sx < W - 60 && sy > 40 && sy < H - 40) break; }
  const oh = int(3, 12) * 100 + int(1, 99), om = elev + int(-2, 4) * 50 + oh; let ox, oy; for (let i = 0; i < 80; i++) { ox = int(50, W - 90); oy = int(50, H - 60); if (Math.hypot(ox - cx, oy - cy) > 95 && Math.hypot(ox - sx, oy - sy) > 60) break; }
  const lat0 = 39, latM = int(12, 40), lon0 = pickOne([118, 119]), lonM = int(12, 45), minY = nm, minX = nm * .775, gx = int(120, 520), gy = int(120, 360);
  const mef = Math.ceil((Math.max(om, elev + 1700) + 100) / 100), blob = (x, y, r, f) => { let p = ''; const k = rand(0, 9); for (let i = 0; i <= 26; i++) { const a = i / 26 * 6.283, q = r * (1 + .25 * Math.sin(a * 2 + k) + .13 * Math.sin(a * 5 + k * 2)); p += (i ? 'L' : 'M') + (x + Math.cos(a) * q * 1.35).toFixed(0) + ' ' + (y + Math.sin(a) * q).toFixed(0); } return `<path d="${p}Z" fill="${f}"/>`; };
  const hx = int(480, 640), hy = int(-20, 90), hx2 = int(-10, 120), hy2 = int(380, 480);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Practice sectional chart around ${name} airport" font-family="Saira Condensed, sans-serif"><rect width="${W}" height="${H}" fill="#e9ecc4"/>`;
  s += blob(hx, hy, 190, '#efe3b5') + blob(hx, hy, 130, '#e8cf98') + blob(hx, hy, 70, '#d9b375') + blob(hx2, hy2, 150, '#efe3b5') + blob(hx2, hy2, 85, '#e8cf98');
  s += `<path d="M-10 ${int(60, 160)} C160 ${int(80, 220)} 260 ${int(260, 380)} 420 ${int(300, 400)} S620 ${int(330, 430)} 660 ${int(300, 440)}" fill="none" stroke="#6fb0d3" stroke-width="4"/><path d="M${int(20, 200)} -10 C${int(160, 260)} 150 ${int(120, 300)} 320 ${int(300, 560)} 490" fill="none" stroke="#8a6d4e" stroke-width="3"/><path d="M${int(20, 200)} 490 L660 ${int(60, 200)}" fill="none" stroke="#444" stroke-width="1.4" stroke-dasharray="1 0"/>`;
  s += blob(int(60, 160), int(60, 130), 18, '#f5d94a');
  s += `<g stroke="#333" stroke-width="1">` + `<path d="M${gx} 0V${H}M0 ${gy}H${W}"/>`; for (let i = -30; i < 30; i++) { const L = i % 10 === 0 ? 11 : i % 5 === 0 ? 8 : 4; s += `<path d="M${gx - L} ${gy + i * minY}h${L * 2}M${gx + i * minX} ${gy - L}v${L * 2}"/>`; } s += '</g>';
  s += `<g font-size="17" font-weight="700" fill="#222"><text x="${gx + 6}" y="17">${lon0}°${String(lonM).padStart(2, '0')}′W</text><text x="6" y="${gy - 6}">${lat0}°${latM}′N</text></g>`;
  const id = 'v' + int(1, 1e9); s += `<defs><radialGradient id="${id}"><stop offset=".78" stop-color="${MAG}" stop-opacity="0"/><stop offset=".985" stop-color="${MAG}" stop-opacity=".5"/><stop offset="1" stop-color="${MAG}" stop-opacity="0"/></radialGradient></defs>`;
  if (kind !== 'C') s += `<circle cx="${cx}" cy="${cy}" r="${sh}" fill="url(#${id})"/>`;
  if (kind === 'D') s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${BLUE}" stroke-width="3.5" stroke-dasharray="12 7"/><g transform="translate(${cx - R * .72} ${cy - R * .42})"><rect x="-15" y="-15" width="30" height="26" fill="#ffffffa0" stroke="${BLUE}" stroke-width="2" stroke-dasharray="5 3"/><text text-anchor="middle" y="5" font-size="20" font-weight="700" fill="${BLUE}">${top}</text></g>`;
  if (kind === 'E') s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${MAG}" stroke-width="3.5" stroke-dasharray="12 7"/>`;
  const frac = (x, y, a, b) => `<g transform="translate(${x} ${y})" font-size="21" font-weight="700" fill="${MAG}" text-anchor="middle"><rect x="-19" y="-21" width="38" height="44" fill="#ffffff90"/><text y="-3">${a}</text><path d="M-15 1h30" stroke="${MAG}" stroke-width="2.5"/><text y="20">${b}</text></g>`;
  if (kind === 'C') { s += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="${MAG}" stroke-width="4.5"/><circle cx="${cx}" cy="${cy}" r="${R2}" fill="none" stroke="${MAG}" stroke-width="4.5"/>`; const flip = sx > cx ? -1 : 1; s += frac(cx + flip * R * .62, cy - R * .5, cTop, 'SFC') + frac(cx + flip * R * 1.42, cy - R * .5, cTop, floor); }
  const rot = int(0, 17) * 10; s += `<g transform="translate(${cx} ${cy})"><circle r="14" fill="${col}"/><path d="M0 -10V10" stroke="#fff" stroke-width="4" transform="rotate(${rot})"/>${tower ? '' : ''}</g>`;
  const ty = cy > 250 ? cy - 66 : cy + 34; s += `<g font-size="17" font-weight="700" fill="${col}" text-anchor="middle" stroke="#e9ecc4" stroke-width="4" paint-order="stroke"><text x="${cx}" y="${ty}">${name.toUpperCase()}</text><text x="${cx}" y="${ty + 17}">${tower ? `CT ${ct} ★ <tspan>${ctaf} Ⓒ</tspan>` : `${ctaf} Ⓒ`}</text><text x="${cx}" y="${ty + 34}">${elev} ${tower ? 'L' : '*L'} ${int(38, 98)}</text></g>`;
  s += `<g transform="translate(${ox} ${oy})" fill="${BLUE}" stroke="none"><path d="${oh >= 1000 ? 'M0 -26L-8 0h4L0 -14 4 0h4z M-9 -20l5 5M9 -20l-5 5' : 'M0 -16L-8 0h4L0 -8 4 0h4z'}" stroke="${BLUE}" stroke-width="1"/><circle r="2.4" cy="0"/><g font-size="17" font-weight="700" stroke="#e9ecc4" stroke-width="4" paint-order="stroke"><text x="13" y="-6">${om}</text><text x="13" y="10" font-weight="500">(${oh})</text></g></g>`;
  const mx = cx > 320 ? 70 : 560, my = cy > 230 ? 90 : 400; s += `<text x="${mx}" y="${my}" font-size="52" font-weight="700" fill="${BLUE}" opacity=".75" text-anchor="middle">${Math.floor(mef / 10)}<tspan font-size="32" dy="-16">${mef % 10}</tspan></text>`;
  s += `<g transform="translate(${sx} ${sy})"><path d="M-11 -11L11 11M11 -11L-11 11" stroke="#fff" stroke-width="10"/><path d="M-11 -11L11 11M11 -11L-11 11" stroke="#d3101a" stroke-width="5.5"/><g font-size="19" font-weight="700" fill="#d3101a" stroke="#fff" stroke-width="5" paint-order="stroke"><text x="16" y="6">Job site</text></g></g></svg>`;
  const wrap = h('figure', { style: 'margin:12px 0' }); wrap.innerHTML = s; wrap.append(h('figcaption', { class: 'small' }, 'Practice chart. This place is made up. Never use it to fly.'));
  return { el: wrap, svg: s, W, H, cx, cy, R, R2, sx, sy, sh, ox, oy, kind, where, name, elev, top, cTop, floor, ct, ctaf, tower, om, oh, mef, lat0, latM, lon0, lonM, latA: latM + (gy - cy) / minY, lonA: lonM + (gx - cx) / minX };
}
const CLS = { D: 'Class D', C: 'Class C', E: 'Class E that starts at the ground', G: 'Class G' };
export function chartQ() {
  const c = makeChart(), t = [];
  const need = c.where === 'in';
  t.push(() => {
    if (need) return mk('a', `You will fly at 200 feet above the job site. What airspace is it in, and do you need approval?`, `${CLS[c.kind]}. Yes, get approval first.`, ['Class G. No approval needed.', c.kind === 'D' ? 'Class C. Yes, get approval first.' : 'Class D. Yes, get approval first.', `${CLS[c.kind]}. No approval below 400 feet.`], c.kind === 'D' ? 'The dashed blue circle is Class D. It starts at the ground.' : c.kind === 'C' ? 'The inner solid magenta ring is marked SFC, so Class C starts at the ground there.' : 'The dashed magenta circle is Class E down to the ground at an airport. It needs approval, too.', '107.41', c.el);
    if (c.kind === 'C') return mk('a', `The ground at the job site is about ${ft(c.elev)} feet above sea level. You will fly 300 feet above it. Do you need approval?`, `No. The outer ring starts at ${ft(c.floor * 100)} feet above sea level, and you stay below it.`, ['Yes. All of Class C starts at the ground.', `No. Class C never applies to drones.`, 'Yes. The outer ring starts at 400 feet above the ground.'], `Read the bottom number, ${c.floor}. That is ${ft(c.floor * 100)} feet above sea level. You would be at about ${ft(c.elev + 300)}, which is under the shelf.`, '107.41', c.el);
    return mk('a', 'You will fly at 200 feet above the job site. Do you need approval from air traffic control?', 'No. It is Class G at that height.', [`Yes. It is ${c.kind === 'D' ? 'Class D' : 'Class E that starts at the ground'}.`, 'Yes. The magenta shading means approval is needed at any height.'], 'The soft magenta band means Class E starts at 700 feet above the ground. Below that, outside the dashed line, is Class G. Still watch for low aircraft.', '107.41', c.el);
  });
  t.push(() => mk('a', c.tower ? `The tower at ${c.name} is closed for the night. Which frequency do pilots use to talk to each other?` : `Which frequency do pilots use to talk to each other at ${c.name}?`, c.ctaf, [c.tower ? c.ct : '121.5', '122.2', `11${int(1, 9)}.${int(1, 9)}`], 'The circled C marks the common traffic advisory frequency, or CTAF.', 'AIM', c.el));
  t.push(() => mk('a', `What is the top of the tall obstacle, above sea level?`, `${ft(c.om)} feet`, [`${ft(c.oh)} feet`, `${ft(c.om + c.oh)} feet`, `${ft(c.mef * 100)} feet`], `The number on top, ${c.om}, is above sea level. The one in parentheses, ${c.oh}, is above the ground.`, 'Chart guide', c.el));
  t.push(() => mk('a', `You inspect the tall obstacle from 200 feet away. What is the highest you may fly above the ground?`, `${ft(c.oh + 400)} feet`, ['400 feet', `${ft(c.oh)} feet`, `${ft(c.om + 400)} feet`], `The structure is ${c.oh} feet tall. Within 400 feet of it you may go 400 feet above its top: ${c.oh} + 400 = ${ft(c.oh + 400)}. Then check the airspace.`, '107.51', c.el));
  t.push(() => mk('a', `What does the large blue number ${Math.floor(c.mef / 10)} with a small ${c.mef % 10} mean?`, `The highest things in this block of the chart are below about ${ft(c.mef * 100)} feet above sea level`, [`The airport is ${ft(c.mef * 100)} feet long`, `Class D ends at ${ft(c.mef * 100)} feet`, `Drones may fly up to ${c.mef * 10} feet`], 'This is the maximum elevation figure. It helps pilots of crewed aircraft clear the land and towers.', 'Chart guide', c.el));
  if (c.kind === 'D') t.push(() => mk('a', `What is the top of the Class D airspace at ${c.name}?`, `${ft(c.top * 100)} feet above sea level`, [`${ft(c.top * 100)} feet above the ground`, `${ft(c.top * 10)} feet above sea level`, `${ft(c.mef * 100)} feet above sea level`], `The number in the dashed box is ${c.top}. Add two zeros: ${ft(c.top * 100)} feet above sea level.`, 'Chart guide', c.el));
  if (Math.abs(c.latA - c.latM) > 2.5) t.push(() => { const f = m => `39°${String(Math.round(m)).padStart(2, '0')}′ north`; return mk('a', `About what latitude is ${c.name} airport?`, f(c.latA), [f(c.latM - (c.latA - c.latM)), f(c.latA + (c.latA > 30 ? -14 : 14)), f(c.latA + (c.latA > 30 ? -9 : 9))], 'Latitude grows as you go north, which is up. Each small tick on the vertical line is one minute.', 'Chart guide', c.el); });
  const q = Math.random() < .42 ? t[0]() : pickOne(t)(); q.chart = c; q.metar = `${c.name}, field elevation ${c.elev}, ${CLS[c.kind]}${c.kind === 'D' ? `, top ${c.top}` : c.kind === 'C' ? `, ${c.cTop} over SFC and ${c.cTop} over ${c.floor}` : ''}; tower ${c.om} (${c.oh}); CTAF ${c.ctaf}`; return q;
}

// ---------- weather ----------
export function metarQ() {
  const st = pickOne([['KRNO', 'Reno'], ['KCXP', 'Carson City'], ['KNFL', 'Fallon'], ['KMEV', 'Minden']]), day = int(1, 28), z = int(16, 23), dir = int(1, 36) * 10, sp = int(4, 19), gu = Math.random() < .5 ? sp + int(8, 15) : 0;
  const type = pickOne(['max', 'max', 'vis', 'wind', 'sky', 'time', 'dew']), vis = type === 'vis' ? pickOne(['1', '2', '1 1/2', '3', '4', '6']) : pickOne(['5', '7', '10', '10']), low = type === 'max' ? int(6, 11) : int(20, 80), few = Math.max(3, low - int(2, 4)), cover = pickOne(['BKN', 'OVC']);
  const tt = int(-6, 24), dew = type === 'dew' ? tt - 1 : tt - int(6, 14), T2 = n => (n < 0 ? 'M' : '') + String(Math.abs(n)).padStart(2, '0'), P3 = n => String(n).padStart(3, '0');
  const wx = parseFloat(vis) < 3 ? pickOne([' BR', ' HZ', ' FU', ' -SN']) : '', txt = `METAR ${st[0]} ${String(day).padStart(2, '0')}${z}55Z ${P3(dir)}${String(sp).padStart(2, '0')}${gu ? 'G' + gu : ''}KT ${vis}SM${wx} ${type === 'max' ? '' : ''}${cover}${P3(low)} ${T2(tt)}/${T2(dew)} A${int(2970, 3045)}`;
  const el = h('div', {}, h('div', { class: 'metar' }, txt), h('p', { class: 'small', style: 'margin:4px 0' }, `Practice report for ${st[1]}. This is not real weather.`));
  const src = '107.51', base = low * 100, wxd = { base, vis: vis === '1 1/2' ? 1.5 : +vis, dir, sp };
  const mk = (...a) => Object.assign(mk0(...a), { wx: wxd, metar: txt });
  if (type === 'max') { const m = Math.min(400, base - 500); return mk('w', 'You are in open country with no structures. What is the highest you may fly above the ground?', m > 0 ? `${m} feet` : 'Do not fly', ['400 feet', `${base} feet`, `${Math.max(100, base - 300)} feet`, `${m + 200} feet`], `${cover === 'BKN' ? 'Broken' : 'Overcast'} clouds are at ${base} feet. Stay 500 feet below: ${base} − 500 = ${base - 500}. Your limit is the lower of that and 400.`, src, el); }
  if (type === 'vis') { const v = vis === '1 1/2' ? 1.5 : +vis, ok = v >= 3; return mk('w', 'Based on visibility alone, may you fly under Part 107?', ok ? `Yes. ${vis} miles meets the 3-mile minimum.` : `No. ${vis} ${v === 1 ? 'mile is' : 'miles is'} below the 3-mile minimum.`, [ok ? `No. You need at least 10 miles.` : `Yes. You need only 1 mile.`, ok ? 'No. You need at least 7 miles.' : 'Yes, if you have a visual observer.'], 'SM means statute miles. You need at least 3 from your control station.', src, el); }
  if (type === 'wind') return mk('w', 'What is the wind doing?', `From ${P3(dir)} degrees at ${sp} knots${gu ? `, gusting to ${gu}` : ''}`, [`Toward ${P3(dir)} degrees at ${sp} knots${gu ? `, gusting to ${gu}` : ''}`, `From ${P3(sp * 10)} degrees at ${Math.round(dir / 10)} knots`, `From ${P3(dir)} degrees at ${sp * 2} knots, steady`], 'Three digits for where it comes from, then speed in knots. G means gusts.', 'AC 00-6', el);
  if (type === 'sky') return mk('w', 'Where are the clouds?', `${cover === 'BKN' ? 'Broken' : 'Overcast'} at ${ft(base)} feet above the ground`, [`${cover === 'BKN' ? 'Broken' : 'Overcast'} at ${ft(low * 10)} feet above the ground`, `Clear below ${ft(base * 10)} feet`, `Few clouds at ${ft(base)} feet above sea level`], 'BKN is broken and OVC is overcast. Add two zeros to the number for feet above the ground at the station.', 'AC 00-6', el);
  if (type === 'time') return mk('w', 'It is winter in Nevada. What local time was this report made?', `${(z - 8) > 12 ? z - 20 : z - 8}:55 ${(z - 8) >= 12 ? 'p.m.' : 'a.m.'}`, [`${z > 12 ? z - 12 : z}:55 p.m.`, `${(z - 5) > 12 ? z - 17 : z - 5}:55 ${(z - 5) >= 12 ? 'p.m.' : 'a.m.'}`], 'Z is Zulu time. Pacific Standard Time is 8 hours behind it. In summer it is 7.', 'AC 00-6', el);
  return mk('w', 'What should you watch for in the next hour?', 'Fog or low clouds, since temperature and dew point nearly match', ['Thunderstorms, since the pressure is shown', 'Nothing, since the air is dry'], `The temperature is ${tt} and the dew point is ${dew}, in Celsius. When they meet, fog can form.`, 'AC 00-6', el);
}

export function practiceQ(area, missed = {}) {
  if (area === 'chart') return chartQ(); if (area === 'wx') return metarQ();
  if (area === 'weak') { const k = Object.keys(missed).filter(x => missed[x] > 0 && Q[+x.slice(1)]); return k.length ? fixed(+pickOne(k).slice(1)) : null; }
  const a = area === 'all' ? pickOne(['r', 'a', 'w', 'l', 'o', 'o']) : area; if (a === 'a' && Math.random() < .5) return chartQ(); if (a === 'w' && Math.random() < .4) return metarQ();
  return fixed(pickOne(Q.map((q, i) => i).filter(i => Q[i][0] === a)));
}
export function mockTest() {
  const out = []; for (const [a, [, n]] of Object.entries(AREAS)) { const ids = shuffle(Q.map((q, i) => i).filter(i => Q[i][0] === a)), gen = a === 'a' ? 6 : a === 'w' ? 3 : 0; for (let i = 0; i < gen; i++) out.push(a === 'a' ? chartQ() : metarQ()); ids.slice(0, n - gen).forEach(i => out.push(fixed(i))); } return shuffle(out);
}
