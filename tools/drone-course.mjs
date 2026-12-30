/* The 16-week drone course, in one place: the weeks, the points, the skills check-off and the flight log.
   tools/course.mjs turns it into course-file/drone-course.imscc, drone-course.html and skills-check.html. Change the words here and run it again.
   Each week: about one hour online before class, then one class of three hours with real tools. Designed by Jarret A. Orcutt, instructional designer. */

/** id of the lesson (or none), what happens before class, in class, and what is due. `checks` are ids from CHECKS. `test` is a quiz id. */
export const WEEKS = [
  { t: 'The job and the rules', lesson: 'flight-rules', aim: 'Say what a drone pilot may do under Part 107, and what needs permission.',
    room: ['Meet the drones, the room and the battery rules. Nobody flies yet.', 'Read rules 107.12 to 107.51 out loud, one rule each. Teach your rule back in 60 seconds.', 'Do the lab sheet: plan one job on paper so that a partner can check every rule.'], due: 'Lab sheet', talk: 'Which drone job would you like to have in two years, and why?' },
  { t: 'Charts and airspace', lesson: 'charts', aim: 'Find a job on a sectional chart and decide if the flight needs approval.',
    room: ['Trace Class B, C, D, E and G on a printed chart of your own area.', 'Pairs pick a real address and decide if approval is needed. Another pair checks it.', 'Do the lab sheet. First turns on a flight simulator or on the site’s own test field.'], due: 'Lab sheet' },
  { t: 'Weather and thin air', lesson: 'weather', aim: 'Read a report and a forecast, and make a go or no-go decision with numbers.',
    room: ['Decode today’s report from your nearest airport.', 'Vote go or no-go on three real reports, then defend the vote.', 'Do the lab sheet. More simulator time: hold a hover, then fly a square.'], due: 'Lab sheet' },
  { t: 'Airports, radio and crew', lesson: 'airport-ops', aim: 'Work near an airport, understand the radio, and run a crew that speaks up.',
    room: ['Listen to recorded or live airport traffic and write down who is where.', 'Practice crew calls in teams of three: pilot, observer, helper. Trade places.', 'Write a one-page preflight checklist. Run an emergency drill on the ground.'], due: 'Lab sheet', checks: ['crew'] },
  { t: 'Weight, balance and power', lesson: 'weight-balance', aim: 'Show with numbers what a load does to balance and flight time.',
    room: ['Weigh a real drone with and without a load. Find its balance point.', 'Predict how the hover time changes, then test it in a safe, netted space or on the simulator.', 'Go over the rules, charts and weather that the class still misses.'], due: 'Lab sheet and test form A', test: 'x_uas_a', talk: 'Test form A shows what to study. What are your two weakest topics, and what will you do about them this week?' },
  { t: 'Electricity and the meter', lesson: 'electricity', aim: 'Measure volts, amps and ohms safely and find a fault with a meter.',
    room: ['Set up the meter: dial, jacks and leads.', 'Do the lab sheet: predict, then measure.', 'Your partner hides a fault. Find it with the meter.'], due: 'Lab sheet', checks: ['meter'] },
  { t: 'Solder a joint that lasts', lesson: 'soldering', aim: 'Make, inspect and rework a solder joint.',
    room: ['Set the iron and the fume fan. Go over burns and eye protection.', 'Do the lab sheet: ten joints on scrap, then rework the worst one.', 'Solder one battery plug to scrap wire and pull on it.'], due: 'Lab sheet', checks: ['solder'] },
  { t: 'Build and bench test', lesson: 'drone-build', aim: 'Build a quadcopter and prove it on the bench with the props off.',
    room: ['Teams of three: builder, reader and checker. Trade jobs at each step.', 'Build to first power through a current limit. The checker signs each step.', 'Do the lab sheet. Store the batteries the safe way.'], due: 'Lab sheet and test form B', test: 'x_uas_b', checks: ['build', 'battery'] },
  { t: 'Firmware, radio and failsafe', lesson: 'firmware', aim: 'Set up the flight controller and the radio, and prove what happens when the signal is gone.',
    room: ['Back up the settings first. Props off for the whole class.', 'Bind the radio, check every channel, and set the switches.', 'Turn the radio off on purpose. Watch the failsafe work and write down what it did.'], due: 'Lab sheet', checks: ['failsafe'] },
  { t: 'Remote ID and the first hover', lesson: 'remote-id', aim: 'Install Remote ID, prove that it works, and make a first hover by the checklist.',
    room: ['Mount the module, power it, and see its signal on a phone.', 'Go through the preflight checklist out loud.', 'First hover with a certificated pilot at your side. Start your flight log.'], due: 'Lab sheet and first log lines', checks: ['remote', 'preflight'] },
  { t: 'Find the fault and fix it', lesson: 'drone-faults', aim: 'Find the real cause before you replace a part, and write it down.',
    room: ['Each team plants one safe fault, then trades drones.', 'Test before you swap. Do the lab sheet.', 'Prove the repair in order, with the props off first.'], due: 'Lab sheet and one repair entry', checks: ['fault'], talk: 'You find a fault in your own work, and nobody else saw it. What do you do?' },
  { t: 'Flying skills', lesson: '', aim: 'Fly the basic maneuvers with control, and stop when something is wrong.',
    before: ['Fly every mission on the site’s drone test field until each one is clean.', 'Read your flight log. Pick the maneuver that needs the most work.'],
    room: ['Hover box, square, figure eight, and a landing on the mark.', 'Emergency practice: give way, land now, lost signal.', 'Each student flies the check-off with the teacher.'], due: 'Flight log', checks: ['flight', 'emergency'] },
  { t: 'Plan a survey', lesson: 'survey', aim: 'Plan a mapping flight and prove how far off the map is.',
    room: ['Walk a real field. Mark hazards, people and control points.', 'Do the lab sheet in teams. Fly it when the site and the rules allow.', 'Check the map against measured points.'], due: 'Lab sheet' },
  { t: 'Thermal inspection', lesson: 'thermal', aim: 'Take a heat picture that means something, and say only what it shows.',
    room: ['Look at tape, bare metal and skin with a thermal camera, or use sample pictures.', 'Do the lab sheet: compare like with like, and take a matching normal picture.', 'Write three findings that a client could act on.'], due: 'Lab sheet' },
  { t: 'Quote it, insure it, sign it', lesson: 'drone-business', aim: 'Turn a phone call into a clear quote, a signed agreement and an invoice.',
    room: ['Pairs play client and pilot. Write down the scope.', 'Do the lab sheet: count the hours, then set a price that covers the cost.', 'Pick the final job. Your team’s plan is due before anyone flies.'], due: 'Lab sheet and plan for the final job', talk: 'A client asks you to fly over a crowd “just for a minute.” What do you answer, and how do you keep the client?' },
  { t: 'The final job', lesson: '', aim: 'Do one whole job as a team: plan, check, fly, deliver.',
    before: ['Finish the job plan: chart, weather, risks, crew, checklist and price.', 'Take the practice test on the site with new charts. Look up every question you miss.'],
    room: ['Brief the class in five minutes. Answer questions.', 'Fly the job, or fly it on the simulator when the weather says no.', 'Hand over the files, the log and the invoice.'], due: 'Final job and flight log', checks: ['final'], final: true },
];

