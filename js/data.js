// Everything the site states as fact lives here, with its source. Checked December 23, 2026.
export const CHECKED = 'December 23, 2026';

export const SRC = {
  bls: ['U.S. Bureau of Labor Statistics, Reno metro wages, May 2025', 'https://www.bls.gov/oes/tables.htm'],
  acs: ['FAA test standards for remote pilots', 'https://www.faa.gov/training_testing/testing/acs/uas_acs.pdf'],
  psi: ['PSI, what is on the drone test: shares since September 29, 2025', 'https://media.psiexams.com/faa/UAG_Information_Bulletin.pdf'],
  atca: ['FAA testing advisory, November 2026', 'https://www.faa.gov/training_testing/testing/November_2026_Special_Edition_ATCA.pdf'],
  p107: ['The Part 107 rules', 'https://www.ecfr.gov/current/title-14/chapter-I/subchapter-F/part-107'],
  faa: ['FAA: become a certificated remote pilot', 'https://www.faa.gov/uas/commercial_operators/become_a_drone_pilot'],
  iaqg: ['International Aerospace Quality Group', 'https://iaqg.org/'],
  sead: ['Federal clearance guidelines (SEAD 4)', 'https://sgp.fas.org/othergov/intel/sead-4.pdf'],
  r57: ['Part 107.57, drug and alcohol offenses', 'https://www.law.cornell.edu/cfr/text/14/107.57']
};

// ---------- credentials ----------
export const CREDS = {
  p107: { n: 'FAA Part 107 remote pilot certificate', w: 'Lets you fly a drone for pay. One test of 60 questions. You need to be 16 or older.', s: 'drone-test' },
  jstd: { n: 'IPC J-STD-001 soldering', w: 'The soldering standard electronics shops hire by. Some local technician ads list it as a plus.', s: 'solder' },
  a620: { n: 'IPC/WHMA-A-620 cable and wire harness', w: 'The standard for building and checking wire harnesses.', s: 'solder' },
  osha: { n: 'OSHA 10-Hour', w: 'Basic job safety. The local entry technician ad lists it as preferred.', s: null },
  nims: { n: 'NIMS machining credentials', w: 'Shows you can measure, set up and run machine tools safely.', s: 'quality' },
  cqi: { n: 'ASQ quality inspector or technician', w: 'Shows you can inspect parts, read prints and keep records.', s: 'quality' },
  gdt: { n: 'GD&T training (ASME Y14.5)', w: 'Reading the symbols on a drawing that control shape and position.', s: 'quality' },
  aws: { n: 'AWS welder certification', w: 'A tested weld in a set process and position. Aerospace welding has its own code, D17.1.', s: null },
  ap: { n: 'FAA airframe and powerplant (A&P)', w: 'The federal license to repair aircraft. It takes an approved school or documented work experience, plus tests.', s: null },
  comp: { n: 'Composite repair training', w: 'Carbon fiber layup and repair. Abaris Training teaches it in Sparks.', s: 'workshop' },
  cad: { n: 'SOLIDWORKS CSWA or similar', w: 'Shows you can model a part and make its drawing.', s: 'quality' },
  sec: { n: 'CompTIA A+ or Security+', w: 'A+ for support jobs. Security+ is asked for on many defense computer jobs.', s: null },
  lean: { n: 'Lean or Six Sigma basics', w: 'Finding waste and fixing the cause of errors. Listed as a plus in local test and assembly ads.', s: 'quality' }
};

