/* Prints js/words.js as one page: every line, every picture, every choice, and what each wrong choice teaches. Designed by Jarret A. Orcutt, instructional designer. */
(function (w) {
  'use strict';
  var L = w.GAME_LEVEL, $ = function (i) { return document.getElementById(i); };
  function h(tag, a, kids) { var e = document.createElement(tag); if (a) Object.keys(a).forEach(function (k) { e.setAttribute(k, a[k]); }); [].concat(kids === undefined ? [] : kids).forEach(function (k) { if (k !== null && k !== undefined) e.append(k); }); return e; }
  function t(s) { return String(s).replace(/\{name\}/g, 'Sam').replace(/\{guess\}/g, '(the number the player set)'); }
  function p(c, s) { return h('p', { class: c }, t(s)); }
  /** A list of choices: the word, and what comes back. */
  function choices(l) { return h('dl', {}, [].concat.apply([], l.map(function (c) { return [h('dt', { class: c[1] === true ? 'right' : '' }, t(c[0]) + (c[1] === true ? ' (right)' : '')), c[1] && c[1] !== true ? h('dd', {}, t(c[1])) : null]; }))); }
  function answers(a, right, why) { return choices(a.map(function (s, i) { return [s, i === right ? true : typeof why === 'string' ? why : why[i]]; })); }
  var KIND = { slide: 'Hands: set a value', pick: 'Hands: tap a part', place: 'Hands: move a part', order: 'Hands: put in order', turn: 'Hands: turn a tool', pull: 'Hands: pull a tool', watch: 'Watch' };

  function body(b) {
    var o = []; function add() { [].push.apply(o, arguments); }
    if (b.say) b.say.forEach(function (s) { add(h('p', { class: 'said ' + s[0] }, [h('b', {}, L.who[s[0]] + (s[2] ? s[2] === 'honest' ? ', to a player who said “Show me”' : ', to a player who said “Sure”' : '') + ': '), t(s[1])])); });
    if (b.badge) add(h('h3', {}, b.title), p('', b.ask), p('', 'The player types a name of up to 14 letters or takes one of these: ' + L.names.join(', ') + '. The name stays on the device. Then one of five skin colors, one of six hair cuts (Short, Bob, Curly, Tail, Bun, None) and one of four coverall colors. The game never asks for a gender. Button: Clip it on.'));
    if (b.walk) add(h('h3', {}, b.goal), p('', 'The player walks there or presses “Take me there”.'), p('', 'Button at the place: ' + b.verb));
    if (b.sheet) add(p('kind', b.plane), h('h3', {}, b.title), h('ol', {}, b.rows.map(function (r) { return h('li', {}, r); })), p('', 'Button: ' + b.go));
    if (b.phone) add(p('said', b.buzz), h('p', {}, 'The real lesson “' + L.lessons[b.phone] + '” opens on these steps:'), h('ul', {}, b.steps.map(function (s) { return h('li', {}, L.steps[s]); })), p('', 'Choices: Open the lesson. Or: I know this. Go to the aircraft.'));
    if (b.do) {
      add(h('h3', {}, b.title), p('', b.text)); if (b.ask) add(p('said', b.ask)); if (b.grip) add(p('', 'In the hand: ' + b.grip)); if (b.pieces) add(p('', 'Things to move: ' + Object.keys(b.pieces).map(function (k) { return b.pieces[k]; }).join(', ')));
      if (b.names) add(choices(Object.keys(b.names).map(function (k) { return [b.names[k], b.do !== 'order' && k === b.want ? true : (b.hints || {})[k]]; })));
      if (b.pieces) add(choices(Object.keys(b.hints).map(function (k) { return [b.pieces[k], b.hints[k]]; })));
      if (b.do === 'order') add(p('right', 'Right order: ' + b.want.map(function (k) { return b.names[k]; }).join(', ')));
      if (b.hint) add(p('', 'Any other try: ' + b.hint));
      if (b.label) add(p('', b.label + (b.unit ? ', in ' + b.unit : '') + (b.high !== undefined ? ', from ' + b.low + ' to ' + b.high : ''))); if (b.marks) add(choices(b.marks.map(function (m) { return ['Up to ' + m[0], m[1]]; })));
      if (b.early) add(p('wrong', 'Too early: ' + b.early)); if (b.over) add(p('wrong', 'Too far: ' + b.over)); if (b.read) add(p('said', b.read.q), answers(b.read.a, b.read.c, b.read.why));
      if (b.button) add(p('', 'Button: ' + b.button)); if (b.good) add(p('right', b.good));
    }
    if (Array.isArray(b.a)) add(p('said', L.who[b.who || 'me'] + ': ' + b.ask), answers(b.a, b.c, b.why));
    if (b.turn === true) add(p('said', L.who[b.who] + ': ' + b.ask), h('ul', {}, b.options.map(function (q) { return h('li', {}, q.t); })), p('', 'Both ways lead on. The first one gets help and respect. The second one is caught at the check, and the work is done again. Nobody gets hurt.'));
    if (b.hunt) add(h('h3', {}, b.title), p('said', b.goal), p('', 'The player looks at four places in any order. Buttons at each place: ' + b.yes + '. ' + b.no + '. ' + b.left + '.'), p('right', b.good));
    if (b.entry) { add(h('h3', {}, b.title), p('said', b.ask)); b.rows.forEach(function (q) { add(h('h3', {}, q.label), answers(q.a, q.c, q.why)); }); add(p('', b.by + ': the name on the badge'), p('right', b.good)); }
    if (b.sign) add(h('h3', {}, b.title), p('', 'Marlow takes a flashlight and goes over your work, point by point.'), h('ul', {}, b.rows.map(function (r) { return h('li', {}, r); })), p('', 'Button: ' + b.button), p('', 'Checked and signed: ' + b.signed));
    if (b.pay) add(h('h3', {}, b.title), h('ul', {}, b.rows.map(function (r) { return h('li', {}, r[0] + ': ' + r[1] + ' ' + b.unit); }).concat(h('li', {}, 'Only for a player who said it: ' + b.honest[0] + ': ' + b.honest[1]))), p('', b.small), h('h3', {}, b.learned), h('ul', {}, b.skills.map(function (s) { return h('li', {}, s[1]); })), p('said', b.respect.honest), p('said', b.respect.fake + ' (to a player who guessed)'), h('h3', {}, b.next.title), p('', b.next.t), p('me', b.next.me), p('', b.next.end));
    return o;
  }
  function kind(b) { return b.do ? KIND[b.do] : b.phone ? 'Phone: a real lesson' : b.say ? 'Words on the screen' : b.walk ? 'Walk' : b.turn ? 'The turning point' : b.a ? 'Question' : b.hunt ? 'Find the fault' : b.badge ? 'Badge' : 'Paper'; }
  function row(img, k, on, kids, alt) { return h('article', { class: 'beat' }, [h('img', { src: 'img/' + img + '.jpg', alt: alt, width: 800, height: 500 }), h('div', {}, [h('p', { class: 'kind' }, k), on ? h('span', { class: 'way' }, on === 'honest' ? 'Only after “Show me”' : 'Only after “Sure. Plenty of times.”') : null].concat(kids))]); }

  var n = 0; L.scenes.forEach(function (s, i) {
    $('toc').append(h('li', {}, h('a', { href: '#' + s.id }, s.title))); var box = h('section', { class: 'scene', id: s.id }, h('h2', {}, i + 1 + '. ' + s.title));
    s.beats.forEach(function (b) { n++; box.append(row('beat-' + b.id, kind(b), b.on, body(b), 'Picture of the screen: ' + (b.title || b.goal || kind(b)))); if (b.hunt) b.spots.forEach(function (q) { var P = q.pick; box.append(row('spot-' + q.id, 'Place to look at', null, [h('h3', {}, q.name), p('', q.see), choices([[b.yes, q.bad ? true : q.wrong], [b.no, q.bad ? q.wrong : true]]), p('right', q.why)].concat(P ? [p('said', P.ask), choices(Object.keys(P.names).map(function (k) { return [P.names[k], k === P.want ? true : null]; })), p('', 'Any other try: ' + P.hint)] : []), q.name)); }); });
    $('level').append(box);
  });
  ['One player. About 20 to 30 minutes with the lessons.', 'It works without internet. It asks no other server for anything and has no link out of the game.', 'No account, no chat, no messages, no ads, nothing to buy. It uses no camera, no microphone and no location. It sends nothing.', 'The only thing a player can type is a name of up to 14 letters. It stays on the device and shows on the badge and on the entry.', 'Progress stays on the device. One button in the menu erases it.', 'Every wrong choice gets a short sentence that teaches. It costs ' + L.late + ' minutes on the clock in the game. Nobody gets hurt and nobody is mocked.', 'Names are made up: Marlow, the aircraft numbers and the work order.', 'Facts, numbers and tools come from three Hangar Five lessons. Each lesson names its sources.'].forEach(function (s) { $('facts').append(h('li', {}, s)); });
  Object.keys(L.lessons).forEach(function (s) { $('lessons').append(h('li', {}, h('a', { href: 'lesson.html?l=' + s + '&read' }, L.lessons[s]))); });
  $('labels').textContent = 'Start day one. Go on. Start from the beginning. Settings. Phone. Menu. Now. Next. Take me there. Look at the steps again. Go on with the lesson. Put the phone away. Your lessons. For this job. Choose from a list. Show me again. Close. Start this part again. To the title. Picture: Auto, Simple, Full. Sound: On, Off. Letters: Normal, Big. How to play. Your progress. Erase my progress. Press again to erase everything. Play day one again. This device cannot show the 3D picture. A file did not load. Reload the page. Something went wrong. Press Menu and then Start this part again.';
  w.GAME_REVIEW = n;
})(window);