/** What a full grade is made of: 1,000 points. The teacher can change it. */
export const POINTS = [
  ['Lesson quizzes', 14, 10, 'Graded by your course system. The best try counts.'],
  ['Lab sheets', 14, 15, 'One for each lesson, signed when the work is done.'],
  ['Skills check-off', 12, 20, 'Pass or do it again. There is no half pass.'],
  ['Practice test form A', 1, 40, 'Full points for finishing it and naming two weak topics.'],
  ['Practice test form B', 1, 100, 'The score counts. 70 percent passes the real test.'],
  ['Flight log', 1, 60, 'Every flight on its own line, with problems written down.'],
  ['Class discussions', 4, 10, 'Weeks 1, 5, 11 and 15.'],
  ['Final job', 1, 170, 'Plan 50, checks and safety 50, flight and files 40, briefing 30.'],
];

export const OUTCOMES = [
  'Decide if a drone flight is legal, and say which rule proves it.', 'Read a chart and a weather report, and make a go or no-go decision.', 'Work as pilot and as observer in a crew.',
  'Build, set up and bench test a small drone.', 'Find a fault by testing, repair it, and prove the repair.', 'Fly basic maneuvers and act in an emergency.', 'Plan a survey and a thermal inspection, and hand over clean data.', 'Write a quote, an agreement checklist and an invoice for one job.'];