// ---------- jobs: Reno metro median hourly pay and number of jobs, BLS May 2025 ----------
export const JOBS = {
  assembler: { n: 'Electronics assembler', also: 'Production technician', pay: 17.84, jobs: 660, need: 'Diploma or GED. Entry ads ask for 0 to 1 year of experience.', does: 'Build circuit cards, boxes and cables from drawings. Solder, crimp, check and sign off the work.', creds: ['jstd', 'a620', 'osha'], emp: ['snc', 'click', 'drone'], st: ['solder', 'workshop'], up: 'testtech' },
  testtech: { n: 'Electronics test technician', also: 'Electronics engineering technician', pay: 35.20, jobs: 180, need: 'An associate degree and a year of experience, or about three years of experience instead.', does: 'Run tests, read the results, find the bad part and write it up.', creds: ['jstd', 'a620', 'lean'], emp: ['snc', 'drone'], st: ['solder', 'workshop'], up: 'mechatronics' },
  cnc: { n: 'CNC machine operator', also: 'CNC tool operator', pay: 24.58, jobs: 110, need: 'A certificate or on-the-job training.', does: 'Load, run and check parts on computer-run mills and lathes.', creds: ['nims', 'gdt'], emp: ['ces', 'click'], st: ['quality'], up: 'machinist' },
  machinist: { n: 'Machinist', also: 'Precision machinist', pay: 27.97, jobs: 280, need: 'A degree, certificate or apprenticeship, plus time on machines.', does: 'Set up and make parts from a print, and hold sizes to thousandths of an inch.', creds: ['nims', 'gdt'], emp: ['ces', 'click', 'snc'], st: ['quality'], up: 'quality' },
  quality: { n: 'Quality inspector', also: 'Quality technician', pay: 23.86, jobs: 1280, need: 'Shop experience and careful records. Technician level often wants an associate degree or three years.', does: 'Measure parts, compare them to the print, accept or reject, and write the report.', creds: ['cqi', 'gdt', 'lean'], emp: ['snc', 'ces', 'click'], st: ['quality', 'solder'], up: 'testtech' },
  welder: { n: 'Welder and fabricator', also: 'Welder, cutter, solderer', pay: 28.27, jobs: 390, need: 'A certificate and a passed weld test.', does: 'Join metal parts and ground equipment to a written procedure.', creds: ['aws', 'osha'], emp: ['snc', 'amentum'], st: ['quality', 'solder'], up: 'aircraft' },
  aircraft: { n: 'Aircraft mechanic', also: 'Aircraft service technician', pay: 38.21, jobs: 270, need: 'Usually an FAA airframe and powerplant license or military experience.', does: 'Inspect, service and repair aircraft, and sign the logbook.', creds: ['ap', 'comp', 'osha'], emp: ['amentum', 'guard', 'snc'], st: ['workshop', 'quality'], up: null },
  mechatronics: { n: 'Automation technician', also: 'Electro-mechanical technician', pay: 39.80, jobs: 80, need: 'An associate degree or solid hands-on experience.', does: 'Keep robots, sensors and motor drives running and find the fault fast.', creds: ['osha', 'jstd', 'lean'], emp: ['snc', 'click'], st: ['workshop', 'solder'], up: null },
  maint: { n: 'Industrial machinery mechanic', also: 'Maintenance technician', pay: 37.41, jobs: 1090, need: 'A certificate or trade experience.', does: 'Fix the machines that make the parts: hydraulics, bearings, motors and controls.', creds: ['osha', 'lean'], emp: ['click', 'amentum', 'ces'], st: ['workshop', 'solder'], up: 'mechatronics' },
  drafter: { n: 'Mechanical drafter', also: 'CAD designer', pay: 30.38, jobs: 70, need: 'A certificate or associate degree and a portfolio.', does: 'Turn ideas into 3D models and drawings the shop can build from.', creds: ['cad', 'gdt'], emp: ['snc', 'click', 'drone'], st: ['quality'], up: null },
  planner: { n: 'Production planner', also: 'Planning and expediting clerk', pay: 27.05, jobs: 610, need: 'Diploma or GED and good spreadsheet skills.', does: 'Line up the parts, people and dates so a build ships on time.', creds: ['lean', 'osha'], emp: ['snc', 'click', 'ces'], st: ['quality'], up: null },
  shipping: { n: 'Shipping and receiving', also: 'Stockroom and material handler', pay: 22.14, jobs: 3410, need: 'Diploma or GED.', does: 'Receive parts, check the paperwork, and keep lots separate and traceable.', creds: ['osha', 'lean'], emp: ['snc', 'click', 'amentum'], st: ['quality'], up: 'planner' },
  it: { n: 'IT support technician', also: 'Computer user support', pay: 26.60, jobs: 1190, need: 'A certificate or certification, plus people skills.', does: 'Keep the computers, networks and accounts working and secure.', creds: ['sec'], emp: ['snc'], st: ['drone-test'], up: null },
  pilot: { n: 'Drone pilot', also: 'Remote pilot, field data technician', pay: null, jobs: null, need: 'A Part 107 certificate and proof you can plan a safe job.', does: 'Fly mapping, inspection and public safety jobs, then turn in clean data.', creds: ['p107'], emp: ['drone'], st: ['drone-test', 'workshop'], up: null }
};

