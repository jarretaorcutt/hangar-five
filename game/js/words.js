/* Level one, Day One. Every word, every choice and the order of it all. js/play.js plays this list, and for-reviewers.html prints it.
   Facts, numbers and tools come from three lessons: tool-control, torque and safety-wire. The story around them is made up.

   A scene has beats. A beat is one of these:
     say    [[who, words], ...]     me is the player's own thought. lead is Marlow, the lead mechanic. note is the game itself
     badge  pick a name and a look
     walk   go to a place in the hangar. goal is the line at the top of the screen
     sheet  the work order
     phone  the phone buzzes: a real lesson on the steps this job needs
     do     work with your own hands. Each one has the same fields as a step in a lesson
     ask    a question with one right answer. why says what is wrong with the others
     turn   the turning point. Both ways lead on
     hunt   look over the aircraft
     entry  write the paper
     sign   the lead checks and signs
     pay    the end of the day
   on  is for a beat that only one way leads to: honest or fake.   min  how long it takes: 1 is two minutes on the clock of the game.   at  where the player stands.   lead  where Marlow stands.
   {name} is the name on the badge.
   Designed by Jarret A. Orcutt, instructional designer. */
(function (w) {
  'use strict';
  var LATE = 10;   // minutes that a wrong guess costs
  w.GAME_LEVEL = {
    id: 'day-one', title: 'Day One', start: 7 * 60, late: LATE,
    credit: 'Designed by Jarret A. Orcutt, instructional designer',
    practice: 'This is practice. It is not a certificate and not a license.',
    lessons: { 'tool-control': 'Tool control', torque: 'Torque', 'safety-wire': 'Safety wire' },
    steps: {
      'every-tool-has-one-home': 'Every tool has one home', 'count-in': 'Count in', 'no-tool-no-tag': 'No tool, no tag', 'carry-only-what-the-job-needs': 'Carry only what the job needs', 'close-the-open-line': 'Close the open line',
      'what-stops-now': 'What stops now', 'four-moves-in-order': 'Four moves in order', 'look-where-you-cannot-see': 'Look where you cannot see',
      'a-bolt-is-a-spring': 'A bolt is a spring', 'measure-the-drag': 'Measure the drag', 'set-the-wrench': 'Set the wrench', 'where-the-hand-goes': 'Where the hand goes', 'what-the-paint-tells-you': 'What the paint tells you',
      'which-way-does-it-pull': 'Which way does it pull?', 'pick-the-wire': 'Pick the wire', 'where-the-wire-comes-out': 'Where the wire comes out', 'before-you-cut': 'Before you cut', 'how-many-twists': 'How many twists?', 'the-pigtail': 'The pigtail'
    },
    names: ['Alex', 'Sam', 'Riley', 'Jordan', 'Casey', 'Morgan'],
    who: { me: 'You, thinking', lead: 'Marlow, lead mechanic', note: 'Good to know' },
    scenes: [
      { id: 'door', title: 'The door', beats: [
        { id: 'outside', at: 'door', lead: 'meet', min: 2, say: [
          ['me', 'Five minutes to seven. My badge works. My phone is charged. That is all I have.'],
          ['me', 'I can’t believe I talked my way into this job.'],
          ['me', 'I told them I can do the work. I can’t. Not yet.'],
          ['me', 'I better figure this out while I go.']] },
        { id: 'badge', badge: true, title: 'Your badge', ask: 'The badge is blank. Put your name on it and pick your look.' }] },

      { id: 'boss', title: 'The boss', beats: [
        { id: 'meet', walk: 'meet', goal: 'Go to the lead mechanic', verb: 'Talk to the lead mechanic', min: 1 },
        { id: 'hello', at: 'meet', min: 3, say: [
          ['lead', '{name}? You are on time. That already puts you ahead of the coffee machine.'],
          ['lead', 'I am Marlow. I am the lead here. I have three aircraft and two hands, so I talk fast.'],
          ['lead', 'Come with me. I want you to meet somebody.']] },
        { id: 'to-plane', lead: 'nose', walk: 'nose', goal: 'Follow Marlow to the aircraft', verb: 'Stand next to Marlow', min: 2 },
        { id: 'plane', at: 'nose', min: 3, say: [
          ['lead', 'This is H5-03. Good aircraft. Never complains. Yesterday it did.'],
          ['lead', 'The pilot heard a rattle up front, near the engine. Your job is to find it.'],
          ['lead', 'Here is your work order. Read it. Then read it again. Most people skip the second one.']] },
        { id: 'sheet', sheet: true, title: 'Work order H5-208', plane: 'Aircraft H5-03', rows: [
          'Open panel 12, left wing. Look inside. Close any open line.',
          'Find the rattle at the engine. Repair it.',
          'Count the tools. Write the entry. The lead checks the work and signs.'], go: 'I have read it twice' },
        { id: 'first', min: 2, say: [
          ['lead', 'Tools first. The crib is over there. Count them before you touch them.'],
          ['lead', 'Questions? No? People with no questions make me nervous.']] }] },

      { id: 'crib', title: 'The tool crib', beats: [
        { id: 'to-crib', walk: 'crib', goal: 'Go to the tool crib', verb: 'Look at the tools', min: 2 },
        { id: 'stuck', at: 'crib', min: 1, say: [
          ['me', 'A drawer with holes cut in the foam. A board with blue outlines. A sheet that wants a number.'],
          ['me', 'There is a system here. Everybody knows it but me.'],
          ['me', 'I better look this up.']] },
        { id: 'learn-tools', phone: 'tool-control', steps: ['every-tool-has-one-home', 'count-in', 'no-tool-no-tag', 'carry-only-what-the-job-needs', 'close-the-open-line'], min: 15, buzz: 'Hangar Five has a lesson for this job: tool control.' },
        { id: 'count', do: 'slide', gear: 'tool-control', scene: ['drawer', {}], view: [.2, 1.8, .1, 0, 60, 15], title: 'Sign out the tools', text: 'This is the real drawer. The sheet beside it wants one number, your name and the time.',
          ask: 'Count every tool in the drawer. Set the number and write it down.', label: 'Tools in the drawer', low: 10, high: 26, step: 1, from: 10, unit: 'tools', button: 'Write it down',
          marks: [[13, 'Go row by row. How many wrenches lie on the left?'], [19, 'Some are still missing on your sheet. Count both extensions and both pliers.'], [20, true], [26, 'That is too many. The ratchet and each extension are one tool each.']],
          good: 'Twenty. You write 20, your name, the date and the time.', min: 5 },
        { id: 'tag', do: 'place', gear: 'tool-control', scene: ['board', {}], view: [.3, 4.4, -1, -4, 6, 12.4], title: 'The shadow board', text: 'Two outlines are empty. Tag 14 hangs in one of them. Marlow walked off with the adjustable wrench at half past six and hung up nothing.',
          ask: 'Hang number tag 21 where nobody can tell who has the tool.', tool: 'tag', grip: 'Tag 21', want: 'adj', names: { adj: 'The empty wrench outline', snips: 'The snips outline with tag 14', square: 'The square on its hook' },
          hints: { snips: 'Tag 14 already tells who has the snips. Which outline tells nothing?', square: 'The square hangs right there. A tag stands in for a tool that is gone.' },
          good: 'Now the board tells the truth again.', min: 4 },
        { id: 'tag-said', lead: 'crib2', say: [
          ['lead', 'Hold on. That one is mine. I have the wrench in my pocket.'],
          ['lead', 'Two years I tell people about tags. Day one, and you caught me. Fair enough.']], min: 1 },
        { id: 'tray', do: 'place', gear: 'tool-control', scene: ['tray', {}], view: [1.3, 2.1, .1, 0, 52, 13.6], title: 'Pack the tray', text: 'The job card lists four things for panel 12. You put your own things down in the tray as well, out of habit.',
          ask: 'Take out what is not on the job card.', tool: 'pick', pieces: { tKeys: 'Your keys', tSocket: '10 mm socket', tLight: 'Flashlight' }, wantPiece: 'tKeys', want: 'out', names: { out: 'Outside the tray' },
          hints: { tSocket: 'The card asks for the 10 mm socket. What does it not ask for?', tLight: 'It is dark inside a wing, and the light is on the card. What is not?' },
          good: 'Four things go out, so four things come back. Your keys go in the locker.', min: 4 }] },

      { id: 'fault', title: 'The fault', beats: [
        { id: 'to-wing', lead: 'nose', walk: 'wing', goal: 'Take the tray to panel 12 on the left wing', verb: 'Open panel 12', min: 3 },
        { id: 'cap', at: 'wing', do: 'place', gear: 'tool-control', scene: ['wing', { cap: true }], view: [.6, 2.7, 0, -6, 60, 9.4], title: 'Panel 12, left wing', text: 'You take off the panel with the ratchet and the 10 mm socket. Three lines end in there. One end is dark and open.',
          ask: 'Put the red cap where dirt could get into a system.', tool: 'cap', grip: 'Red cap', want: 'open', names: { open: 'End of the middle line', low: 'Front line', hole: 'Hole in the rib' },
          hints: { low: 'That line has a cap already. Which end is still dark?', hole: 'That hole only makes the rib lighter. Dirt cannot travel from there to a pump or a valve.' },
          good: 'All three lines are closed.', min: 10 },
        { id: 'called', say: [
          ['lead', '{name}! Leave the panel off. I look inside before anything gets closed. Come and look at the front with me.'],
          ['me', 'Tools back in the tray. Lid on. I think that was all of it.'],
          ['me', 'Now the rattle. Something up there moved.']], min: 1 },
        { id: 'hunt', at: 'nose', hunt: true, title: 'Find the rattle', goal: 'Look the aircraft over. Find what is wrong.', yes: 'This is the problem', no: 'This looks right', left: 'Look somewhere else',
          spots: [
            { id: 'lines', at: 'h-lines', name: 'The lines in panel 12', gear: 'tool-control', scene: ['wing', { capped: true }], view: [.6, 2.7, 0, -6, 60, 9.4], see: 'Three lines end here. All three wear a red cap. Nothing moves when you touch it.', bad: false, why: 'Right. The ends are closed and the lines sit still. No rattle here.', wrong: 'A cap in place is good news. It keeps dirt out. Look for a part that has moved.' },
            { id: 'pair', at: 'h-pair', name: 'The two bolts on the side of the engine', gear: 'safety-wire', scene: ['pair', { full: true, bent: true }], view: [.5, 2.5, 0, 0, 44, 10.2], see: 'Two bolts with safety wire between them. The wire is tight and makes the shape of an S.', bad: false, why: 'Right. If one bolt wants to turn loose, the wire pulls it tight.', wrong: 'Follow the wire. It leaves one bolt on the far side and meets the other on the near side. That holds both. Look somewhere else.' },
            { id: 'pin', at: 'h-pin', name: 'The nut with slots on the wing strut', gear: 'safety-wire', scene: ['castle', { pin: true }], view: [.3, 2.6, 0, 0, 40, 9.6], see: 'A nut with slots. A cotter pin goes through the nut and the bolt. Its ends are bent.', bad: false, why: 'Right. The pin goes through a slot and the hole. This nut cannot turn.', wrong: 'The pin goes through the slot and through the bolt. This nut cannot turn. Look somewhere else.' },
            { id: 'nuts', at: 'h-nuts', name: 'The four nuts on the engine mount', gear: 'torque', scene: ['stripe', {}], view: [.8, 2.3, .4, 0, 42, 12.6], see: 'Four nuts with a stripe of orange paint. Each stripe runs over the nut and down onto the plate.', bad: true, why: 'Yes. Something here has moved.', wrong: 'Look again. Follow each stripe from the nut down to the plate. Do all four run on without a step?',
              pick: { ask: 'Tap the nut that has moved.', want: 'spC', names: { spA: 'Nut A', spB: 'Nut B', spC: 'Nut C', spD: 'Nut D' }, hint: 'Follow the line on this nut. It runs on without a step. Look at the next one.' } }],
          good: 'The stripe on nut C is broken. The nut turned on its own. That is the rattle.', min: 12 },
        { id: 'found', at: 'nose', min: 3, say: [
          ['me', 'Do I just tighten it and paint over it? No. I tell Marlow first.'],
          ['lead', 'Nut C. The stripe is broken. Good eyes. That is called a finding.'],
          ['lead', 'A finding goes to the lead, and it goes on paper. You did the first half.'],
          ['lead', 'I put a new nut on for you, by hand. It has to go to 60 inch-pounds, on top of its own drag.']] }] },

      { id: 'fix', title: 'The fix', beats: [
        { id: 'turn', at: 'nose', turn: true, ask: 'You have set a torque wrench before. Right?', who: 'lead', options: [
          { set: 'honest', t: 'I have not done this before. Show me.' },
          { set: 'fake', t: 'Sure. Plenty of times.' }] },
        /* the one way */
        { id: 'fake-1', on: 'fake', say: [['me', 'Why did I say that?'], ['me', 'It has numbers on it. Sixty is a number. How hard can it be?']], min: 1 },
        { id: 'fake-set', on: 'fake', do: 'slide', free: true, keep: 'guess', gear: 'torque', scene: ['wrench', { set: 30 }], before: 'noNote', view: [.6, 3.2, .7, 0, 60, 10], title: 'The torque wrench', text: 'Marlow turns to the other aircraft. You are alone with the wrench. Nobody told you what the drag is, and you did not ask.',
          ask: 'Set the wrench to the number that feels right.', label: 'Setting', low: 30, high: 110, step: 2, from: 30, unit: 'in-lb', button: 'That will do', good: 'You pull. It clicks. It looks fine from here.', min: 8 },
        { id: 'fake-2', on: 'fake', min: 30, say: [
          ['lead', 'I check every joint before it flies. You set {guess}. What was the drag of the nut?'],
          ['me', 'The drag?'],
          ['lead', 'So {guess} was a guess. A guess is not a measurement. Take it off. We do it again.'],
          ['lead', 'Nothing broke and nobody got hurt. That is why there is a check. Now. Have you done this before?'],
          ['me', 'No. Show me.'],
          ['lead', 'There it is. That is the sentence I needed half an hour ago.']] },
        /* the other way */
        { id: 'honest-1', on: 'honest', min: 2, say: [
          ['lead', 'Good.'],
          ['lead', 'That is the smartest thing I heard all week. And I talked to myself a lot this week.'],
          ['lead', 'Everybody in here had a first time. The ones who say so get shown.']] },
        { id: 'show', do: 'watch', gear: 'torque', scene: ['wrench', { set: 74 }], before: 'noNote', view: [.9, 3.4, .5, 0, 56, 10.4], title: 'Marlow shows you once', text: 'One hand in the middle of the grip. Pull slow and even. One click, and you stop.', button: 'I saw it', good: 'One click. Stop.', min: 3 },
        { id: 'show-2', say: [['lead', 'That is the pull. The number you find yourself. Look it up, then do it. I am right here.']], min: 1 },
        { id: 'learn-torque', phone: 'torque', steps: ['a-bolt-is-a-spring', 'measure-the-drag', 'set-the-wrench', 'where-the-hand-goes', 'what-the-paint-tells-you'], min: 15, buzz: 'Hangar Five has a lesson for this job: torque.' },
        { id: 'drag', do: 'turn', gear: 'torque', scene: ['drag', {}], view: [1.2, 2.9, .3, -6, 54, 9.6], title: 'Nut C: the drag', text: 'The new nut is not down on the washer yet. It turns hard all the same. The dial wrench shows how hard.',
          ask: 'Turn the wrench until the needle stands still. Then read the dial.', label: 'Turn the wrench', button: 'Read the dial', early: 'The needle still trembles. Keep turning until it stands still.', read: { q: 'What does the dial show?', a: ['4 in-lb', '14 in-lb', '24 in-lb'], c: 1, why: 'The dial has a number at every fifth line. Look where the red needle points, between 10 and 15.' },
          good: 'The drag is 14 inch-pounds. You write it down.', min: 5 },
        { id: 'set', do: 'slide', gear: 'torque', scene: ['wrench', { set: 30 }], view: [.6, 3.2, .7, 0, 60, 10], title: 'Nut C: set the wrench', text: 'The bolt needs 60 inch-pounds. Your note says what the nut takes for itself.',
          ask: 'Set the wrench for this nut.', label: 'Setting', low: 30, high: 110, step: 2, from: 30, unit: 'in-lb', button: 'Lock the wrench',
          marks: [[45, 'Not enough yet. Add the two numbers on your note.'], [47, 'You took the drag away. The nut takes torque for itself. Add it.'], [59, 'Not enough yet. Add the two numbers on your note.'], [61, 'That is right for a nut without drag. What did the dial show?'], [73, 'Not enough yet. Add the two numbers on your note.'], [74, true], [110, 'Too much. Add the two numbers on your note.']],
          good: '60 and 14 make 74. The nut takes 14, and 60 reaches the bolt.', min: 4 },
        { id: 'hold', do: 'pick', gear: 'torque', scene: ['wrench', { set: 74 }], view: [.4, 3, .2, -4, 44, 12], title: 'Nut C: your hand', text: 'The wrench is locked and the socket sits on the nut. Somebody left a piece of pipe on the bench.',
          ask: 'Tap the place where your hand pulls.', want: 'wrGrip2', names: { wrGrip2: 'Hand grip', wrShaft2: 'Shaft', wrHead2: 'Head', pipe: 'Length of pipe' },
          hints: { pipe: 'A pipe makes a longer wrench, and the scale does not know that.', wrShaft2: 'That is too close to the nut. The wrench measures right only from one place.', wrHead2: 'One hand can steady the head. The pull comes from farther out.' }, hint: 'Look for the grip with the rough surface.',
          good: 'The middle of the grip, at a right angle.', min: 1 },
        { id: 'pull', do: 'pull', gear: 'torque', scene: ['wrench', { set: 74 }], view: [.8, 3.2, .4, 0, 58, 10.4], title: 'Nut C: the pull', text: 'Slow and even. The wrench tells you when.',
          ask: 'Pull the wrench. Stop at the first click.', label: 'Pull', button: 'Stop here', early: 'No click yet. Keep pulling, slow and even.', over: 'That was past the click. It tightens the bolt again. Back it off, and pull again in one smooth move.', click: 'Click',
          good: 'One click, and you stopped. You turn the wrench back to its lowest mark.', min: 4 },
        { id: 'stripe', do: 'place', gear: 'torque', scene: ['stripe', {}], before: 'noPaint', view: [.6, 2.3, .6, 0, 44, 12.6], title: 'Nut C: the stripe', text: 'The new nut has no paint yet. The stripe shows the next person if the nut ever moves.',
          ask: 'Put new torque stripe on the nut that needs it.', tool: 'paint', grip: 'Torque stripe', want: 'spC', names: { spA: 'Nut A', spB: 'Nut B', spC: 'Nut C', spD: 'Nut D' }, hints: { spA: 'This stripe is whole. Which nut has none?', spB: 'This stripe is whole. Which nut has none?', spD: 'This stripe is whole. Which nut has none?' },
          good: 'Over the nut and down onto the plate. It dries hard.', min: 4 },
        { id: 'next-door', min: 3, say: [
          ['lead', 'Clean. Now look one hand to the left. Cover H5-31.'],
          ['me', 'The bolts are tight. The old wire between them is slack. That holds nothing.'],
          ['lead', 'New wire. You are closer to it than I am.'],
          ['me', 'I have never twisted a wire in my life. I know where to look now.']] },
        { id: 'learn-wire', phone: 'safety-wire', steps: ['which-way-does-it-pull', 'pick-the-wire', 'where-the-wire-comes-out', 'before-you-cut', 'how-many-twists', 'the-pigtail'], min: 18, buzz: 'Hangar Five has a lesson for this job: safety wire.' },
        { id: 'glasses', do: 'pick', gear: 'safety-wire', scene: ['tray', {}], view: [.3, 2.1, .1, 0, 38, 12.6], title: 'Cover H5-31: before you start', text: 'Cut wire is short and sharp, and it flies to the side.', ask: 'Tap what goes on your face.', want: 'eyShield', names: { eyShield: 'Safety glasses with side shields', eyPlain: 'Reading glasses', eySun: 'Sunglasses' },
          hints: { eyPlain: 'They are open at the sides. A piece of wire comes from there as well.', eySun: 'Dark glass does not stop a wire from the side.' }, hint: 'Think of all the ways a piece can fly.', good: 'Closed in front and at the sides.', min: 1 },
        { id: 'wire', do: 'pick', gear: 'safety-wire', scene: ['wires', {}], view: [.4, 2.2, .2, 0, 48, 11.2], title: 'Cover H5-31: the wire', text: 'The card says steel bolts, and a hole of 0.070 inch in each head.', ask: 'Tap the wire for this job.', want: 'wrS32', names: { wrS32: 'Stainless, 0.032', wrS20: 'Stainless, 0.020', wrCu: 'Copper, 0.020', wrAl: 'Aluminum, 0.032', wrOld: 'Piece of old wire' },
          hints: { wrS20: 'The right metal, but too thin for this hole.', wrCu: 'Copper breaks easily. It seals handles for an emergency.', wrAl: 'Light and soft. These are steel bolts.', wrOld: 'It was bent once already. New wire, every time.' }, hint: 'What are the bolts made of, and how big is the hole?', good: 'Stainless steel, 0.032 inch, new from the spool.', min: 2 },
        { id: 'far', do: 'place', gear: 'safety-wire', scene: ['pair', { loose: true }], view: [.3, 2.3, .6, 0, 54, 10.6], title: 'Cover H5-31: the way out', text: 'One end goes through the head of bolt A. The other goes around it. Both ends run on to bolt B.', ask: 'Lead the wire end to the right side of bolt A.', tool: 'wire', grip: 'Wire end', want: 'far', names: { far: 'Far side of A, toward B', near: 'Near side of A, toward B', top: 'Over the top of A' },
          hints: { near: 'From there the wire turns bolt A loose. Look for the other side.', top: 'Over the top the loop can slip off. Keep it low, around the side of the head.' }, good: 'Now a pull to the right turns bolt A tight. That is the first half of the S.', min: 5 },
        { id: 'twist', do: 'slide', gear: 'safety-wire', scene: ['pair', { twist: 0 }], on2: 'setTwist', view: [.5, 2.5, .2, 0, 60, 10], title: 'Cover H5-31: the twist', text: 'Pull the wire straight while you twist. Count the crossings.', ask: 'Twist the two ends together.', label: 'Twists in one inch', low: 0, high: 16, step: 2, from: 0, unit: 'twists', button: 'Stop twisting',
          marks: [[5, 'Too few. The strands are open. They rub on each other and the wire gets slack.'], [12, true], [16, 'Too many. The metal gets hard and it breaks.']], good: 'Tight and even, between 6 and 12 in each inch.', min: 6 },
        { id: 'tail', do: 'slide', gear: 'safety-wire', scene: ['pair', { full: true, tail: 8 }], on2: 'setTail', view: [.8, 2.5, -.6, 0, 56, 10.4], after: 'bend', title: 'Cover H5-31: the pigtail', text: 'The twisted end is an inch long. The rule says 1/4 to 1/2 inch.', ask: 'Set where you cut it. Hold the end in your other hand.', label: 'Length', low: .125, high: 1, step: .125, from: 1, digits: 3, unit: 'in.', button: 'Cut',
          marks: [[.2, 'Too short. Nothing stops it from opening.'], [.5, true], [1, 'Too long. A sleeve can catch on it.']], good: 'You bend it back and down. The sharp end points away from the next hand.', min: 4 },
        { id: 'pieces', ask: 'One cut piece of new wire and one piece of old wire. Where are they now?', a: ['In my hand. I count them.', 'On the floor. The broom gets them.', 'In the engine, I think.'], c: 0, why: ['', 'It is hard, sharp metal. You count it into your hand, right away.', 'Then we stop and get them out. Each piece has to be in your hand and not in the aircraft.'], who: 'lead', min: 2 },
        { id: 'checked', min: 5, say: [
          ['lead', 'Shape of an S. Tight. Tail bent under. I have seen worse.'],
          ['lead', 'I have done worse. Do not tell anybody.'],
          ['lead', 'Bring the tools back. Then we do the paper and go home.']] }] },

      { id: 'check', title: 'The tool check', beats: [
        { id: 'back', lead: 'nose', walk: 'crib', goal: 'Bring the tools back to the crib', verb: 'Count the tools', min: 4 },
        { id: 'out', at: 'crib', do: 'pick', gear: 'tool-control', scene: ['drawer', { out: [10] }], view: [.2, 1.8, .1, 0, 60, 15], title: 'Count out', text: 'You count the same way as this morning. Wrenches, sockets, all the rest. Nineteen.', ask: 'One tool did not come home. Tap its empty place.', want: 'pocket10', names: { pocket10: 'Socket place 10', sock8: 'Socket place 8', dRatchet: 'Ratchet place', dExtS: 'Extension place' }, hints: { sock8: 'The 8 mm is home. Which place shines yellow?', dRatchet: 'The ratchet is home. Which place shines yellow?', dExtS: 'The extension is home. Which place shines yellow?' }, hint: 'Which color must not show?',
          good: '19 of 20. The 10 mm socket is missing.', min: 4 },
        { id: 'cold', say: [
          ['me', 'I had it this morning. Panel 12. Marlow called, and I closed the lid.'],
          ['me', 'It is one small socket. The aircraft goes out in 40 minutes.']], min: 1 },
        { id: 'stop', ask: 'What do you do?', a: ['Take a new socket from the store room and fill the hole', 'Stop the work and tell Marlow', 'Do the paper first and look tomorrow'], c: 1, why: ['Then the drawer says 20 and nobody looks. The old socket is still in there somewhere.', '', 'The aircraft leaves today. The socket could go with it.'], who: 'me', min: 1 },
        { id: 'tell', lead: 'crib2', min: 2, say: [
          ['lead', 'Missing? Good that you said it. Nobody closes anything. H5-03 stays right here.'],
          ['lead', 'I tell the ramp. You find out how we look for it. There is an order.']] },
        { id: 'learn-search', phone: 'tool-control', steps: ['what-stops-now', 'four-moves-in-order', 'look-where-you-cannot-see'], min: 9, buzz: 'Hangar Five has more on this: a missing tool.' },
        { id: 'cards', do: 'order', gear: 'tool-control', scene: ['cards', {}], view: [.55, 4.2, -.4, 0, 5, 10], title: 'The board', text: 'Everybody in the hangar reads this board.', ask: 'Put the four cards in order.', want: ['cardStop', 'cardTell', 'cardSearch', 'cardWrite'], names: { cardSearch: 'Search', cardStop: 'Stop work', cardWrite: 'Write it down', cardTell: 'Tell the lead' }, hint: 'Something has to happen before that.', good: 'Stop. Tell. Search. Write.', min: 2 },
        { id: 'to-wing-2', lead: 'nose', walk: 'wing', goal: 'Go to the place where you used the socket last', verb: 'Search panel 12', min: 3 },
        { id: 'mirror', at: 'wing', do: 'slide', gear: 'tool-control', scene: ['wing', { mirror: true, lost: true, capped: true, angle: 5 }], on2: 'look', view: [1.5, 4, -.1, -8, 30, 5.2], after: 'found', title: 'Panel 12: search', text: 'From above the bay looks empty. The mirror looks around the corner, and your flashlight shines onto the mirror.', ask: 'Tilt the mirror. Look behind each part.', label: 'Mirror tilt', low: 0, high: 60, step: 1, from: 5, unit: 'degrees', button: 'There it is',
          marks: [[19, 'That is the rear wall and its rivets. Tilt further, toward the floor of the bay.'], [37, 'A dark gap. Something lies in there. Tilt a little more.'], [47, true], [60, 'You passed it. Tilt back a little.']], good: 'Behind the long rib. A 10 mm socket with the mark K07.', min: 12 },
        { id: 'mark', ask: 'You have a 10 mm socket in your hand. How do you know that it is ours?', a: ['It is a 10 mm. That is enough.', 'The mark on it says K07, the same as our kit.', 'It was in our aircraft.'], c: 1, why: ['There are a lot of 10 mm sockets in this hangar. Which one is this?', '', 'Then it could be one that somebody lost before you. Compare the mark.'], who: 'lead', min: 1 },
        { id: 'back-2', walk: 'crib', goal: 'Bring the socket home', verb: 'Put the socket back', min: 3 },
        { id: 'home', at: 'crib', do: 'place', gear: 'tool-control', scene: ['drawer', { out: [10], loose: true }], view: [.3, 1.9, .2, 0, 56, 15], after: 'home', title: 'Count again', text: 'The socket has one home in this drawer.', ask: 'Put the 10 mm socket back.', tool: 'socket', grip: '10 mm', want: 's10', names: { s8: 'Hole marked 8', s10: 'Hole marked 10', s13: 'Hole marked 13' }, hints: { s8: 'Read the white number in front of the hole.', s13: 'Read the white number in front of the hole.' }, good: '20 of 20. No yellow shows.', min: 3 },
        { id: 'free', lead: 'crib2', min: 2, say: [
          ['lead', 'Twenty of twenty. Now H5-03 can go.'],
          ['lead', 'You lost it, you said it, you found it. In that order. That is the job.']] }] },

      { id: 'paper', title: 'The paper', beats: [
        { id: 'to-desk', lead: 'desk', walk: 'desk', goal: 'Go to the desk and write the entry', verb: 'Write the entry', min: 2 },
        { id: 'entry', at: 'desk', entry: true, title: 'Entry for H5-03, work order H5-208', ask: 'Pick the line that the next mechanic can use.', rows: [
          { label: 'Found', a: ['Rattle at the engine.', 'Torque stripe broken at nut C, engine mount. The nut had turned.', 'Something was loose. All good now.'], c: 1, why: ['That is what the pilot heard. What did you find?', '', 'Which part? Where? The next person was not there.'] },
          { label: 'Repaired', a: ['New nut. Drag 14, wrench set to 74 inch-pounds. New torque stripe.', 'Tightened it really well.', 'Pulled until it felt right.'], c: 0, why: ['', 'How tight is really well? Write the numbers.', 'A feeling is not a number. Write what you measured.'] },
          { label: 'Wire', a: ['Wired it again.', 'Used the old wire, it still looked fine.', 'New safety wire on cover H5-31, stainless 0.032. Cut pieces counted.'], c: 2, why: ['With what? Write the wire and the place.', 'You used new wire. An entry says what you really did.', ''] },
          { label: 'Tools', a: ['All tools there.', '10 mm socket K07 was missing at count out. Found in the left wing at panel 12. 20 of 20.', 'No comment.'], c: 1, why: ['They are there now. What happened before that belongs on paper too.', '', 'Found or not found, it goes on paper.'] }],
          by: 'Work done by', good: 'Four lines, and every one of them helps the next person.', min: 12 },
        { id: 'sign', sign: true, title: 'The check', rows: ['Nut C: 74 on the wrench, stripe is whole', 'Cover H5-31: S shape, tail bent under', 'Panel 12: lines capped and nothing left inside. Marlow closes it.', 'Tools: 20 of 20'], button: 'Hand Marlow the pen', signed: 'Marlow, licensed mechanic', min: 10 },
        { id: 'license', min: 3, say: [
          ['lead', 'I checked it with my own hands, so I sign it with my own name.'],
          ['lead', 'You have no license yet. You do the work under me, and I answer for it. That is how everybody starts.'],
          ['note', 'A new worker without a license works under a licensed mechanic. That person checks the work and signs for it.']] }] },

      { id: 'payday', title: 'Payday', beats: [
        { id: 'last', lead: 'desk', min: 4, say: [
          ['lead', 'Day one. Three things you did not know this morning, and now you do.', 'honest'],
          ['lead', 'You asked before you touched it. I can teach a person like that anything.', 'honest'],
          ['lead', 'Day one. You guessed once, and then you did it again the right way. I saw both.', 'fake'],
          ['lead', 'The second one counts. Next time start with it. I can work with that.', 'fake']] },
        { id: 'pay', pay: true, title: 'Payday', rows: [['Day one, all eight parts', 160], ['Told Marlow about the broken stripe', 20], ['Told Marlow about the missing socket', 20]], honest: ['Said “Show me”', 20], unit: 'credits', small: 'Credits are only points in this game.', learned: 'Skills you used today', skills: [
          ['tool-control', 'Count in, tag, cap, count out'], ['tool-control', 'Search for a missing tool'], ['torque', 'Measure drag, set and pull a torque wrench'], ['safety-wire', 'Wire two bolts so that they hold each other']],
          respect: { honest: '“See you at seven, {name}. Bring your questions.”', fake: '“See you at seven, {name}. Bring your questions this time.”' },
          next: { title: 'Tomorrow', t: 'Aircraft H5-07 is in the next bay. Three rivets in its skin are loose, and one of them was put in by somebody in a hurry.', me: 'Rivets. I have never set a rivet.', end: 'Level two is not built yet.' } }] }
    ]
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = w.GAME_LEVEL;
})(typeof window === 'undefined' ? {} : window);