/** The skills check-off. A teacher watches. All lines have to be seen in one go, or the student does it again. `stop` ends the try at once. */
export const CHECKS = [
  { id: 'crew', n: 'Crew calls', week: 4, see: ['Briefs the crew: the job, the area, the hand signals, and who says stop', 'Observer calls out an aircraft with direction and height', 'Pilot repeats the call and acts on it', 'Any crew member can stop the flight, and everybody obeys'], stop: 'Nobody watches the sky' },
  { id: 'meter', n: 'Use a meter safely', week: 6, see: ['Picks the right jacks and dial setting before touching the circuit', 'Tests the meter on a live source, then on the circuit, then on the live source again', 'Reads volts, ohms and continuity, and writes the unit', 'Puts the leads back in the volts jacks when done'], stop: 'Measures ohms on a live circuit' },
  { id: 'solder', n: 'Solder a battery plug', week: 7, see: ['Wears eye protection and turns the fume fan on', 'Slides the heat shrink on first', 'Joint is wetted all around, with no movement and no spikes', 'Plug passes a pull test, and plus and minus are proven with a meter'], stop: 'Plus and minus are swapped' },
  { id: 'build', n: 'Build and first power', week: 8, see: ['Props are off, and stay off', 'Checks for a short between plus and minus before power', 'Gives first power through a current limit', 'Shows motor order and motor direction'], stop: 'Props are on during a bench test' },
  { id: 'battery', n: 'Handle a lithium battery', week: 8, see: ['Checks for swelling, cuts and damaged wires', 'Picks the right cell count and charge current, and says why', 'Stays with the battery while it charges, on a surface that cannot burn', 'Stores it at storage voltage in the right place'], stop: 'Charges a damaged battery' },
  { id: 'failsafe', n: 'Prove the failsafe', week: 9, see: ['Saves the settings before changing them', 'Shows every stick and switch moving the right channel', 'Turns the radio off with the props off, and shows what the drone does', 'Writes down the firmware version and the failsafe action'], stop: 'Tests the failsafe with props on' },
  { id: 'remote', n: 'Remote ID check', week: 10, see: ['Finds the serial number and shows where it is registered', 'Mounts the module so that nothing blocks its antenna', 'Shows that the self-test passed', 'Says what to do when the signal stops in flight'], stop: 'Flies with a failed self-test' },
  { id: 'preflight', n: 'Preflight by checklist', week: 10, see: ['Checks airspace, notices and weather for this place and this hour', 'Checks frame, props, screws, battery and controls by touch', 'Reads the checklist out loud and skips nothing', 'Makes a clear go or no-go call with a reason'], stop: 'Takes off with a known fault' },
  { id: 'fault', n: 'Find a planted fault', week: 11, see: ['Makes the drone safe before touching it', 'Tests before replacing a part', 'Names the cause and shows the proof', 'Proves the repair and writes the log entry'], stop: 'Swaps parts by guessing' },
  { id: 'flight', n: 'Basic flight', week: 12, see: ['Holds a hover inside a 6 foot box for 30 seconds', 'Flies a square and stops at each corner', 'Flies a figure eight at one height', 'Lands inside a 3 foot circle'], stop: 'Loses sight of the drone' },
  { id: 'emergency', n: 'Emergency actions', week: 12, see: ['Moves away and down when an aircraft is called', 'Lands at once when the teacher says “land now”', 'Says what the drone does when the signal is lost, and waits for it', 'Knows what has to be reported, and to whom'], stop: 'Keeps flying after a stop call' },
  { id: 'final', n: 'Run a whole job', week: 16, see: ['The plan names the airspace, the weather limits and the risks', 'The crew works by the checklist', 'The files are named, complete and handed over', 'The log and the invoice are correct'], stop: 'Breaks a rule from the plan' },
];

export const LOG = ['Date', 'Place', 'Drone', 'Pilot and observer', 'Wind and visibility', 'Batteries used', 'Minutes in the air', 'What you practiced', 'Problems, and what you did', 'Teacher'];

export const ROOM = [
  ['Trainer drone kit', '1 for 3 students'], ['Batteries, a balance charger and fire-safe storage', '3 for each kit'], ['Spare propellers, arms and motors', '2 sets for each kit'], ['Remote ID module', '1 for each kit, unless it is built in'],
  ['Soldering station and fume fan', '1 for 2 students'], ['Meter with a continuity beep', '1 for 2 students'], ['Bench power supply with a current limit', '1 for each 6 students'], ['Flight simulator, or the site’s own test field', '1 for 2 students'], ['Thermal camera', '1 for the class, or use sample pictures'], ['Eye protection', '1 for each person']];