// ---------- employers ----------
export const EMP = {
  snc: { n: 'Sierra Nevada Corporation', city: 'Sparks', at: [-119.70, 39.55], what: 'Defense and aerospace electronics and aircraft. Its headquarters is in Sparks.', now: 'On December 23, 2026 its job page showed Production Technician I, Test Technician II and Quality Technician Specialist II in Sparks.', url: 'https://www.sncorp.com/careers/' },
  drone: { n: 'Drone America', city: 'Reno', at: [-119.87, 39.66], what: 'Designs, builds and flies medium and large drones. Started in Reno in 2009.', now: 'Check its site for openings.', url: 'https://droneamerica.com/' },
  ces: { n: 'CES Machine', city: 'Reno', at: [-119.90, 39.60], what: 'Makes small, precise turned parts for aerospace, defense and medical customers. It lists AS9100 certification.', now: 'Call and ask about trainee and operator jobs.', url: 'https://cesmachine.com/' },
  click: { n: 'Click Bond', city: 'Carson City', at: [-119.75, 39.18], what: 'Makes bonded fasteners used on aircraft, ships and spacecraft.', now: 'On December 23, 2026 its careers page said production technician positions were open in Carson City.', url: 'https://www.clickbond.com/careers' },
  amentum: { n: 'Amentum', city: 'Fallon and Hawthorne', at: [-118.72, 39.42], what: 'A contractor. It lists aircraft maintenance jobs at the Navy air station in Fallon and munitions handler jobs at the Army depot in Hawthorne.', now: 'Many Fallon jobs ask for three years of experience and a clearance.', url: 'https://www.amentumcareers.com/' },
  guard: { n: 'Nevada Air National Guard', city: 'Reno', at: [-119.77, 39.50], what: 'Flies C-130 cargo aircraft from Reno.', now: 'Most of its technician jobs need Guard membership. It is also a paid way to learn aircraft work.', url: 'https://www.goang.com/' }
};

