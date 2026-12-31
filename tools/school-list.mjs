/* The five schools, their courses and what else belongs to each. tools/lesson.mjs writes their pages, the front page and js/schools.js from this list.
   Every lesson stands in one course of one school. face: the lesson whose hologram stands for the school. show: its three cards on the front page. also: lessons of other schools that belong to the subject.
   Designed by Jarret A. Orcutt, instructional designer. */
export const SCHOOLS = [
  { id: 'drones', n: 'Drone School', short: 'Drones', page: 'drone-school.html', face: 'drone-build', show: ['charts', 'drone-build', 'survey'], d: 'Fly for pay, build and repair.', jobs: 'Drone pilot, drone technician',
    say: 'Study for the FAA Part 107 test, build a drone, find out why it will not fly, and do the jobs that customers pay for.',
    courses: [
      { id: 'fly', n: 'Fly for pay', d: 'Charts, weather and the rules on the Part 107 test.', lessons: ['charts', 'weather', 'flight-rules', 'airport-ops'] },
      { id: 'build', n: 'Build and repair', d: 'Put a drone together, set it up and find its faults.', lessons: ['drone-build', 'firmware', 'remote-id', 'drone-faults'] },
      { id: 'jobs', n: 'Drone jobs', d: 'Map a site, read heat and run the business.', lessons: ['survey', 'thermal', 'drone-business'] }],
    tests: [['./#drone-test=mock', 'FAA Part 107 practice test', '60 questions a try, with fresh charts and weather.']],
    more: [['drone-course.html', 'Teach the 16-week drone course', 'Lesson plans, skills checks and a flight log.'], ['./#drone-test', 'Fly the drone test site', 'Practice flights in 3D.'], ['part-107-study-guide.html', 'Part 107 study guide', 'The whole test on one page.'], ['drone-wont-fly.html', 'Why won’t my drone fly?', 'Find the fault step by step.']], also: ['soldering', 'electricity'] },
  { id: 'aerospace', n: 'Aerospace School', short: 'Aerospace', page: 'aerospace-school.html', face: 'measuring', show: ['soldering', 'rivets', 'composites'], d: 'Wire it, build it, measure it.', jobs: 'Electronics assembler, structures technician, inspector',
    say: 'The work inside an aerospace factory: solder and wire, rivet and seal, then prove that the part is right.',
    courses: [
      { id: 'electrical', n: 'Electrical bench', d: 'Solder, wire and test.', lessons: ['electricity', 'schematics', 'static', 'soldering', 'surface-mount', 'harness', 'box-test'] },
      { id: 'structures', n: 'Assembly and structures', d: 'Fasten, rivet, seal and laminate.', lessons: ['tool-control', 'torque', 'safety-wire', 'rivets', 'sealant', 'composites'] },
      { id: 'quality', n: 'Quality', d: 'Read it, measure it, decide.', lessons: ['blueprint', 'tolerances', 'measuring', 'first-article', 'nonconformance'] }],
    tests: [['exam.html?id=shop-ready', 'Shop ready', '40 questions on prints, solder, wire, torque and measuring.']],
    more: [['work-order.html', 'The Work Order', 'Build one flight box from the traveler to the sign-off.'], ['shift.html', 'The Shift', '24 short jobs in five bays.'], ['aerospace-employers.html', 'Find an employer', 'A map of employers by trade and state.'], ['aerospace-jobs.html', 'Pay in every state', 'What each job pays.']], also: ['cnc-mill', 'suit-up'] },
  { id: 'mechanic', n: 'Aircraft Mechanic School', short: 'Aircraft Mechanic', page: 'aircraft-mechanic-school.html', face: 'piston', show: ['piston', 'turbine', 'helicopter'], d: 'Engines, airframes and the logbook.', jobs: 'Aircraft mechanic, avionics technician',
    say: 'Get ready for the FAA mechanic tests: General, Airframe and Powerplant. Take engines apart, find the fault, fix it and write it down.',
    note: 'This is practice for the FAA tests. The license comes from the FAA, after an approved school or documented work experience, and the tests.',
    courses: [
      { id: 'general', n: 'Aircraft basics', d: 'How it flies, how it is moved and weighed, and how metal gets eaten.', lessons: ['how-it-flies', 'ground-handling', 'weight-balance', 'corrosion'] },
      { id: 'engines', n: 'Engines and propellers', d: 'Piston engines, turbines and what they turn.', lessons: ['piston', 'cylinders', 'turbine-types', 'turbine', 'engine-inspection', 'propeller'] },
      { id: 'engine-systems', n: 'Engine systems', d: 'Oil, spark, fuel, air and fire.', lessons: ['oil', 'ignition', 'fuel-metering', 'cooling', 'bleed-air', 'exhaust', 'engine-electrical', 'engine-gauges', 'engine-fire'] },
      { id: 'structure', n: 'The structure', d: 'Metal, wood, fabric, plastic and the controls.', lessons: ['sheet-metal', 'tube-welding', 'wood-fabric', 'aircraft-windows', 'flight-controls', 'airframe-inspection', 'helicopter'] },
      { id: 'systems', n: 'Aircraft systems', d: 'Gear, air, fuel, power, radios and ice.', lessons: ['landing-gear', 'hydraulics', 'cabin-air', 'flight-instruments', 'avionics', 'fuel-system', 'aircraft-power', 'wiring-faults', 'ice-rain', 'fire-protection', 'water-waste'] }],
    tests: [['exam.html?id=general', 'Mechanic General', '60 questions a try on the General subjects.'], ['exam.html?id=airframe', 'Mechanic Airframe', '100 questions a try on the 15 Airframe subjects.'], ['exam.html?id=powerplant', 'Mechanic Powerplant', '100 questions a try on the 13 Powerplant subjects.']],
    more: [['grounded.html', 'Grounded', 'One aircraft, ten hidden faults. Prove each cause.'], ['aerospace-employers.html', 'Find an employer', 'A map of employers by trade and state.'], ['./#pathways', 'Career map', 'What the license takes and what the job pays.']], also: ['electricity', 'blueprint', 'torque', 'safety-wire', 'rivets', 'composites', 'tool-control'] },
  { id: 'manufacturing', n: 'Manufacturing School', short: 'Manufacturing', page: 'manufacturing-school.html', face: 'robot-arm', show: ['motor-control', 'cnc-mill', 'robot-arm'], d: 'Run it, cut it, program it.', jobs: 'Maintenance technician, machinist, robotics technician',
    say: 'Motors, machines and robots. Learn to run a line, cut a part, program the machine and keep it all going.',
    courses: [
      { id: 'controls', n: 'Controls and power', d: 'Run motors, valves and drives.', lessons: ['motor-control', 'plc', 'sensors', 'pneumatics', 'drives', 'networks'] },
      { id: 'machining', n: 'Machine shop and CNC', d: 'Turn, mill and program.', lessons: ['bench-layout', 'lathe', 'mill', 'metals', 'cnc-mill', 'cnc-lathe', 'cam'] },
      { id: 'robotics', n: 'Robots and vision', d: 'Teach robots and cameras.', lessons: ['robot-arm', 'robot-program', 'robot-cell', 'cobot', 'vision', 'scan-3d', 'vision-guided'] },
      { id: 'plant', n: 'The plant floor', d: 'Work safe, keep it running.', lessons: ['maintenance', 'line', 'spc', 'tracking', 'digital-twin', 'design-to-make'] }],
    tests: [['exam.html?id=shop-ready', 'Shop ready', '40 questions on prints, solder, wire, torque and measuring.']],
    more: [['manufacturing.html', 'Five career pathways', 'Which lessons to take for each job, in order.'], ['aerospace-jobs.html', 'Pay in every state', 'What each job pays.']], also: ['blueprint', 'measuring', 'hydraulics', 'electricity', 'lockout', 'guards'] },
  { id: 'safety', n: 'Safety School', short: 'Safety', page: 'safety-school.html', face: 'forklift', show: ['lockout', 'forklift', 'con-falls'], d: 'Know your rights, find the danger, fix it.', jobs: 'Every job in a plant, a shop or on a building site',
    say: 'Get ready for an OSHA 10 or OSHA 30 class. Find the hazard before it finds you.',
    note: 'These lessons get you ready. They do not give you a card. The card comes from a class with an OSHA-authorized trainer.',
    courses: [
      { id: 'work', n: 'Safety at work', d: 'Plants, shops and warehouses.', lessons: ['your-rights', 'get-out', 'suit-up', 'guards', 'lockout', 'live-parts', 'ladders-and-roofs', 'forklift', 'move-it', 'body-work', 'whats-in-the-bottle', 'hazmat', 'hot-work', 'tight-space', 'air-and-noise', 'blood', 'lead-learn', 'lead-plan'] },
      { id: 'site', n: 'Construction safety', d: 'Falls, power, trenches and lifts on a building site.', lessons: ['con-falls', 'con-shock', 'con-struck', 'con-caught', 'con-gear', 'con-dust', 'con-stairs', 'con-scaffold', 'con-dig', 'con-crane', 'con-tools', 'con-concrete', 'con-steel', 'con-road', 'con-fire'] }],
    tests: [['exam.html?id=osha-10-general-industry', 'OSHA 10 general industry', '20 questions a try.'], ['exam.html?id=osha-10-construction', 'OSHA 10 construction', '20 questions a try.'], ['exam.html?id=osha-30-general-industry', 'OSHA 30 general industry', '40 questions a try, for people who lead.'], ['exam.html?id=osha-30-construction', 'OSHA 30 construction', '40 questions a try, for people who lead.']],
    more: [['safety.html', 'Safety center', 'Which lessons fit which OSHA class or trade.']], also: ['tool-control'] }];