// ---------- classes, and what each one is called on the job ----------
export const CLASSES = {
  machining: { n: 'Machining and CNC', jobs: ['machinist', 'cnc', 'quality'], tr: [
    ['Hold a size on the lathe', 'Work to tolerances of plus or minus .002 inch', 'quality'], ['Check parts with a micrometer', 'In-process inspection with calibrated tools', 'quality'], ['Follow the job sheet', 'Build to a controlled print and traveler', 'quality']] },
  welding: { n: 'Welding and metal fabrication', jobs: ['welder', 'quality', 'assembler'], tr: [
    ['Read weld symbols', 'Interpret engineering drawings', 'quality'], ['Control heat and travel speed', 'Special process control', 'solder'], ['Look over your own bead', 'Visual inspection against accept and reject limits', 'solder']] },
  automation: { n: 'Automation, robotics and mechatronics', jobs: ['mechatronics', 'maint', 'testtech'], tr: [
    ['Wire a sensor to a controller', 'Cable assembly and point-to-point wiring', 'solder'], ['Find out why the robot stopped', 'Fault isolation and troubleshooting', 'workshop'], ['Tune a motor drive', 'Test, calibrate and record results', 'workshop']] },
  diesel: { n: 'Diesel and heavy equipment', jobs: ['maint', 'aircraft', 'mechatronics'], tr: [
    ['Trace a hydraulic leak', 'Systems troubleshooting to the failed part', 'workshop'], ['Torque a head in sequence', 'Torque control in a set pattern', 'workshop'], ['Fill out a service record', 'Maintenance documentation and sign-off', 'quality']] },
  auto: { n: 'Automotive technology', jobs: ['aircraft', 'assembler', 'maint'], tr: [
    ['Find a no-start with a wiring diagram', 'Troubleshoot from schematics', 'solder'], ['Repair a wire harness', 'Crimp, splice and continuity test', 'solder'], ['Use a scan tool and meter', 'Work with electronic test equipment', 'workshop']] },
  hvac: { n: 'HVAC and refrigeration', jobs: ['maint', 'mechatronics', 'assembler'], tr: [
    ['Braze a line set', 'Heat control and joint inspection', 'solder'], ['Check a control board', 'Component-level electrical testing', 'workshop'], ['Pull a vacuum and log it', 'Process records with real readings', 'quality']] },
  drafting: { n: 'Drafting and design', jobs: ['drafter', 'quality', 'cnc'], tr: [
    ['Model a part in CAD', 'Create production drawings', 'quality'], ['Set dimensions', 'Tolerancing and GD&T', 'quality'], ['Update a file', 'Revision and configuration control', 'quality']] },
  construction: { n: 'Construction and electrical', jobs: ['maint', 'planner', 'pilot'], tr: [
    ['Read plans on site', 'Work from drawings and specifications', 'quality'], ['Walk the job for hazards', 'Preflight site survey and risk check', 'drone-test'], ['Pull and land wire', 'Wire routing, termination and testing', 'solder']] },
  computers: { n: 'Computers, networks and cybersecurity', jobs: ['it', 'testtech', 'pilot'], tr: [
    ['Fix a user’s laptop', 'Tier 1 support with tickets and records', null], ['Set up a radio or network link', 'Command and control link setup', 'workshop'], ['Follow access rules', 'Protect controlled information', 'quality']] },
  business: { n: 'Business, logistics and office skills', jobs: ['planner', 'shipping', 'quality'], tr: [
    ['Track inventory', 'Lot control and traceability', 'quality'], ['Keep clean spreadsheets', 'Production status reporting', 'quality'], ['Handle vendors', 'Supplier paperwork and certificates', 'quality']] },
  science: { n: 'Math, science and pre-engineering', jobs: ['testtech', 'quality', 'pilot'], tr: [
    ['Write a lab report', 'Test procedures and data records', 'quality'], ['Convert units and decimals', 'Shop math to thousandths', 'quality'], ['Study weather or maps', 'Read METARs and sectional charts', 'drone-test']] },
  arts: { n: 'Photo, video and digital media', jobs: ['pilot', 'planner', 'it'], tr: [
    ['Plan a shoot', 'Mission planning with airspace checks', 'drone-test'], ['Care for camera gear', 'Preflight and post-flight inspection', 'workshop'], ['Deliver files to a client', 'Clean, labeled data on a deadline', 'quality']] },
  hse: { n: 'High school equivalency, or just starting', jobs: ['assembler', 'shipping', 'cnc'], tr: [
    ['Show up and finish', 'Reliability, the first thing a shop checks', null], ['Follow written steps', 'Work to a documented instruction', 'solder'], ['Use decimals and fractions', 'Shop math', 'quality']] }
};

// ---------- stations and the skills they award ----------
export const STATIONS = [
  { id: 'pathways', n: 'Career map', d: 'Pick your class. See the jobs, pay, employers and credentials it leads to.', skills: ['path'] },
  { id: 'drone-test', n: 'Drone pilot test', d: 'Fly the rules in 3D, read new charts, and take a 60-question practice test.', skills: ['p-fly', 'p-chart', 'p-wx', 'p-mock'] },
  { id: 'workshop', n: 'Drone workshop', d: 'Build a drone from a kit in six sessions, then find what broke.', skills: ['b1', 'b2', 'b3', 'b4', 'b5', 'b6'] },
  { id: 'solder', n: 'Solder and wire lab', d: 'Make a joint, inspect joints, build a wire harness and test it.', skills: ['s-joint', 's-inspect', 's-harness', 's-test'] },
  { id: 'quality', n: 'Quality shop', d: 'Read a print, measure a part to a thousandth, and make the call.', skills: ['q-print', 'q-measure', 'q-ncr', 'q-floor'] }
];
export const SKILLS = {
  path: { n: 'Mapped a class to a job', r: 'Matched coursework to local aerospace job requirements and set a credential plan', real: 'Take the plan to an advisor and pick the next class together.' },
  'p-fly': { n: 'Flew four rule missions', r: 'Practiced drone mission planning under FAA Part 107 limits for altitude, clouds, airspace and right of way (simulator)', real: 'Fly a real drone with a certificated pilot beside you.' },
  'p-chart': { n: 'Read ten unseen charts', r: 'Read airspace, obstacles and radio frequencies from sectional chart excerpts', real: 'Open the current FAA chart for Reno and do it again.' },
  'p-wx': { n: 'Made ten weather calls', r: 'Decoded aviation weather reports to make go or no-go decisions', real: 'Decode today’s KRNO report.' },
  'p-mock': { n: 'Passed the practice test', r: 'Passed a 60-question practice exam for the FAA remote pilot certificate', real: 'Book the real test. Then this line becomes “FAA certificated remote pilot.”' },
  b1: { n: 'Built the frame', r: 'Assembled a drone airframe in order, with a cross-pattern bolt sequence (simulator)', real: 'Do session 1 with a real kit.' },
  b2: { n: 'Fitted motors and power', r: 'Placed motors by spin direction and connected speed controllers and power (simulator)', real: 'Do session 2 with a real kit.' },
  b3: { n: 'Installed the brain and radios', r: 'Installed and aligned a flight controller, GPS, receiver and Remote ID module (simulator)', real: 'Do session 3 with a real kit.' },
  b4: { n: 'Ran the props-off bench test', r: 'Ran a props-off motor test and corrected a reversed motor (simulator)', real: 'Do session 4 with a real kit.' },
  b5: { n: 'Preflighted and hovered', r: 'Completed a preflight inspection and first hover (simulator)', real: 'Do session 5 outdoors with your instructor.' },
  b6: { n: 'Repaired four faults', r: 'Isolated and repaired power, signal, motor and vibration faults on a drone (simulator)', real: 'Do session 6: trade broken kits with another team.' },
  's-joint': { n: 'Made four good joints', r: 'Practiced through-hole soldering: heat, feed, wet and inspect (simulator)', real: 'Solder 50 real joints and have a trained person grade them.' },
  's-inspect': { n: 'Inspected ten joints', r: 'Identified cold, starved, bridged and overheated solder joints by eye', real: 'Ask about an IPC J-STD-001 class.' },
  's-harness': { n: 'Built a wire harness', r: 'Built a six-wire harness from a wire list, with correct strip, crimp and pin position (simulator)', real: 'Build one with a real crimp tool and do a pull test.' },
  's-test': { n: 'Found the wiring faults', r: 'Used continuity testing to find opens, shorts and swapped wires', real: 'Borrow a meter and test five cables at home.' },
  'q-print': { n: 'Read the print', r: 'Read an engineering drawing: revision, tolerances, datums and GD&T callouts', real: 'Ask a shop teacher for a print you have never seen.' },
  'q-measure': { n: 'Measured a part', r: 'Read a micrometer and dial caliper to .001 inch and filled in an inspection report (simulator)', real: 'Measure the same part three times with real tools. Compare.' },
  'q-ncr': { n: 'Wrote up a bad part', r: 'Wrote a nonconformance report with requirement, actual reading and quantity', real: 'Show the report to someone who works in a shop.' },
  'q-floor': { n: 'Walked the shop floor', r: 'Found ten quality problems on a shop walk and matched each to AS9100 topics', real: 'Ask for a shop tour. Look for the same ten things.' }
};

// ---------- the live job ad, in plain words ----------
export const AD = {
  t: 'Production Technician I, Sierra Nevada Corporation, Sparks', on: 'Posted December 1, 2026. It may close at any time.',
  url: 'https://snc.wd1.myworkdayjobs.com/SNC_External_Career_Site/job/Sparks-NV/Production-Technician-I_R0031446',
  must: [['Diploma or GED', null], ['0 to 1 year as a technician, or something close', null], ['Can follow schematics, diagrams and blueprints', ['q-print', 's-harness']], ['Has been around manufacturing, production or a warehouse', ['q-floor']], ['Knows how manufacturing works', ['q-floor', 'q-ncr']]],
  plus: [['Basic soldering or electronics assembly certificate', ['s-joint', 's-inspect']], ['Has built electronic or mechanical assemblies', ['b2', 'b3', 's-harness']], ['OSHA 10-Hour', null], ['Lean manufacturing basics', ['q-ncr']]],
  does: [['Continuity checks', ['s-test']], ['Quality checks on your own work', ['s-inspect', 'q-measure']], ['Take apart, rework and rebuild', ['b6']]]
};
