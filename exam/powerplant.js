// Written by tools/mechanic-tests.mjs. Designed by Jarret A. Orcutt, instructional designer.
export const EXAM={
 "id": "powerplant",
 "title": "FAA mechanic, Powerplant section",
 "short": "Mechanic Powerplant",
 "intro": "Get ready for the FAA Powerplant knowledge test. These questions were written for this site, and they are not FAA questions. Take the General test too: a mechanic needs it for either rating.",
 "pick": 100,
 "minutes": 120,
 "pass": 70,
 "areas": {
  "reciprocating": [
   "Reciprocating engines",
   13
  ],
  "turbine": [
   "Turbine engines",
   12
  ],
  "inspection": [
   "Engine inspection",
   6
  ],
  "instruments": [
   "Engine instrument systems",
   6
  ],
  "fire": [
   "Engine fire protection systems",
   7
  ],
  "electrical": [
   "Engine electrical systems",
   7
  ],
  "oil": [
   "Engine lubrication systems",
   7
  ],
  "ignition": [
   "Ignition and starting systems",
   9
  ],
  "fuel": [
   "Engine fuel and fuel metering systems",
   9
  ],
  "induction": [
   "Reciprocating engine induction and cooling systems",
   8
  ],
  "air": [
   "Turbine engine air systems",
   5
  ],
  "exhaust": [
   "Engine exhaust and reverser systems",
   5
  ],
  "propeller": [
   "Propellers",
   6
  ]
 },
 "about": "The 13 subjects are the Powerplant subjects in the FAA Aviation Mechanic Airman Certification Standards. This site chose the number of questions for each subject. Rules and tests change, so read the current FAA pages before you take the real test."
};
export const SOURCES={
 "faa-h-8083-32b": {
  "title": "FAA-H-8083-32B: Aviation Maintenance Technician Handbook, Powerplant",
  "short": "FAA-H-8083-32B",
  "by": "Federal Aviation Administration",
  "year": 2023,
  "url": "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation"
 },
 "faa-h-8083-30b": {
  "title": "FAA-H-8083-30B: Aviation Maintenance Technician Handbook, General",
  "short": "FAA-H-8083-30B",
  "by": "Federal Aviation Administration",
  "year": 2023,
  "url": "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation"
 },
 "ac-4313-1b-ch8": {
  "title": "AC 43.13-1B: Acceptable Methods, Techniques, and Practices, chapter 8, Engines, Fuel, Exhaust, and Propellers",
  "short": "AC 43.13-1B, chapter 8",
  "by": "Federal Aviation Administration, 1998, with Change 1 of 2001",
  "year": 1998,
  "url": "https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_43.13-1B_w-chg1.pdf"
 },
 "lyc-si-1191a": {
  "title": "Service Instruction No. 1191A: Cylinder Compression",
  "short": "Lycoming SI 1191A",
  "by": "Textron Lycoming",
  "year": 1998,
  "url": "https://www.lycoming.com/sites/default/files/attachments/Cylinder%2520Compression.pdf"
 },
 "aopa-valve": {
  "title": "Valve Safety: how a borescope shows a burned exhaust valve",
  "short": "AOPA Air Safety Institute, Valve Safety",
  "by": "AOPA Air Safety Institute, read in 2026",
  "year": 2026,
  "url": "https://www.aopa.org/training-and-safety/air-safety-institute/valve-safety"
 },
 "hpa-ring-gap": {
  "title": "You Should Always Check Motorcycle Piston Ring End Gaps",
  "short": "High Performance Academy, ring end gaps",
  "by": "High Performance Academy, read in 2026",
  "year": 2026,
  "url": "https://www.hpacademy.com/technical-articles/motorcycle-piston-ring-end-gaps-why-you-should-always-check-them/"
 },
 "lyc-break-in": {
  "title": "Hard Facts About Engine Break-In",
  "short": "Lycoming, Hard Facts About Engine Break-In",
  "by": "Lycoming Engines, read in 2026",
  "year": 2026,
  "url": "https://www.lycoming.com/node/126450"
 },
 "cfr43-2": {
  "title": "14 CFR 43.2: Records of overhaul and rebuilding",
  "short": "14 CFR 43.2",
  "by": "FAA",
  "year": 2026,
  "url": "https://www.law.cornell.edu/cfr/text/14/43.2"
 },
 "nasa-burner": {
  "title": "Combustor or burner",
  "short": "NASA Glenn, burner",
  "by": "NASA Glenn Research Center",
  "year": 2021,
  "url": "https://www.grc.nasa.gov/www/K-12/BGP/burner.html"
 },
 "navy-14008-blades": {
  "title": "Aviation Machinist’s Mate 3 & 2, NAVEDTRA 14008: Impulse and reaction blades",
  "short": "NAVEDTRA 14008, blades",
  "by": "US Navy, Naval Education and Training Command",
  "url": "https://navyaviation.tpub.com/14008/Figure-1-33-Impulse-And-Reaction-Blades-30.html"
 },
 "nasa-turboprop": {
  "title": "Turboprop engine",
  "short": "NASA Glenn, turboprop",
  "by": "NASA Glenn Research Center",
  "year": 2021,
  "url": "https://www.grc.nasa.gov/www/K-12/airplane/aturbp.html"
 },
 "cfr-14-33-70": {
  "title": "14 CFR 33.70, Engine life-limited parts",
  "short": "14 CFR 33.70",
  "by": "Federal Aviation Administration, Code of Federal Regulations",
  "year": 2026,
  "url": "https://www.law.cornell.edu/cfr/text/14/33.70"
 },
 "ntsb-dca23la109": {
  "title": "Aviation Investigation Final Report DCA23LA109",
  "short": "NTSB DCA23LA109",
  "by": "National Transportation Safety Board",
  "url": "https://data.ntsb.gov/carol-repgen/api/Aviation/ReportMain/GenerateNewestReport/106517/pdf"
 },
 "nasa-brayton": {
  "title": "Ideal Brayton cycle",
  "short": "NASA, Brayton cycle",
  "by": "NASA Glenn Research Center",
  "url": "https://www.grc.nasa.gov/www/k-12/BGP/brayton.html"
 },
 "aopa-wash-2017": {
  "title": "Clean Cores: How compressor washes and rinses restore power and fight corrosion",
  "short": "AOPA Pilot, May 2017",
  "by": "Aircraft Owners and Pilots Association",
  "year": 2017,
  "url": "https://aopa.org/news-and-media/all-news/2017/may/pilot/turbine-compressor-washes"
 },
 "cfr-14-39": {
  "title": "14 CFR part 39: Airworthiness Directives",
  "short": "14 CFR 39",
  "by": "Federal Aviation Administration, Code of Federal Regulations",
  "year": 2024,
  "url": "https://www.law.cornell.edu/cfr/text/14/part-39"
 },
 "ac-43-9c": {
  "title": "AC 43-9C with Change 2: Maintenance Records",
  "short": "AC 43-9C",
  "by": "Federal Aviation Administration",
  "year": 2018,
  "url": "https://www.faasafety.gov/files/events/NM/NM07/2024/NM07133820/AC_43-9C_CHG_2_MX_Records.pdf"
 },
 "cfr-14-91-417": {
  "title": "14 CFR 91.417, Maintenance records",
  "short": "14 CFR 91.417",
  "by": "Federal Aviation Administration, Code of Federal Regulations",
  "year": 2024,
  "url": "https://www.law.cornell.edu/cfr/text/14/91.417"
 },
 "lyc-si1241c": {
  "title": "Service Instruction 1241C: Pre-oiling engine prior to initial start",
  "short": "Lycoming SI 1241C",
  "by": "Textron Lycoming",
  "year": 1997,
  "url": "https://lycoming.com/node/126707"
 },
 "cfr-14-43-app-d": {
  "title": "14 CFR Part 43, Appendix D: Scope of annual and 100-hour inspections",
  "short": "14 CFR 43, Appendix D",
  "by": "Federal Aviation Administration, Code of Federal Regulations",
  "year": 2024,
  "url": "https://www.law.cornell.edu/cfr/text/14/appendix-D_to_part_43"
 },
 "cfr-14-43-11": {
  "title": "14 CFR 43.11, Records for inspections",
  "short": "14 CFR 43.11",
  "by": "Federal Aviation Administration, Code of Federal Regulations",
  "year": 2024,
  "url": "https://www.law.cornell.edu/cfr/text/14/43.11"
 },
 "avweb-map": {
  "title": "Pelican’s Perch 15: Manifold pressure sucks!",
  "short": "AVweb, manifold pressure",
  "by": "AVweb",
  "url": "https://avweb.com/features_old/pelicans-perch-15Manifold-Pressure-Sucks!/"
 },
 "faa-h-8083-31b": {
  "title": "FAA-H-8083-31B: Aviation Maintenance Technician Handbook, Airframe",
  "short": "FAA-H-8083-31B",
  "by": "Federal Aviation Administration",
  "year": 2023,
  "url": "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation"
 },
 "kuphaldt-liii": {
  "title": "Lessons In Industrial Instrumentation, version 2.33",
  "short": "Kuphaldt, Industrial Instrumentation",
  "by": "Tony R. Kuphaldt, 2024, CC BY 4.0",
  "year": 2024,
  "url": "https://www.ibiblio.org/kuphaldt/socratic/sinst/book/liii.pdf"
 },
 "jpi-faq": {
  "title": "Questions about CHT and EGT probes",
  "short": "J.P. Instruments, probe questions",
  "by": "J.P. Instruments",
  "url": "https://jpinstruments.com/FAQCategory/cht"
 },
 "faast-4583": {
  "title": "FAASTeam notice NOTC4583: Tacky Tachs, a maintenance safety tip",
  "short": "FAASTeam NOTC4583",
  "by": "FAA Safety Team, April 18",
  "year": 2014,
  "url": "https://www.faasafety.gov/SPANS/noticeView.aspx?nid=4583"
 },
 "saib-ne-08-21": {
  "title": "Special Airworthiness Information Bulletin NE-08-21: Propeller RPM restrictions and placards",
  "short": "FAA SAIB NE-08-21",
  "by": "Federal Aviation Administration, May 14",
  "year": 2008,
  "url": "https://hartzellprop.com/FAA/NE-08-21.pdf"
 },
 "cfr-14-65-81": {
  "title": "14 CFR 65.81, General privileges and limitations",
  "short": "14 CFR 65.81",
  "by": "Federal Aviation Administration, Code of Federal Regulations",
  "year": 2026,
  "url": "https://www.law.cornell.edu/cfr/text/14/65.81"
 },
 "ac-20-135": {
  "title": "AC 20-135: Powerplant installation and propulsion system component fire protection test methods, standards, and criteria (1990; replaced by AC 20-135A in 2025)",
  "short": "AC 20-135 (1990)",
  "by": "Federal Aviation Administration",
  "year": 1990,
  "url": "https://rosap.ntl.bts.gov/view/dot/70918"
 },
 "tm-55-1520-240": {
  "title": "TM 55-1520-240-23-10: CH-47D helicopter maintenance, engine fire extinguisher and cartridge tasks",
  "short": "TM 55-1520-240-23-10",
  "by": "U.S. Army",
  "url": "https://chinookhelicopters.tpub.com/TM-55-1520-240-23-10/css/TM-55-1520-240-23-10_84.htm"
 },
 "ad-97-04-15": {
  "title": "Airworthiness Directive 97-04-15: Pacific Scientific fire extinguisher bottle cartridges",
  "short": "AD 97-04-15",
  "by": "Federal Aviation Administration",
  "year": 1997,
  "url": "https://www.govinfo.gov/content/pkg/FR-1997-02-20/html/97-4102.htm"
 },
 "cfr-14-43-9": {
  "title": "14 CFR 43.9, Content, form, and disposition of maintenance records",
  "short": "14 CFR 43.9",
  "by": "Federal Aviation Administration, Code of Federal Regulations",
  "year": 2024,
  "url": "https://www.law.cornell.edu/cfr/text/14/43.9"
 },
 "hartzell-starters": {
  "title": "Troubleshooting: starters",
  "short": "Hartzell, starter troubleshooting",
  "by": "Hartzell Aviation",
  "url": "https://hartzellaviation.com/support-center/troubleshooting/starters"
 },
 "hartzell-st1005": {
  "title": "ST1005: Aircraft Starter Maintenance Manual",
  "short": "Hartzell ST1005",
  "by": "Hartzell Engine Technologies",
  "year": 2022,
  "url": "https://hartzellaviation.com/wp-content/uploads/ST1005-Rev.-New-1.pdf"
 },
 "ac-43-13-1b": {
  "title": "AC 43.13-1B: Acceptable methods, techniques, and practices, aircraft inspection and repair",
  "short": "AC 43.13-1B",
  "by": "Federal Aviation Administration, 1998, with Change 1 of 2001",
  "year": 1998,
  "url": "https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_43.13-1B_w-chg1.pdf"
 },
 "planepower-pp2013": {
  "title": "PP2013: Alternator Maintenance Manual",
  "short": "PlanePower PP2013",
  "by": "Hartzell Engine Technologies",
  "year": 2025,
  "url": "https://planepower.aero/wp-content/uploads/2025/05/MANUAL-PP2013_NEW-1.pdf"
 },
 "faa-h-8083-25c": {
  "title": "FAA-H-8083-25C: Pilot’s Handbook of Aeronautical Knowledge",
  "short": "FAA-H-8083-25C",
  "by": "Federal Aviation Administration",
  "year": 2023,
  "url": "https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak"
 },
 "lyc-ssp475": {
  "title": "SSP-475: Reciprocating engine trouble shooting guide",
  "short": "Lycoming SSP-475",
  "by": "Lycoming Engines",
  "year": 2006,
  "url": "https://www.lycoming.com/sites/default/files/attachments/SSP-475.pdf"
 },
 "lyc-sb480f": {
  "title": "Service Bulletin 480F: Oil servicing, metallic solids identification after oil servicing, and associated corrective action",
  "short": "Lycoming SB 480F",
  "by": "Lycoming Engines",
  "year": 2017,
  "url": "https://www.lycoming.com/node/126896"
 },
 "lyc-si1014n": {
  "title": "Service Instruction 1014N: Lubricating oil recommendations (a newer revision, 1014P, exists)",
  "short": "Lycoming SI 1014N",
  "by": "Lycoming Engines",
  "year": 2020,
  "url": "https://pceonline.com/wp-content/uploads/2023/05/SI1014N-Lubricating-Oil-Recommendations.pdf"
 },
 "cfr-14-33-39": {
  "title": "14 CFR 33.39, Lubrication system",
  "short": "14 CFR 33.39",
  "by": "Federal Aviation Administration, Code of Federal Regulations",
  "year": 2026,
  "url": "https://www.law.cornell.edu/cfr/text/14/33.39"
 },
 "champion-slick-sheet": {
  "title": "Slick magneto technical sheet",
  "short": "Champion Slick sheet",
  "by": "Champion Aerospace",
  "year": 2022,
  "url": "https://www.championaerospace.com/wp-content/uploads/2022/07/Magnetos2.pdf"
 },
 "aopa-magcheck-2002": {
  "title": "The Magneto Check",
  "short": "AOPA, The Magneto Check",
  "by": "Earl C. Downs, AOPA Flight Training",
  "year": 2002,
  "url": "https://www.aopa.org/news-and-media/all-news/2002/january/flight-training-magazine/the-magneto-check"
 },
 "tempest-tip-0213": {
  "title": "Tech-Tip 0213: The right way to check spark plug resistors",
  "short": "Tempest Tech-Tip 0213",
  "by": "Tempest",
  "year": 2013,
  "url": "https://aeroaccessories.com/wp-content/uploads/2019/01/The-Right-Way-to-Check-Spark-Plug-Resistors-0213.pdf"
 },
 "tempest-1710a": {
  "title": "1710A: Aviation Spark Plugs, Installation and Maintenance Manual Guidance, revision E",
  "short": "Tempest 1710A",
  "by": "Aero Accessories",
  "year": 2020,
  "url": "https://aeroaccessories.com/wp-content/uploads/2020/12/1710A_Rev-E.pdf"
 },
 "lycoming-ssp-475": {
  "title": "Reciprocating Engine Trouble Shooting Guide, SSP-475",
  "short": "Lycoming SSP-475",
  "by": "Lycoming Engines",
  "year": 2006,
  "url": "https://www.lycoming.com/sites/default/files/attachments/SSP-475.pdf"
 },
 "lycoming-nozzles": {
  "title": "Improved fuel injector nozzles",
  "short": "Lycoming, Nozzles",
  "by": "Lycoming Engines",
  "url": "https://www.lycoming.com/node/126498"
 },
 "busch-baffles-2020": {
  "title": "Savvy Maintenance: It’s baffling",
  "short": "Busch, AOPA 2020",
  "by": "Mike Busch, AOPA Pilot, December 2020",
  "year": 2020,
  "url": "https://www.aopa.org/news-and-media/all-news/2020/december/pilot/savvy-maintenance-baffles"
 },
 "aopa-nest-2020": {
  "title": "Training Tip: Nothing but nest",
  "short": "AOPA 2020, nests",
  "by": "Dan Namowitz, AOPA, April 2020",
  "year": 2020,
  "url": "https://www.aopa.org/news-and-media/all-news/2020/april/27/training-tip-nothing-but-nest"
 },
 "lycoming-sudden-cooling": {
  "title": "How to Avoid Sudden Cooling of Your Engine",
  "short": "Lycoming, sudden cooling",
  "by": "Lycoming Engines",
  "url": "https://www.lycoming.com/node/126466"
 },
 "cfr-14-43": {
  "title": "14 CFR part 43: Maintenance, Preventive Maintenance, Rebuilding, and Alteration",
  "short": "14 CFR 43",
  "by": "Federal Aviation Administration",
  "year": 2024,
  "url": "https://www.law.cornell.edu/cfr/text/14/part-43"
 },
 "army-al0993": {
  "title": "AL0993: Army Aircraft Gas Turbine Engines",
  "short": "Army AL0993",
  "by": "U.S. Army",
  "url": "https://armyaviation.tpub.com/AL0993/Internal-Cooling-And-Pressurization-System-Cont-258.htm"
 },
 "bohling-tfe731": {
  "title": "Troubleshooting TFE 731 Low Performance",
  "short": "Aviation Pros, September 2000",
  "by": "Craig Bohling, Aviation Pros",
  "year": 2000,
  "url": "https://www.aviationpros.com/home/article/10388528/troubleshooting-tfe-731-low-performance"
 },
 "cfr-14-25-1438": {
  "title": "14 CFR 25.1438, Pressurization and pneumatic systems",
  "short": "14 CFR 25.1438",
  "by": "Federal Aviation Administration, Code of Federal Regulations",
  "year": 2026,
  "url": "https://www.law.cornell.edu/cfr/text/14/25.1438"
 },
 "navy-14008": {
  "title": "NAVEDTRA 14008: Aviation Machinist’s Mate 3 and 2",
  "short": "NAVEDTRA 14008",
  "by": "U.S. Navy",
  "url": "https://navyaviation.tpub.com/14008/Figure-1-18-The-Cascade-Effect-20.html"
 },
 "ntsb-wpr17la042": {
  "title": "Aviation investigation final report WPR17LA042",
  "short": "NTSB WPR17LA042",
  "by": "National Transportation Safety Board",
  "url": "https://data.ntsb.gov/carol-repgen/api/Aviation/ReportMain/GenerateNewestReport/94539/pdf"
 },
 "lyc-si1238b": {
  "title": "Service Instruction 1238B: Assembly and torque procedures for V-band couplings",
  "short": "Lycoming SI 1238B",
  "by": "Lycoming Engines",
  "year": 2010,
  "url": "https://www.lycoming.com/sites/default/files/attachments/Assembly%2520and%2520Torque%2520Procedures%2520for%2520V-Band%2520Couplings.pdf"
 },
 "navy-ase2": {
  "title": "Aircrew Survival Equipmentman 2: bleed-air ducting",
  "short": "Navy ASE2",
  "by": "U.S. Navy",
  "url": "https://tpub.com/ase2/61.htm"
 },
 "ad-2026-24-03": {
  "title": "Airworthiness Directive 2026-24-03, pressure regulating shutoff valves",
  "short": "AD 2026-24-03",
  "by": "Federal Aviation Administration",
  "year": 2026,
  "url": "https://public-inspection.federalregister.gov/2026-23970.pdf"
 },
 "ifalpa-fumes-2018": {
  "title": "Position paper 18HUPBL03: Cabin fumes",
  "short": "IFALPA, Cabin fumes",
  "by": "International Federation of Air Line Pilots’ Associations",
  "year": 2018,
  "url": "https://www.ifalpa.org/media/3141/18hupbl03-cabin-fumes.pdf"
 },
 "ntsb-sa-070": {
  "title": "Safety Alert 070: Mechanics: Prevent Carbon Monoxide Poisoning",
  "short": "NTSB SA-070",
  "by": "National Transportation Safety Board",
  "year": 2017,
  "url": "https://www.ntsb.gov/Advocacy/safety-alerts/Documents/SA-070.pdf"
 },
 "faa-ac-43-13-1b": {
  "title": "AC 43.13-1B: Acceptable Methods, Techniques, and Practices, Aircraft Inspection and Repair",
  "short": "AC 43.13-1B",
  "by": "Federal Aviation Administration, 1998, Change 1 2001",
  "year": 1998,
  "url": "https://www.faa.gov/documentLibrary/media/Advisory_Circular/AC_43.13-1B_w-chg1.pdf"
 },
 "gauntt-turbo-2016": {
  "title": "Turbocharger Troubleshooting 101",
  "short": "Gauntt 2016",
  "by": "Tim Gauntt, Hartzell Engine Technologies, in AviationPros",
  "year": 2016,
  "url": "https://www.aviationpros.com/engines-components/aircraft-airframe-accessories/article/12212025/turbocharger-troubleshooting-101"
 }
};
export const Q=[
{"a":"reciprocating","q":"Oil has collected in a lower cylinder of a radial engine. How do you clear it?","o":["Take out a spark plug and turn it in the normal direction","Turn the propeller backward by hand until it moves freely again","Use the starter until it gives way"],"c":0,"not":["","Backward, the liquid goes into the intake pipe and returns at the start.","Liquid does not squeeze. The starter can bend a connecting rod."],"why":"With one plug out, the piston pushes the liquid out through the hole. Turn the propeller in its normal direction.","src":[["faa-h-8083-32b","chapter 10, Hydraulic Lock"]],"lesson":"piston"},
{"a":"reciprocating","q":"Too much oil gets past the oil control ring. What builds up in the cylinder?","o":["Water","Carbon","Rust"],"c":1,"not":["Oil and heat are in there. What is left when oil burns?","","Rust needs water and time. What does burned oil leave behind?"],"why":"Burned oil leaves carbon. It can make rings stick, foul a spark plug, and form hot spots that light the mixture too soon.","src":[["faa-h-8083-32b","chapter 1, Oil Control Rings"]],"lesson":"piston"},
{"a":"reciprocating","q":"You look into a cylinder. Both valves are closed and the piston moves outward, away from the crankshaft. Which stroke is it?","o":["Exhaust","Power","Compression"],"c":2,"not":["The piston moves outward there too, but which valve would be open?","Both valves are closed there too. Which way does the piston go when the fire pushes it?",""],"why":"Closed valves and a piston on its way out: the mixture has nowhere to go, so it gets squeezed.","src":[["faa-h-8083-32b","chapter 1, Compression Stroke"]],"lesson":"piston"},
{"a":"reciprocating","q":"A six-cylinder engine turns two full turns. How many times does it fire?","o":["6","3","12"],"c":0,"not":["","That is one turn. How many cylinders fire in a full cycle of two turns?","Each cylinder fires once in two turns, not twice. So how many in all?"],"why":"Every cylinder fires once in 720 degrees. Six cylinders, six firings.","src":[["faa-h-8083-32b","chapter 1, Four-Stroke Cycle"]],"lesson":"piston"},
{"a":"reciprocating","q":"The spark of an engine is set too early. What can it cause at takeoff power?","o":["A cooler engine","Detonation and a loss of power","More power than the maker planned"],"c":1,"not":["The fire pushes against a rising piston. Does that make things cooler?","","The push comes while the piston still moves outward. Does that help the propeller?"],"why":"Early fire adds pressure while the piston still squeezes. The rest of the mixture gets too hot and can explode.","src":[["faa-h-8083-32b","chapter 10, Power Check; Detonation"]],"lesson":"piston"},
{"a":"reciprocating","q":"On another engine the intake valve opens 15 degrees before top center, and the exhaust valve closes 25 degrees after it. How long is the overlap?","o":["10 degrees","25 degrees","40 degrees"],"c":2,"not":["You took one from the other. Are both valves open before top center, after it, or on both sides?","That is only the part after top center. What about the part before it?",""],"why":"Both are open from 15 degrees before to 25 degrees after. 15 + 25 = 40.","src":[["faa-h-8083-32b","chapter 1, Valve Operating Mechanism"]],"lesson":"piston"},
{"a":"reciprocating","q":"The crankshaft turns at 2,400 rpm. How many times a minute does one intake valve open?","o":["1,200","2,400","4,800"],"c":0,"not":["","That is the crankshaft. How fast is the camshaft?","Does the camshaft turn faster or slower than the crankshaft?"],"why":"The camshaft makes 1,200 turns, and each turn opens the valve once.","src":[["faa-h-8083-32b","chapter 1, Camshaft; Four-Stroke Cycle"]],"lesson":"piston"},
{"a":"reciprocating","q":"Why does each valve have two springs, one inside the other?","o":["Two springs weigh less than one","They bounce less at some speeds, and one can hold if the other breaks","One opens the valve and the other closes it"],"c":1,"not":["Is weight the danger here? What happens to a spring that is shaken at just the right speed?","","What opens the valve? Look at the rocker arm."],"why":"One spring alone can start to surge at certain speeds. Two different springs calm each other, and there is a spare.","src":[["faa-h-8083-32b","chapter 1, Valve Springs"]],"lesson":"piston"},
{"a":"reciprocating","q":"Another engine has the firing order 1-4-2-3. No. 3 has just fired. Which one is next?","o":["No. 4","No. 2","No. 1"],"c":2,"not":["Four comes after three when you count. What comes after 3 in this order?","No. 2 fires just before No. 3. What comes when the list is at its end?",""],"why":"The list starts over. After the last number comes the first: No. 1.","src":[["faa-h-8083-32b","chapter 1, Firing Order"]],"lesson":"piston"},
{"a":"reciprocating","q":"One cylinder sweeps 60 cubic inches. The engine has six. What is its displacement?","o":["360 cubic inches","60 cubic inches","3,600 cubic inches"],"c":0,"not":["","That is one cylinder. How many are there?","That is 60 times 60. How many cylinders are there?"],"why":"6 × 60 = 360 cubic inches.","src":[["faa-h-8083-32b","chapter 1, Piston Displacement"]],"lesson":"piston"},
{"a":"reciprocating","q":"A cylinder holds 100 cubic inches at the bottom and 10 at the top. What is its compression ratio?","o":["9 to 1","10 to 1","90 to 1"],"c":1,"not":["You used the swept space, 90. Does the ratio use the swept space or the whole space at the bottom?","","90 is what the piston sweeps. What do you divide by what?"],"why":"100 ÷ 10 = 10 to 1. Use the whole space at the bottom, not only what the piston sweeps.","src":[["faa-h-8083-30b","p. 3-8, Aviation Applications"]],"lesson":"piston"},
{"a":"reciprocating","q":"The scale reads the same, but the speed drops from 2,500 to 1,250 rpm. What happens to the power?","o":["It stays the same","It doubles","It drops to half"],"c":2,"not":["The twist stays the same. What about the number of turns?","Power is twist times speed. Which of them changed, and which way?",""],"why":"Half the turns in a minute with the same twist is half the power.","src":[["faa-h-8083-32b","chapter 1, Brake Horsepower"]],"lesson":"piston"},
{"a":"reciprocating","q":"At idle, the key goes to OFF for a moment. The engine keeps running. What does it tell you?","o":["A magneto is not grounded and stays live","The engine is in good health","The battery is full"],"c":0,"not":["","What should happen to the sparks when the key is on OFF?","A magneto makes its own electricity. Does the battery matter for it?"],"why":"With the key on OFF, no magneto may spark. If the engine runs on, a ground wire is open, and the propeller is dangerous.","src":[["faa-h-8083-32b","chapter 4, Ignition Switch Check"]],"lesson":"piston"},
{"a":"reciprocating","q":"A piece of carbon glows and lights the mixture before the plug fires. What is this called?","o":["Detonation","Preignition","Valve overlap"],"c":1,"not":["That one comes after the spark. When did this fire start?","","That is about two open valves. What does \"pre\" tell you?"],"why":"Preignition means that the mixture is lit before the timed spark. The cause is a hot spot.","src":[["faa-h-8083-32b","chapter 10, Pre-Ignition"]],"lesson":"piston"},
{"a":"reciprocating","q":"You turned past top center. What does the FAA text tell you to do?","o":["Pull it back a few degrees","Open the air to 80 psi to center it","Back up at least half a turn and come up again"],"c":2,"not":["The valve parts have free play, and the rings may have shifted. Does a small nudge take care of that?","What does 80 psi do to a piston that is off center?",""],"why":"Coming up again in the normal direction takes out the free play and seats the rings.","src":[["ac-4313-1b-ch8","8-14b(5)(g)"]],"lesson":"cylinders"},
{"a":"reciprocating","q":"Both gauges read exactly 80 with the air valve open. What does it mean?","o":["No air is leaking out of the cylinder","The cylinder leaks badly","The regulator is broken"],"c":0,"not":["","If air leaked, it would flow through the hole. What would happen to the second gauge?","The supply shows the pressure you set. Why should that be a fault?"],"why":"No flow through the hole, so no pressure is lost there. A perfect cylinder would look like this.","src":[["ac-4313-1b-ch8","8-14b(4)"],["faa-h-8083-32b","chapter 10, Differential Pressure Tester"]],"lesson":"cylinders"},
{"a":"reciprocating","q":"A four-cylinder engine reads 76, 75, 61 and 77 over 80. What stands out?","o":["All four are the same","One cylinder is about 15 psi below the others","The engine has no problem, because all are above 60"],"c":1,"not":["Compare the third number with the rest. How far apart are they?","","Above 60 is one test. What about the difference between cylinders?"],"why":"Compare the cylinders with each other. A gap of 10 to 15 psi needs an investigation under the Lycoming instruction.","src":[["lyc-si-1191a","page 2, 3a"]],"lesson":"cylinders"},
{"a":"reciprocating","q":"You open the oil filler during the test, and air rushes out of it. What leaks?","o":["The intake valve","The exhaust valve","The piston rings"],"c":2,"not":["That air would come out at the air filter. How does air get into the crankcase?","That air would come out of the exhaust pipe. How does air get into the crankcase?",""],"why":"The crankcase lies below the piston. Air gets there only past the rings, or through a hole in the piston.","src":[["ac-4313-1b-ch8","8-14"],["lyc-si-1191a","page 2, 3d"]],"lesson":"cylinders"},
{"a":"reciprocating","q":"You replace a burned valve but leave a badly worn guide in the head. What is likely?","o":["The new valve lands crooked and burns too","The new valve cleans the guide","Nothing. The guide only holds oil"],"c":0,"not":["","The valve slides in the guide. Can it fill up worn metal?","What keeps the valve centered over its seat?"],"why":"The guide centers the valve. If the valve lands crooked, a part of its edge does not seal and does not cool.","src":[["aopa-valve","causes"],["faa-h-8083-32b","chapter 10, Refacing Valve Seats"]],"lesson":"cylinders"},
{"a":"reciprocating","q":"You find one hold-down cap screw broken. What about the others on this cylinder?","o":["Keep them if they look good","Replace all of them","Turn them a little tighter"],"c":1,"not":["They carried the load of the broken one. Can you see if they were stretched?","","They may already be overstretched. Does more load help?"],"why":"The others took over its load and may be seriously weakened, even if they look fine.","src":[["faa-h-8083-32b","chapter 10, Cylinder Removal"]],"lesson":"cylinders"},
{"a":"reciprocating","q":"You want to check a steel barrel and an aluminum head for cracks. Which method works on both?","o":["Magnetic powder","Tapping with a coin","Dye penetrant"],"c":2,"not":["Does aluminum stick to a magnet?","Would you trust your ear with a hair-thin crack?",""],"why":"Dye works on any metal that is not porous. Magnetic powder needs a magnetic metal such as steel.","src":[["faa-h-8083-32b","chapter 10, Dye Penetrant Inspection; Magnetic Particle Inspection"]],"lesson":"cylinders"},
{"a":"reciprocating","q":"A bore was 5.000 when new. The manual allows an oversize of 0.010. To what size is it ground?","o":["5.010 inches","4.990 inches","5.100 inches"],"c":0,"not":["","Grinding takes metal off the wall. Does the hole get smaller?","Look at the place of the 1. Is that ten thousandths or a tenth?"],"why":"5.000 + 0.010 = 5.010 inches. A matching oversize piston and rings go with it.","src":[["faa-h-8083-32b","chapter 10, Cylinder Grinding & Honing"]],"lesson":"cylinders"},
{"a":"reciprocating","q":"A cold barrel measures 0.006 inch narrower at the head end. What do you do first?","o":["Reject it for taper","Look up whether it was made with choke","Hone it straight"],"c":1,"not":["Wear makes that end wider, not narrower. Could somebody have made it like this?","","If it was made like this on purpose, what would honing do?"],"why":"Narrow at the top is how many cylinders are made. The manual says how much there should be.","src":[["faa-h-8083-32b","chapter 10, Cylinder Barrel"]],"lesson":"cylinders"},
{"a":"reciprocating","q":"A ring gap is far too small. The engine gets hot. What happens?","o":["The gap grows larger","The ring falls out of its groove","The ends touch and the ring jams against the wall"],"c":2,"not":["Heat makes the ring longer. Which way do its ends move?","The barrel holds it in. Where do the ends go when the ring gets longer?",""],"why":"With no room left, the ring is forced outward. It scores the wall and can break.","src":[["hpa-ring-gap","gap too small"]],"lesson":"cylinders"},
{"a":"reciprocating","q":"An owner flies a fresh cylinder at 45 percent power to be gentle. What may happen?","o":["The wall glazes and oil use stays high","The rings seat faster","The choke disappears"],"c":0,"not":["","What presses the rings against the wall? Is there more of it at low power?","Choke is the shape of the barrel. What forms on the wall when oil bakes?"],"why":"Too little gas pressure, so the rings do not wear in. Oil bakes onto the wall.","src":[["lyc-break-in","low power settings"]],"lesson":"cylinders"},
{"a":"reciprocating","q":"A cylinder was cleaned and painted, but not taken apart or tested. May the record say \"overhauled\"?","o":["Yes, if it looks like new","No, it must be taken apart, inspected and tested","Yes, if the owner agrees"],"c":1,"not":["Can paint show you the size of the bore?","","Can an owner change what a federal rule says?"],"why":"The word has a fixed meaning in 14 CFR 43.2.","src":[["cfr43-2","paragraph (a)"]],"lesson":"cylinders"},
{"a":"turbine","q":"An engine turns the rotor of a helicopter. Hardly any thrust comes out of its exhaust. What kind is it?","o":["Turbofan","Turbojet with a long exhaust pipe","Turboshaft"],"c":2,"not":["Where would its fan be?","A turbojet lives from the thrust of its exhaust. Does this one?",""],"why":"A turboshaft puts its energy into a shaft. In a helicopter the shaft drives the transmission of the rotor.","src":[["faa-h-8083-32b","chapter 1, Turboshaft"]],"lesson":"turbine-types"},
{"a":"turbine","q":"What stays nearly the same in the burner of a jet while the fuel burns?","o":["The pressure","The temperature","The space that the gas takes up"],"c":0,"not":["","The fire adds heat. What does that do to the temperature?","Hot gas grows. Can it stay the same size?"],"why":"The burner is open at the back, so the gas can grow and flow on. The pressure even falls a little.","src":[["faa-h-8083-32b","chapter 1, Turbine Engine Operating Principles"],["nasa-burner","pressure in the burner"]],"lesson":"turbine-types"},
{"a":"turbine","q":"Why does the engine slow the air down in front of the burner?","o":["So that the air gets cooler","So that the flame stays lit","To save the compressor blades from wear"],"c":1,"not":["Does the temperature fall in the diffuser?","","The compressor lies before it. What comes next?"],"why":"Fast air would carry the flame away. The diffuser slows the air and also raises its pressure.","src":[["faa-h-8083-32b","chapter 1, Diffuser; Combustion Section"]],"lesson":"turbine-types"},
{"a":"turbine","q":"Two axial stages each give 1.25 to 1. What do they give together?","o":["2.5 to 1","1.25 to 1","About 1.56 to 1"],"c":2,"not":["Do you add or multiply? The second stage works on air that is already squeezed.","Does the second stage do nothing?",""],"why":"1.25 × 1.25 = 1.56. Stages multiply.","src":[["faa-h-8083-32b","chapter 1, Axial-Flow Compressors"]],"lesson":"turbine-types"},
{"a":"turbine","q":"On a windy ramp the fan of a parked engine turns slowly. The core stands still. What do you think?","o":["Normal for two spools","The core is stuck","The shaft between the two has broken"],"c":0,"not":["","Is there anything that should turn the core?","Was there ever a shaft that joins the two?"],"why":"Wind on the fan turns the low spool. Nothing solid connects it to the high spool.","src":[["faa-h-8083-32b","chapter 1, Axial-Flow Compressors"]],"lesson":"turbine-types"},
{"a":"turbine","q":"What does the secondary air do?","o":["It feeds the flame at the fuel nozzle","It cools the liner and the hot gas","It turns the starter"],"c":1,"not":["That air has another name. Which one?","","Is the starter in the burner?"],"why":"Secondary air flows around the liner, comes in through the holes and makes the gas cool enough for the turbine.","src":[["faa-h-8083-32b","chapter 1, Combustion Section"]],"lesson":"turbine-types"},
{"a":"turbine","q":"Which part of a turbine blade works mostly by impulse in most airplane engines?","o":["The tip","Both ends the same","The root"],"c":2,"not":["At the tip the cut looks like a wing. Which way of working is that?","Look at the card of the right blade again. Are the two cuts the same?",""],"why":"The root is shaped like a bucket, and the gas pushes by impulse. Toward the tip the blade becomes a wing.","src":[["faa-h-8083-32b","chapter 1, Turbine Section"],["navy-14008-blades","impulse and reaction blades"]],"lesson":"turbine-types"},
{"a":"turbine","q":"An engine moves twice as much air and adds half as much speed. What happens to the thrust?","o":["It stays the same","It doubles","It is only half as big"],"c":0,"not":["","Twice the air alone would do that. What does half the speed do?","Half the speed alone would do that. What does twice the air do?"],"why":"2 × ½ = 1. The thrust is the same, but the engine with more air burns less fuel for it.","src":[["faa-h-8083-32b","chapter 1, Thrust"]],"lesson":"turbine-types"},
{"a":"turbine","q":"The same runway, the same engine. Which morning gives more thrust?","o":["80 °F","20 °F","Both the same, because the height is the same"],"c":1,"not":["Is warm air heavier or lighter than cold air?","","Height is one thing. What else makes air thin?"],"why":"Cold air is dense. The engine gets more pounds of air each second.","src":[["faa-h-8083-32b","chapter 1, Gas Turbine Engine Performance"]],"lesson":"turbine-types"},
{"a":"turbine","q":"You turn the propeller by hand. The compressor turns too. Which engine is it?","o":["Free turbine","It could be both, it depends on the oil","Fixed shaft"],"c":2,"not":["What connects the two parts in a free turbine engine? Is it solid?","Can oil join two shafts that do not touch?",""],"why":"With a fixed shaft everything is joined. In a free turbine engine only the gas joins the two parts.","src":[["faa-h-8083-32b","chapter 1, Turboprop"]],"lesson":"turbine-types"},
{"a":"turbine","q":"A cargo airplane flies slowly and lands on short strips. What drives it best?","o":["A turboprop","A turbojet with an afterburner","An APU"],"c":0,"not":["","It is made for very fast flight. How does it do at low speed?","Does an APU push an airplane?"],"why":"A propeller gives a lot of thrust at low speed. NASA names low-speed cargo planes as a typical job for a turboprop.","src":[["nasa-turboprop","uses of turboprop engines"]],"lesson":"turbine-types"},
{"a":"turbine","q":"Airplane A flew 10 hours in one long flight. Airplane B flew 10 hours in ten short flights. Whose disk used up more life?","o":["A, because it stayed hot longer","B, because it had 10 cycles","Both the same, 10 hours"],"c":1,"not":["The disk limit counts cycles. How many did A have?","","The hours are the same. What does the limit count?"],"why":"The disk is limited in cycles. One flight is one cycle, so B used ten and A used one.","src":[["cfr-14-33-70","whole section"],["faa-h-8083-32b","chapter 10, Turbine Engine Calibration and Testing"]],"lesson":"turbine-types"},
{"a":"turbine","q":"The engine is at idle. You see no blast on the ground, and it is not very loud. Is it safe to walk past the inlet?","o":["Yes, idle has no danger area","Yes, if you walk fast and stay low","No. It pulls at idle too"],"c":2,"not":["What did the maker’s drawing show for idle?","Would the air wait for you?",""],"why":"An inlet has a danger area at idle too, and you cannot see it.","src":[["ntsb-dca23la109","inlet hazard area at idle"]],"lesson":"turbine-types"},
{"a":"turbine","q":"The first turbine loses some of its power. Which part slows down first?","o":["The compressor","The fan","The exhaust cone"],"c":0,"not":["","The fan hangs on the rear turbines. What hangs on the first one?","The cone does not turn. What is on the same shaft as the first turbine?"],"why":"The first turbine and the compressor sit on the same outer shaft.","src":[["faa-h-8083-32b","chapter 1, Axial-Flow Compressor"],["nasa-brayton","turbine work equals compressor work"]],"lesson":"turbine"},
{"a":"turbine","q":"What happens to the temperature in the compressor, before any fuel burns?","o":["It stays the same","It rises","It falls"],"c":1,"not":["The compressor does work on the air. Where does that work go?","","Feel a hand pump after you fill a tire. Warm or cold?"],"why":"Squeezing puts work into the air, and the air gets hotter. No fire is needed for that.","src":[["nasa-brayton","compressor, station 2 to 3"]],"lesson":"turbine"},
{"a":"turbine","q":"An engine sends 270 lb/s around the core and 30 lb/s through it. What is the bypass ratio?","o":["240 to 1","10 to 1","9 to 1"],"c":2,"not":["You took one from the other. A ratio asks: how many times bigger?","That is all the air divided by the core. Take only the air around it.",""],"why":"270 divided by 30 is 9.","src":[["faa-h-8083-32b","chapter 1, Turbofan"]],"lesson":"turbine"},
{"a":"turbine","q":"Fuel is on for 15 seconds, and EGT has not moved. What now?","o":["Fuel off, and keep turning to blow it out","Give it more fuel","Wait another 15 seconds"],"c":0,"not":["","There is fuel inside already. What happens when all of it lights at once?","The fuel keeps collecting. What will it do when it lights?"],"why":"No light, no more fuel. The turning core clears out what has collected.","src":[["faa-h-8083-32b","chapter 10, Turbine Engine Operation; Hot Start"]],"lesson":"turbine"},
{"a":"turbine","q":"EGT went 100 °F over the limit for 3 seconds. Now everything looks normal. What do you do?","o":["Fly, it was short","Write it down and do what the manual asks for","Start once more to see if it happens again"],"c":1,"not":["Can you see from outside what the blades went through?","","A second hot start on blades that may be damaged?"],"why":"Heat damage hides inside. A few degrees too much already shorten the life of the parts. The manual decides what to inspect.","src":[["faa-h-8083-32b","chapter 10, Hot Start; Turbine Engine Calibration and Testing; Turbine Blade Inspection"]],"lesson":"turbine"},
{"a":"turbine","q":"Which pair of numbers makes a hung start?","o":["N2 at idle, and no oil pressure","N2 at zero, and no EGT","N2 far below idle, and there is fire"],"c":2,"not":["That is a bad problem of another kind. Did the core reach its speed?","Then nothing has started at all. What does hung mean?",""],"why":"The engine lights, but it does not speed up to idle. That is the definition in the handbook.","src":[["faa-h-8083-32b","chapter 10, Hung Start"]],"lesson":"turbine"},
{"a":"turbine","q":"The pilot had to stop the engine right after high power. An hour later the core will not turn by hand. What do you do?","o":["Wait until it has cooled, then try again by hand","Use the starter to break it free","Hit the case with a soft hammer"],"c":0,"not":["","The starter is strong. What would it do to blades that touch the case?","What do you know about the gap after a hammer blow?"],"why":"When the wheels have cooled, they shrink too, and the rotor comes free. Force would break the tips.","src":[["faa-h-8083-32b","chapter 10, Engine Shutdown"]],"lesson":"turbine"},
{"a":"turbine","q":"You find a dark line on blade 9. You move the light, and the line moves too. What is it?","o":["A crack that is growing","A shadow","A cooling hole"],"c":1,"not":["Would a crack walk across the blade when only the light moves?","","Is a hole a line? And would it move?"],"why":"A real crack stays at its place on the blade. Change the angle of the light before you decide.","src":[["faa-h-8083-30b","chapter 10, Surface Cracks; Borescope"]],"lesson":"turbine"},
{"a":"turbine","q":"Two dents are the same depth. One is near the tip, one near the root. Which one worries you more?","o":["The one near the tip, it moves faster","Both the same, depth is depth","The one near the root, it carries the whole blade"],"c":2,"not":["Fast, yes. But how much metal pulls on that place?","What hangs on the metal at each place?",""],"why":"Everything farther out pulls on the root. The handbook asks for extreme caution on the inner half.","src":[["faa-h-8083-32b","chapter 10, Inspection and Cleaning"]],"lesson":"turbine"},
{"a":"turbine","q":"You wipe the slivers off, put the plug back, and run the engine 10 minutes. The plug is clean now. Is the engine good?","o":["No, the source has not been found","Yes, it is clean","Yes, if the oil pressure is normal"],"c":0,"not":["","The first slivers came from somewhere. Did that place heal?","Can a bearing lose metal while the pressure is still good?"],"why":"Metal came off a part, and nobody knows which one. It stays on the ground until the source is found.","src":[["faa-h-8083-32b","chapter 6, Magnetic Chip Detectors"]],"lesson":"turbine"},
{"a":"turbine","q":"Why is the last step of a wash an engine run?","o":["To test the starter","To dry the engine","To use up the cleaner"],"c":1,"not":["The starter has already worked. What is still inside?","","The rinse took the cleaner out. What is left after the rinse?"],"why":"Water that stays inside starts corrosion. Heat and air dry it out.","src":[["aopa-wash-2017","how a wash is done"]],"lesson":"turbine"},
{"a":"inspection","q":"The propeller is not on the data sheet, but an STC for it is in the records. What now?","o":["Take it off at once","Ignore it, since a pilot has flown with it","Check that the STC fits this model and that the work follows it"],"c":2,"not":["An STC allows a change. What must you check first?","Does a safe flight prove that the paper is right?",""],"why":"An STC is a permitted change to the type design. It must fit this airplane, and it stays with the records.","src":[["faa-h-8083-30b","chapter 10, Type Certificate Data Sheets"]],"lesson":"engine-inspection"},
{"a":"inspection","q":"A shop has replaced the case bolts with stronger ones. Does the AD for case bolts still apply?","o":["Yes, the AD applies to the engine it names","No, the old bolts are gone","Only if the owner wants it"],"c":0,"not":["","What does the law say about a product that was changed?","Is an AD a matter of choice?"],"why":"A change does not take the engine out of the AD. If the change makes the AD steps impossible, you ask the FAA for another method.","src":[["cfr-14-39","39.15 and 39.17"]],"lesson":"engine-inspection"},
{"a":"inspection","q":"The maker writes MANDATORY on a service bulletin. No AD names it. The airplane is flown privately. Is it law?","o":["Yes, the maker makes the rules","No, but read it and take it seriously","Yes, because of the word"],"c":1,"not":["Who writes ADs?","","Who gives that word the force of law?"],"why":"The FAA handbook says service bulletins are not required unless an AD or the inspection program calls for them. They still are good information.","src":[["faa-h-8083-30b","chapter 2, Service Bulletins"]],"lesson":"engine-inspection"},
{"a":"inspection","q":"A turbine disk has a life of 15,000 cycles. It has 15,000 now and looks perfect. What do you do?","o":["Inspect it and fly on","Polish it and fly on","Take it out of service"],"c":2,"not":["A life limit does not ask how the part looks. What does it count?","Does polish give back cycles?",""],"why":"A life-limited part is finished when its number is reached. The record must show its status at all times.","src":[["ac-43-9c","paragraph 15"],["cfr-14-91-417","(a)(2)(ii)"]],"lesson":"engine-inspection"},
{"a":"inspection","q":"A mount tube has a small flat dent but no crack. What do you do?","o":["Look up the limits in the manual before the next flight","Paint over it","Hammer it round again"],"c":0,"not":["","Paint hides it. Does it make the tube stronger?","What does hammering do to thin steel tube?"],"why":"Dents, bends and flat spots count as damage. The manual says what is allowed and how it is repaired.","src":[["faa-h-8083-32b","chapter 8, Inspection and Replacement of Powerplant External Units and Systems"]],"lesson":"engine-inspection"},
{"a":"inspection","q":"Full power is fine. At idle the engine runs too fast, and the lever is hard against its idle stop. What do you suspect?","o":["The magnetos are weak","The arm does not reach its idle stop","The oil is too cold"],"c":1,"not":["Weak magnetos make the engine run badly. Would they make it faster?","","Does oil hold the throttle open?"],"why":"The lever reaches its stop before the arm does. The valve stays a little open. The rod length must be set again.","src":[["faa-h-8083-32b","chapter 8, Connections and Adjustments"]],"lesson":"engine-inspection"},
{"a":"inspection","q":"A line is open and has no cap yet. The phone rings. What do you do first?","o":["Answer, the line can wait","Put a rag into the opening","Put the cap and the tag on"],"c":2,"not":["What can fall into it in five minutes?","A rag can be forgotten inside. What is made for this?",""],"why":"An open line takes in dirt and water at once. And without a tag you may not know tomorrow where it goes.","src":[["faa-h-8083-32b","chapter 8, Disconnection of Lines"]],"lesson":"engine-inspection"},
{"a":"inspection","q":"You take the heavy magnetos and filter off the rear. Where does the balance point go?","o":["Toward the front","Toward the rear","It stays"],"c":0,"not":["","You took weight away there. Does that end get heavier?","The weight has changed at one end. Can the balance stay?"],"why":"The balance point moves away from the end that lost weight. So the hook moves too.","src":[["faa-h-8083-32b","chapter 8, Removing the Engine"]],"lesson":"engine-inspection"},
{"a":"inspection","q":"One mount bolt does not go in by hand. The other three are in. What do you do?","o":["Drive it in with a hammer","Move the engine a little until the holes line up","Leave it for later and tighten the others"],"c":1,"not":["What does that do to the thread and the hole?","","If the others are tight, can the holes still move?"],"why":"The bolt slides in when the holes are in line. So you guide the engine and start all nuts before you tighten one.","src":[["faa-h-8083-32b","chapter 8, Hoisting and Mounting the Engine for Installation"]],"lesson":"engine-inspection"},
{"a":"inspection","q":"You pre-oiled at 8 in the morning. It is now 3 in the afternoon. What do you do before the start?","o":["Start, it was done today","Add one quart of oil","Pre-oil again"],"c":2,"not":["How many hours have passed? How many are allowed?","The oil is there. Where should it be?",""],"why":"Seven hours are more than the 3 or 4 hours allowed. The oil has run off the bearings.","src":[["lyc-si1241c","step 10"],["faa-h-8083-32b","chapter 8, Pre-Oiling"]],"lesson":"engine-inspection"},
{"a":"inspection","q":"You wipe the wet place dry, and nothing drips now. Is the airplane ready?","o":["No, find the source, fix it and run it again","Yes, it is dry","Yes, if the smell is gone"],"c":0,"not":["","The engine is off. Is there pressure in the line now?","Fuel dries fast. Does that close the leak?"],"why":"A leak often shows only under pressure. You are done when it stays dry after a run.","src":[["cfr-14-43-app-d","(d)(1)"],["faa-h-8083-32b","chapter 8, Checks and Adjustments After Engine Runup and Operation"]],"lesson":"engine-inspection"},
{"a":"inspection","q":"You find a cracked mount tube, and the owner wants the airplane today. What do you write?","o":["That it is airworthy, with a note about the crack","That it is not approved, and you give a signed list","Nothing, until the owner decides"],"c":1,"not":["Can an aircraft with a cracked mount be airworthy?","","The inspection is done. Does the law ask for an entry?"],"why":"The inspection counts, and the result is no. The owner gets the list and has the crack repaired before flight.","src":[["cfr-14-43-11","(a)(5) and (b)"],["cfr-14-43-app-d","(d)(4)"]],"lesson":"engine-inspection"},
{"a":"instruments","q":"A turbofan with electronic control sets its thrust by EPR. What does it use in the alternate mode?","o":["Oil pressure","Battery voltage","N1"],"c":2,"not":["Oil pressure shows engine health, not thrust.","Voltage says nothing about thrust.",""],"why":"EPR compares pressures at the back and the front of the engine. When it is not used, the speed of the fan rotor, N1, sets the thrust.","src":[["faa-h-8083-32b","chapter 2, FADEC Fuel Control Propulsion Engine"]],"lesson":"engine-gauges"},
{"a":"instruments","q":"The engine is off at a field near sea level. The manifold pressure gauge shows 25. The barometer says 30. What do you think?","o":["The gauge or its line has a fault","The intake pipe holds a vacuum from the last flight","That is normal, because the engine is cold"],"c":0,"not":["","The intake is open to the air. Could a vacuum stay there?","Does a cold engine change the pressure of the air?"],"why":"At rest it should agree with the barometer. A gap of 5 inches is a fault in the gauge or its line.","src":[["faa-h-8083-32b","chapter 10, Engine Starting"],["avweb-map","engine-off reading"]],"lesson":"engine-gauges"},
{"a":"instruments","q":"A mechanic tests an oil gauge against a master gauge. Master: 0, 40, 80 psi. Gauge: 8, 48, 88 psi. What does this look like?","o":["A leak in the test hose","A pointer that is 8 psi off everywhere","A blocked restrictor"],"c":1,"not":["Both gauges are on the same hose. Would a leak change only one?","","A blocked hole makes a gauge slow. Is the error the same at every point?"],"why":"The error is 8 psi at every point, also at zero. The pointer is shifted. The gauge comes out and goes to a repair station.","src":[["faa-h-8083-31b","chapter 10, Pressure Measuring Instruments"],["faa-h-8083-32b","chapter 10, Oil Pressure Indicator"]],"lesson":"engine-gauges"},
{"a":"instruments","q":"The oil gauge needs half a minute to climb, but the low pressure light goes out at once. What do you check first?","o":["The oil pump","The oil cooler","The small hole of the restrictor"],"c":2,"not":["The switch feels good pressure at once. Is the pump late?","Does the cooler change how fast one gauge moves?",""],"why":"The switch says that pressure is there at once. Only the gauge is late. Dirt in the small hole slows the oil in its line.","src":[["faa-h-8083-31b","chapter 10, Pressure Switches"],["kuphaldt-liii","section 19.6.3, pressure pulsation damping"]],"lesson":"engine-gauges"},
{"a":"instruments","q":"Tip and gauge are both at 90 °F on a hot ramp. How much voltage does the thermocouple make?","o":["None","The voltage for 90 °F","Twice the voltage for 90 °F"],"c":0,"not":["","The voltage comes from a difference. How big is it here?","Do the two ends add up, or do they work against each other?"],"why":"No difference, no voltage. The gauge still shows 90 °F because its spring adds the temperature of the cold end.","src":[["kuphaldt-liii","section 21.4.1, p. 1534"],["faa-h-8083-31b","chapter 10, Thermocouple Temperature Indicators"]],"lesson":"engine-gauges"},
{"a":"instruments","q":"The new way for the wire is three feet longer. The manual allows an extension. What do you use?","o":["Copper wire, because it conducts best","Wire of the same thermocouple type","Any wire, if the joints are soldered"],"c":1,"not":["What do two different metals make where they meet?","","Does solder make copper into chromel?"],"why":"The same metals make no new voltage at the joint. The cold end stays in the gauge, where it is corrected.","src":[["kuphaldt-liii","section 21.4.8, pp. 1555 to 1556"],["faa-h-8083-31b","chapter 10, Thermocouple Temperature Indicators"]],"lesson":"engine-gauges"},
{"a":"instruments","q":"After a probe change one cylinder falls below the air temperature while the engine warms up. What happened?","o":["The cylinder gets too much cooling air","The probe is the wrong length","The two wires are crossed"],"c":2,"not":["Can air cool a cylinder below the temperature of that air?","Would the length turn the direction around?",""],"why":"No running cylinder gets colder than the air. Crossed wires turn the voltage around.","src":[["jpi-faq","reversed leads"]],"lesson":"engine-gauges"},
{"a":"instruments","q":"You install a different propeller model. The tachometer is accurate. What else must you check about it?","o":["If its color marks fit the new propeller","If its pointer is long enough","Nothing, because it is accurate"],"c":0,"not":["","The pointer did not change. What else did?","An exact gauge with wrong marks still misleads the pilot. What do marks depend on?"],"why":"A new propeller can have another range to avoid. The marks and the placard must show the right one.","src":[["faast-4583","after a propeller change"],["saib-ne-08-21","Recommendations"]],"lesson":"engine-gauges"},
{"a":"instruments","q":"The test box shows 90 % on the indicator, as it should. With the engine running the indicator stays at zero. Where do you look?","o":["In the indicator","At the pickup, its gap and its wire","At the fuel control"],"c":1,"not":["The box proved that it works. What was not tested yet?","","The engine runs. Which part should tell the gauge about it?"],"why":"The box took the place of the pickup and its wire. Everything after the plug is good, so the fault is before it.","src":[["faa-h-8083-31b","chapter 10, Electric Tachometers"]],"lesson":"engine-gauges"},
{"a":"instruments","q":"Your new tachometer has no colored marks. Where do the numbers for them come from?","o":["From the old gauge, copied exactly","From the box of the new gauge","From the type certificate data sheet or the flight manual"],"c":2,"not":["What if the marks on the old gauge were wrong?","Does the maker of the gauge know your engine and propeller?",""],"why":"The approved data of this airplane give the limits. An old gauge can carry an old mistake.","src":[["faa-h-8083-31b","chapter 10, Maintenance of Instruments and Instrument Systems"],["saib-ne-08-21","Recommendations"]],"lesson":"engine-gauges"},
{"a":"instruments","q":"On engine 2, N1, fuel flow and EPR are all lower than on engine 1. The throttles stand side by side. What do you believe?","o":["Engine 2 really makes less thrust","Three gauges failed on the same day","The EPR line of engine 2 leaks"],"c":0,"not":["","How likely is that?","Would a leak in the EPR line change the fuel flow gauge too?"],"why":"Gauges with separate sensors tell the same story. So it is the engine or its controls.","src":[["faa-h-8083-32b","chapter 10, Basic Engine Operating Principles"],["faa-h-8083-31b","chapter 10, Engine Pressure Ratio (EPR)"]],"lesson":"engine-gauges"},
{"a":"instruments","q":"You replaced a cracked hose on an oil gauge and checked for leaks. Did you break the rule about instruments?","o":["Yes, a gauge was involved","No, the hose is outside the instrument","Only if the gauge was removed for it"],"c":1,"not":["Which part did you repair?","","May a mechanic remove and install a gauge?"],"why":"The rule is about work on the instrument itself. Hoses, wires and probes are normal maintenance.","src":[["cfr-14-65-81","(a)"],["faa-h-8083-31b","chapter 10, Maintenance of Instruments and Instrument Systems"]],"lesson":"engine-gauges"},
{"a":"fire","q":"The fire is out. What should the fire light do?","o":["Stay on until the next flight","Go off when the bottle is replaced","Go off by itself"],"c":2,"not":["How would the crew know that the fire is out?","Does the light watch the bottle or the heat?",""],"why":"The loop cools down and the warning stops. If the light comes back, the fire has come back.","src":[["faa-h-8083-32b","chapter 9, Introduction; Warning Systems"]],"lesson":"engine-fire"},
{"a":"fire","q":"A fuel hose in the engine bay passed the 5-minute fire test. What does that time give the crew?","o":["Time to see the warning and shut the fuel off","Time to land and leave the airplane","Time to refill the bottle"],"c":0,"not":["","Is 5 minutes always enough to land?","Can anyone refill a bottle in flight?"],"why":"The hose must hold until the crew has closed the valve. Then no more fuel feeds the fire.","src":[["ac-20-135","paragraph 6.d(3)"]],"lesson":"engine-fire"},
{"a":"fire","q":"The engine bay gets too hot very slowly, over ten minutes. Which detector gives a warning?","o":["The thermocouple detector","The thermal switch","Neither of them"],"c":1,"not":["Both junctions warm up together. What current do you get?","","One of them only looks at the temperature. Which one?"],"why":"A thermal switch closes at its set temperature, no matter how long it took to get there.","src":[["faa-h-8083-32b","chapter 9, Thermal Switch System; Thermocouple Systems"]],"lesson":"engine-fire"},
{"a":"fire","q":"A gas-filled loop has a small leak and has lost its helium. What does the crew see?","o":["A fire warning","Nothing until the next inspection","A fault message"],"c":2,"not":["Does the pressure go up or down?","There is a second switch. What does it watch?",""],"why":"The integrity switch is held closed by the normal pressure. When the gas is gone, it opens and reports a fault.","src":[["faa-h-8083-32b","chapter 9, Pneumatic Thermal Fire Detection"]],"lesson":"engine-fire"},
{"a":"fire","q":"Loop B is broken and switched off. Now loop A reports heat. What happens?","o":["A fire warning","Nothing, because B does not agree","Only a fault light"],"c":0,"not":["","B is switched off. Does the system still wait for it?","A works well. What does it report?"],"why":"In single-loop operation the remaining loop is enough.","src":[["faa-h-8083-32b","chapter 9, Single/Dual Loop Operation"]],"lesson":"engine-fire"},
{"a":"fire","q":"You push the test switch and get no light. What do you check before you take the loop off?","o":["The pressure of the bottle","Power, the lamp and the switch","The date on the cartridge"],"c":1,"not":["Does the bottle light the handle?","","Is the cartridge part of the loop test?"],"why":"They are quick to check and just as able to stop the test. The loop takes hours.","src":[["faa-h-8083-32b","chapter 9, Fire Detection System Troubleshooting"]],"lesson":"engine-fire"},
{"a":"fire","q":"A new loop comes out of its box with a small coil. How do you shape it?","o":["Sharp corners, so that it stays close to the engine","Straighten it with a hammer on a bench","Wide bends, with a straight piece at each connector"],"c":2,"not":["Where does the wire inside go in a sharp corner?","What does a hammer do to a thin tube?",""],"why":"Wide bends keep the center wire in the middle. A straight end keeps stress out of the connector.","src":[["faa-h-8083-32b","chapter 9, Fire Detection System Maintenance, item 8"]],"lesson":"engine-fire"},
{"a":"fire","q":"A kink is deeper than the manual allows. What do you do?","o":["Replace the element","Bend it straight with your fingers","Wrap it with tape"],"c":0,"not":["","What does bending back do to the tube?","Would tape hold in an engine bay? And is the wire inside safe?"],"why":"Beyond the limit the element is not serviceable. Straightening adds stress.","src":[["faa-h-8083-32b","chapter 9, Fire Detection System Maintenance, item 5"]],"lesson":"engine-fire"},
{"a":"fire","q":"You disconnect the loop from the control unit. The fire light stays on. Where do you look now?","o":["At the clamps of the loop","At the control unit and its wires","At the bottle"],"c":1,"not":["The loop is off. Can it still send a signal?","","Does the bottle feed the fire light?"],"why":"The signal still comes, and the loop is no longer there. So it is made between the control unit and the light.","src":[["faa-h-8083-32b","chapter 9, Fire Detection System Troubleshooting"]],"lesson":"engine-fire"},
{"a":"fire","q":"In the morning the bottle is at 30 °F and shows 460 psi. At noon it is at 70 °F and still shows 460 psi. What does that tell you?","o":["It is a good bottle, because the number did not change","It was filled too full","It has lost pressure"],"c":2,"not":["What should pressure do when a bottle warms up?","Is 460 psi above or below the lines at 70 °F?",""],"why":"A healthy bottle follows the chart. At 70 °F the minimum of this bottle is 555 psi.","src":[["faa-h-8083-32b","chapter 9, Fire Extinguisher System Maintenance Practices"]],"lesson":"engine-fire"},
{"a":"fire","q":"The new cartridge is screwed in and torqued. Which step can a tired mechanic forget, so that the bottle never fires?","o":["Take the shunt off the pins","Close the metal box","Polish the discharge valve"],"c":0,"not":["","Does the box have anything to do with the firing circuit?","Does a bright valve fire better?"],"why":"With the shunt in place the current goes around the charge. The warning in the manual says so in clear words.","src":[["tm-55-1520-240","Install Cartridge, step 7 and caution"],["ad-97-04-15","discussion"]],"lesson":"engine-fire"},
{"a":"fire","q":"A cartridge has a life of 5 years. Its stamp says 06-2023. You install it in 12-2026. When is it due?","o":["12-2031","06-2028","06-2031"],"c":1,"not":["Does the life start on the day of installation?","","How many years is that from the stamp?"],"why":"The life counts from the date stamp of the maker: June 2023 plus 5 years.","src":[["faa-h-8083-32b","chapter 9, Fire Extinguisher System Maintenance Practices"]],"lesson":"engine-fire"},
{"a":"fire","q":"The yellow disc is gone. The crew says that they had a fire light and used the bottle. What must happen before the next flight?","o":["A new yellow disc is enough","Nothing, if the fire is out","The bottle must be replaced"],"c":2,"not":["What is left in the bottle?","What would the crew use for the next fire?",""],"why":"The bottle is empty. The handbook says it must be replaced before the next flight.","src":[["faa-h-8083-32b","chapter 9, Discharge Indicators"]],"lesson":"engine-fire"},
{"a":"fire","q":"A helper changed the loop. A certificated mechanic checked it and signs. Whose name must be on the page?","o":["Both of them","Only the mechanic who signs","Only the helper"],"c":0,"not":["","The rule has a line for the person who did the work. Who was that?","Who approves the work?"],"why":"The rule wants the name of the person who did the work if somebody else signs for it.","src":[["cfr-14-43-9","(a)(3) and (a)(4)"]],"lesson":"engine-fire"},
{"a":"electrical","q":"What does a starter generator do after the engine runs by itself?","o":["It drops off the engine","It works as a generator","It keeps turning the engine"],"c":1,"not":["It is permanently engaged with the engine.","","The engine no longer needs help above its self-sustaining speed."],"why":"One unit does both jobs. After the start it switches to a generator. That saves weight and space.","src":[["faa-h-8083-32b","chapter 5, Starter Generator Starting System"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"Why is the starter contactor close to the starter, and not in the cockpit?","o":["So that the pilot does not hear the click","So that it stays warm in winter","So that the heavy cable can stay short"],"c":2,"not":["Would anybody move a part for that? What does a long thick cable cost?","Does a contactor need heat? What does a long thick cable cost?",""],"why":"A short cable weighs less and loses less voltage. A thin wire is enough for the button.","src":[["faa-h-8083-32b","chapter 5, Direct Cranking Electric Starter Systems"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"You release the button. The propeller keeps turning until you switch the master off. What has failed?","o":["The starter contactor is welded shut","The battery is too weak to turn the engine","The ground strap is loose"],"c":0,"not":["","A weak battery turns it slowly. Would it keep going without the button?","A loose strap stops current. Is current stopped here?"],"why":"The contacts have melted together. The button no longer controls the starter.","src":[["hartzell-starters","drive stays engaged"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"Your starter has no plate, and you do not know the limit. What do you do?","o":["Use ten seconds, because that is the usual limit","Look it up in the manual for that part number","Feel the case and stop when it is hot"],"c":1,"not":["It is the limit of one maker. Is this starter from the same maker?","","The windings are inside. How long before the case feels as hot as they are?"],"why":"The limit belongs to the part. The part number leads you to it.","src":[["hartzell-st1005","section 2.6"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"Battery while cranking: 15.0 V. Starter: 14.6 V. It is a 24 volt system. Where do you look first?","o":["At the starter cable","At the ground strap","At the battery"],"c":2,"not":["How many volts get lost between battery and starter? Is that much?","How many volts get lost between battery and starter? Is that much?",""],"why":"Only 0.4 volt is lost on the way. The battery itself cannot hold its voltage.","src":[["hartzell-st1005","chapter 3"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"You measure from the input post to the output post of the starter contactor while the button is held. It shows 23.5 volts. What does that tell you?","o":["The contacts are open","The contactor is good, because it has full voltage","The battery is empty"],"c":0,"not":["","Both probes are on the contactor. How much should a closed switch lose?","Could an empty battery show 23.5 volts?"],"why":"A closed contact loses about 0.1 volt. When you read the full voltage across it, it is open.","src":[["hartzell-starters","contactor voltage drop"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"The job is done. Which battery cable goes on last?","o":["The plus cable","The minus cable","It makes no difference"],"c":1,"not":["Then your wrench would be on plus while the frame is already joined to minus. What if it slips?","","What if the wrench slips off plus while minus is on?"],"why":"As long as minus is off, a slip on the plus side does nothing.","src":[["ac-43-13-1b","paragraph 11-22"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"The bus shows 24 volts with the engine at cruise. The field wire has fallen off. Why does the alternator give nothing?","o":["The rotor stops turning","The diodes let the current run backward","The rotor is no longer a magnet"],"c":2,"not":["The belt still turns it. What else does it need?","Diodes block that way. What is missing in the rotor?",""],"why":"The field current makes the magnet. Without it the rotor is only turning iron.","src":[["faa-h-8083-30b","chapter 12, alternators"],["planepower-pp2013","theory of operation"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"The regulator’s sense wire has a corroded joint that loses one volt. What happens to the bus?","o":["It goes about one volt too high","It goes about one volt too low","It stays the same, because the setting is 28"],"c":0,"not":["","The regulator sees one volt less than the bus has. Which way will it push?","The regulator only knows what the wire tells it. What does it see?"],"why":"It sees 27 when the bus has 28, and adds field until it sees 28. Then the bus has 29.","src":[["planepower-pp2013","troubleshooting, overcharge"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"Ten seconds after a normal start the center-zero ammeter shows a clear plus. What does it mean?","o":["The regulator has failed","The battery gets back what the starter took","The alternator gives nothing"],"c":1,"not":["That would be full plus that stays. How long has the engine run?","","Then the needle would be on the other side. Which side is plus?"],"why":"The start took current from the battery. Now it charges, and the needle moves back toward zero.","src":[["faa-h-8083-25c","chapter 7"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"The bus voltage is right at low load. With the landing light and pumps on, the belt squeals and the voltage falls. What do you check first?","o":["The diodes","The ammeter","The belt tension"],"c":2,"not":["A diode makes no noise. What squeals under load?","The ammeter only reports. What makes the noise?",""],"why":"More load makes the alternator harder to turn. A loose belt slips just then.","src":[["planepower-pp2013","belt noise test"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"You already have four terminals on a stud. The new wire needs a place. What do you do?","o":["Use a second stud, joined as the drawing shows","Put it on top, with a longer stud","Put a washer between two terminals"],"c":0,"not":["","The limit is four on one stud. Does a longer stud change that?","Now the current has to pass through steel. Does it make room for a fifth?"],"why":"Four is the limit for one stud. The fifth goes to another stud.","src":[["ac-43-13-1b","paragraph 11-174"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"Two DC generators share one bus. Generator 1 gives 150 amps and generator 2 gives 50. What is the likely reason?","o":["Generator 2 turns the wrong way","Regulator 2 is set a little lower","The bus is too thick"],"c":1,"not":["Would it give any current to the bus then?","","Both use the same bus. What is different between the two?"],"why":"The one with the lower voltage gives less. A small change on its regulator brings them together.","src":[["faa-h-8083-30b","chapter 12, paralleling"]],"lesson":"engine-electrical"},
{"a":"electrical","q":"You worked under supervision. The mechanic who approves the work signs. Whose name must also be in the record?","o":["The owner’s name","Nobody else’s","Your name, because you did the work"],"c":2,"not":["Did the owner do the work?","The rule names two people when the worker and the signer are not the same. Who did the work?",""],"why":"The rule asks for the name of the person who did the work when someone else signs.","src":[["cfr-14-43-9","(a)(3) and (a)(4)"]],"lesson":"engine-electrical"},
{"a":"oil","q":"Which particles does a magnetic chip detector catch?","o":["Steel and iron","Aluminum and bronze","Carbon and sand"],"c":0,"not":["","These metals are not magnetic. Look for them in the filter.","A magnet does not hold carbon or sand."],"why":"It is a magnet in the oil flow. It holds ferrous particles, the ones that come from steel gears and bearings.","src":[["faa-h-8083-32b","chapter 6, Magnetic Chip Detectors"]],"lesson":"oil"},
{"a":"oil","q":"Why do chip detectors sit in the scavenge lines?","o":["The oil there is under the most pressure","That oil has just left the bearings and gears","That oil is the coldest"],"c":1,"not":["The pressure side has the most pressure.","","Scavenge oil comes back hot."],"why":"Scavenge oil carries whatever the bearings and gears lose. With a detector in each line you also learn where the metal comes from.","src":[["faa-h-8083-32b","chapter 6, Magnetic Chip Detectors"]],"lesson":"oil"},
{"a":"oil","q":"What does the deoiler in the accessory gearbox do?","o":["It heats the oil in the tank and the lines before a cold start","It adds fresh oil to the tank","It takes the oil out of the air before the air is vented"],"c":2,"not":["It has no heater.","It saves oil. It does not add any.",""],"why":"The breather system collects oily air from the bearing spaces. The deoiler separates the oil and lets clean air out.","src":[["faa-h-8083-32b","chapter 6, Breather Pressurizing System"]]},
{"a":"oil","q":"An engine takes its oil from a tank outside the crankcase. What is that called?","o":["A dry sump","A wet sump","A splash system"],"c":0,"not":["","There the oil stays in the engine. Where is it here?","Splash tells how oil reaches a cylinder wall. The question is where it is stored."],"why":"In a dry sump engine the oil lives in a tank, and a scavenge pump brings it back there.","src":[["faa-h-8083-32b","chapter 6, Dry Sump Oil Systems"]],"lesson":"oil"},
{"a":"oil","q":"Black oil comes out of an engine that uses ashless dispersant oil. What does the color show?","o":["The engine is about to fail","The oil has carried dirt, which is its job","Somebody used the wrong oil"],"c":1,"not":["Does the color tell you anything about metal? Where would you look for that?","","What do the additives of this oil do with dirt?"],"why":"Dispersant oil keeps dirt afloat until the filter or the oil change takes it away. So it gets dark.","src":[["faa-h-8083-32b","chapter 6, Functions of Engine Oil; Reciprocating Engine Lubricants"]],"lesson":"oil"},
{"a":"oil","q":"The pump housing is worn, and the gap around the gears has grown. What do you see?","o":["Higher pressure at idle","No change, because the gears still turn","Lower pressure, most of all with hot oil"],"c":2,"not":["Oil slips back through the gap. Does that raise the pressure?","The gears turn. Does all the oil still go forward?",""],"why":"Thin, hot oil slips back through the wide gap easily. Less of it goes to the engine.","src":[["faa-h-8083-32b","chapter 6, Oil Pump"]],"lesson":"oil"},
{"a":"oil","q":"Oil temperature is too high. Oil level, grade and gauge are right. The hoses to the cooler are nearly cold. What do you suspect?","o":["The thermostat valve stays open","The cooler fins are dirty","The filter is new"],"c":0,"not":["","Then hot oil would still be in the hoses. Are they hot?","A new filter lets oil through easily. Where does the hot oil go?"],"why":"Cold hoses mean that no hot oil goes to the cooler. It takes the short way through a valve that should have closed.","src":[["lyc-ssp475","High Oil Temperature"],["faa-h-8083-32b","chapter 6, Oil Cooler Flow Control Valve"]],"lesson":"oil"},
{"a":"oil","q":"Right after a cold start the gauge shows more than normal. What do you do?","o":["Turn the relief screw out","Let the oil warm up at low power and watch it","Drain some oil"],"c":1,"not":["What will the pressure be when the oil is thin?","","The amount is not the reason. What is different about cold oil?"],"why":"Cold oil is thick. The pressure comes down when it warms up. If it stays high, then you search for the cause.","src":[["lyc-ssp475","High Oil Pressure"]],"lesson":"oil"},
{"a":"oil","q":"The filter was bypassed for some hours. What does that mean for the engine?","o":["Nothing, the pressure was normal","The oil has become thicker","Dirt could have reached the bearings"],"c":2,"not":["Does the gauge show how clean the oil is?","The bypass changes the way of the oil. What did not happen on that way?",""],"why":"Oil that goes around the filter keeps its dirt and metal. So the maker’s steps for a contaminated engine come next.","src":[["faa-h-8083-32b","chapter 6, Oil Pump; Oil Filters"],["lyc-sb480f","Oil Contamination Check"]],"lesson":"oil"},
{"a":"oil","q":"A bottle says W100. What does it hold?","o":["Ashless dispersant oil, the same thickness as SAE 50","Winter oil of grade 100","Oil for engines of 100 horsepower"],"c":0,"not":["","For winter the W stands after the number. Where does it stand here?","The number is about thickness, not about power."],"why":"W before the number means ashless dispersant. Aviation 100 is SAE 50.","src":[["faa-h-8083-32b","chapter 6, Viscosity; Reciprocating Engine Lubricants"],["lyc-si1014n","Table 2"]],"lesson":"oil"},
{"a":"oil","q":"Oil comes out at several seals at once. The oil level was right. What do you check early?","o":["The color of the oil","If the breather is blocked","The size of the tank"],"c":1,"not":["Color shows dirt. What pushes oil out past good seals?","","The tank did not change. What did?"],"why":"With a blocked breather, pressure builds up inside and finds its way out at the seals.","src":[["cfr-14-33-39","(c)"],["faa-h-8083-32b","chapter 6, Lubrication System Breather Systems"]],"lesson":"oil"},
{"a":"oil","q":"A few bits of metal are in the filter at the first oil change of a brand-new engine. What does that mean?","o":["The engine must come off","The filter is the wrong one","Often normal. Record it and compare next time"],"c":2,"not":["New parts rub until they fit. What is expected at the first change?","The filter did its job. What did it show you?",""],"why":"New parts wear in. After that the amount should fall quickly and stay low.","src":[["lyc-sb480f","Visual Inspection, page 10"]],"lesson":"oil"},
{"a":"oil","q":"You have one sample from an engine you never saw before. Iron is 40 ppm. What can you say?","o":["Not much. You need more samples to compare","The engine is worn out","The engine is in perfect health"],"c":0,"not":["","Is 40 high for this engine? How would you know?","What would you compare it with?"],"why":"One number has no trend. The history of this engine tells what is normal for it.","src":[["lyc-ssp475","introduction, spectrometric oil analysis"]],"lesson":"oil"},
{"a":"oil","q":"Pressure is good at 2,000 rpm but too low at idle with hot oil. Level, grade and relief valve are fine. What fits best?","o":["A new filter","Worn bearings that let oil out too easily","Too much oil in the sump"],"c":1,"not":["A new filter hinders the oil less. Would that lower the pressure?","","What would too much oil do at the breather? Does it change the pressure at idle?"],"why":"At idle the pump moves little oil. If the bearing gaps are wide, that little oil runs out without building pressure.","src":[["lyc-ssp475","Low Oil Pressure, cause 7"]],"lesson":"oil"},
{"a":"ignition","q":"An air turbine starter is ready for a start. What do you check first?","o":["The oil temperature","The voltage of the battery","The duct pressure"],"c":2,"not":["Oil temperature matters before high power. This starter runs on air.","The battery does not turn this starter. Air does.",""],"why":"The starter needs enough air for a complete start. The handbook gives a normal low limit of about 30 psi, so you read the duct pressure first.","src":[["faa-h-8083-32b","chapter 5, Air Turbine Starters"]],"lesson":"bleed-air"},
{"a":"ignition","q":"Why do large turbine engines use an air turbine starter and not an electric one?","o":["It gives more torque for its weight","It needs no air from outside to run","It also makes electricity in flight"],"c":0,"not":["","It needs air from a ground cart, the APU or a running engine.","That is a starter generator."],"why":"An air turbine starter weighs one-fourth to one-half as much as an electric starter for the same engine, and it develops more torque.","src":[["faa-h-8083-32b","chapter 5, Air Turbine Starters"]]},
{"a":"ignition","q":"When does the ignition of a turbine engine have to fire?","o":["Once for every turn of the compressor shaft","For the start, until the flame burns by itself","Without a break while the engine makes high power"],"c":1,"not":["A piston engine needs a spark for each power stroke. A turbine has one steady flame.","","At high power the flame already burns without a spark."],"why":"Once combustion has begun, the flame is continuous. The igniters are needed only for the start and when the crew selects continuous ignition.","src":[["faa-h-8083-32b","chapter 4, Capacitor Discharge Exciter Unit"]]},
{"a":"ignition","q":"Why can the gap of a turbine igniter be much larger than the gap of a spark plug?","o":["Its spark is weaker","It gets no voltage","The pressure around it is much lower"],"c":2,"not":["Its spark has much more energy.","Without voltage there is no spark at all.",""],"why":"A spark jumps more easily where the pressure is low. The pressure at an igniter is much lower than in a cylinder, so a wide gap still fires.","src":[["faa-h-8083-32b","chapter 4, Igniter Plugs"]]},
{"a":"ignition","q":"In flight, the battery and the alternator both fail. What happens to the sparks?","o":["They go on as before","They get weak after about 30 minutes","They stop at once"],"c":0,"not":["","Does a magneto draw anything from the battery?","What makes the electricity in a magneto?"],"why":"A magneto makes its own current from the turning magnet. It is separate from the electrical system of the airplane.","src":[["champion-slick-sheet","Technical information"]],"lesson":"ignition"},
{"a":"ignition","q":"You put in new points. What must you check before the engine runs?","o":["Only the color of the points","The internal timing, then the timing to the engine","The oil level of the engine"],"c":1,"not":["New points look fine. What does their gap change?","","That is always good. What did your work on the points change?"],"why":"The gap of the points decides when they open. So a new set, or a new setting, changes both timings.","src":[["ac-43-13-1b","8-19i; 8-20a and c"]],"lesson":"ignition"},
{"a":"ignition","q":"You see oil on the points. What comes first?","o":["Wipe them and close the cover","Add more oil to the felt","Find the leak"],"c":2,"not":["It will be back in a few hours. What brought it there?","There is too much already. Where does it come from?",""],"why":"Too much oil fouls and burns the contacts. It can mean a bad seal or bushing at the drive end, and that may need an overhaul.","src":[["ac-43-13-1b","8-19d"]],"lesson":"ignition"},
{"a":"ignition","q":"A nine-cylinder engine fires 1-3-5-7-9-2-4-6-8. Which cylinder belongs to the sixth post?","o":["Cylinder 2","Cylinder 6","Cylinder 9"],"c":0,"not":["","The post number is not the cylinder number. Count along the firing order.","That is the fifth in the row. Go one farther."],"why":"Count: 1, 3, 5, 7, 9, 2. The sixth spark goes to cylinder 2.","src":[["faa-h-8083-32b","chapter 4, Secondary Electrical Circuit"]],"lesson":"ignition"},
{"a":"ignition","q":"Why does the engine lose a little speed on one magneto?","o":["The other magneto acts as a brake","Two plugs burn the mixture better than one","Half of the cylinders stop"],"c":1,"not":["A magneto needs very little power to turn. What changes inside the cylinder?","","Each magneto feeds every cylinder. What changes inside each of them?"],"why":"With two sparks the mixture burns more completely and faster. With one it burns slower, and the engine gives a little less power.","src":[["champion-slick-sheet","Technical information"],["faa-h-8083-32b","chapter 4, Performing Ignition System Checks"]],"lesson":"ignition"},
{"a":"ignition","q":"You take the P-lead off a magneto for a repair. What is that magneto now?","o":["Dead, because its wire is off","Dead, as long as the key is at OFF","Ready to fire if the propeller moves"],"c":2,"not":["What did that wire do for you?","Can the switch still reach the magneto?",""],"why":"The P-lead is the only way to ground it from the cockpit. With the wire off, the magneto is hot, whatever the key says.","src":[["faa-h-8083-32b","chapter 4, Ignition Switches; Ignition Switch Check"]],"lesson":"ignition"},
{"a":"ignition","q":"You must move a propeller by hand. Which one of these is enough to make it safe?","o":["Neither of them","The key is at OFF","The battery is out"],"c":0,"not":["","What if the P-lead is broken?","Does a magneto need the battery?"],"why":"Neither one proves that the magnetos are grounded. Treat the propeller as live, stay out of its arc, and follow the steps of the aircraft manual.","src":[["faa-h-8083-30b","chapter 1, Hand Cranking Engines"],["faa-h-8083-32b","chapter 4, Ignition Switch Check"]],"lesson":"ignition"},
{"a":"ignition","q":"The spark comes much too early. What does it do to the engine?","o":["It runs cooler and smoother","It overheats and can detonate","Nothing, as long as both sides match"],"c":1,"not":["The mixture then burns while the piston still comes up. Does that help or hurt?","","Both would then be wrong. What happens to a piston that meets the full pressure on its way up?"],"why":"Early sparks cost power, heat the engine and can lead to detonation and preignition. Late sparks waste power too, because the mixture does not burn in time.","src":[["faa-h-8083-32b","chapter 4, Reciprocating Engine Ignition System Maintenance and Inspection"]],"lesson":"ignition"},
{"a":"ignition","q":"Why must the spark come late while the starter turns the engine?","o":["To save the battery","To warm the plugs first","So the engine does not kick back"],"c":2,"not":["The magneto makes its own current. What could go wrong with an early spark at low speed?","A plug needs no warm-up to spark. What does an early push do to a slow piston?",""],"why":"At low speed an early push can meet the piston on its way up and throw the propeller backward. Near top center it pushes the right way.","src":[["faa-h-8083-32b","chapter 4, Auxiliary Ignition Units"]],"lesson":"ignition"},
{"a":"ignition","q":"On R the engine shakes and drops 250 rpm. On L it is smooth and drops 60. Where do you look first?","o":["At the plugs and leads of the right magneto","At both P-leads","At the mixture"],"c":0,"not":["","Both sides do drop. Which side runs badly?","The mixture is the same on both sides. What changes at R?"],"why":"At R only the right magneto works, and it works badly. So the fault is on that side. Plugs and leads come before the magneto itself.","src":[["aopa-magcheck-2002","Excessive drop"],["ac-43-13-1b","8-16"]],"lesson":"ignition"},
{"a":"ignition","q":"The engine runs rough only on wet mornings. After ten minutes it is fine. What do you suspect?","o":["A wrong firing order","Moisture in the leads or the plug wells","A magnet that is too weak"],"c":1,"not":["Would that get better in ten minutes?","","Would a warm engine cure that?"],"why":"Water makes a path for the spark. It can cause hard starts and misfires. When the engine warms up, the water leaves, but the carbon track can stay.","src":[["ac-43-13-1b","8-16e"],["faa-h-8083-32b","chapter 4, Reciprocating Engine Ignition System Maintenance and Inspection"]],"lesson":"ignition"},
{"a":"ignition","q":"Metal spray sits on both plugs of cylinder 3. The other plugs are clean. What does it tell you?","o":["The plugs of cylinder 3 are the wrong type","The fuel had metal in it","A part in cylinder 3 is breaking up"],"c":2,"not":["A wrong plug type changes the temperature. Where does loose metal come from?","Then every cylinder would show it. Why only number 3?",""],"why":"Metal in one cylinder usually means that its piston is failing. Metal in all of them points to the induction system. Do not run the engine again before you know.","src":[["ac-43-13-1b","8-16d"]],"lesson":"ignition"},
{"a":"ignition","q":"An ohmmeter shows 9,000 ohms through a plug that looks clean. What do you do with it?","o":["Replace it","Fit it, because it is clean","Clean it once more"],"c":0,"not":["","The resistor sits inside. Can you see it?","Cleaning reaches only the outside. Where is the resistor?"],"why":"The resistor inside has drifted. One maker sets the limit at 5,000 ohms, and finds that rough engines often have plugs above 7,000.","src":[["tempest-tip-0213","Why use 5000 ohms; Serviceable Spark Plug Resistance"],["tempest-1710a","3.1"]],"lesson":"ignition"},
{"a":"ignition","q":"Why does an igniter work with a much wider gap than a spark plug?","o":["It gets less energy","The air around it has a lower pressure","It must last for thousands of hours without a pause"],"c":1,"not":["It gets far more. What is different about the air it sits in at the start?","","It works only for short times. What is different about the air around it?"],"why":"At the start the pressure in the burner is much lower than in a piston engine at the end of compression. A spark jumps farther in thin air.","src":[["faa-h-8083-32b","chapter 4, Igniter Plugs"]],"lesson":"ignition"},
{"a":"fuel","q":"Why does a turbine engine have a fuel heater?","o":["To make the fuel burn without any air from outside","To dry the fuel tank","To keep ice from blocking the fuel filter"],"c":2,"not":["No fuel burns without air.","It warms fuel on its way to the engine. It does not dry the tank.",""],"why":"Water in the fuel freezes when the fuel cools to 32 °F or below. The ice crystals collect in the filter and block the flow.","src":[["faa-h-8083-32b","chapter 2, Fuel Heater"]]},
{"a":"fuel","q":"Where does the heat of a fuel heater come from?","o":["Bleed air or engine oil","A small gas burner in the wing","The brakes"],"c":0,"not":["","No flame goes near the fuel lines.","The brakes are far away and cold in cruise."],"why":"It is a heat exchanger. One kind uses engine bleed air, the other kind uses the engine’s lubricating oil.","src":[["faa-h-8083-32b","chapter 2, Fuel Heater"]]},
{"a":"fuel","q":"Why is water sprayed into some turbine engines on a hot day?","o":["To wash the compressor blades in flight","To cool the air and win back thrust","To slow the engine down"],"c":1,"not":["A wash is a job on the ground, at low speed.","","The system raises the speed setting during injection."],"why":"Warm air is thin, so thrust falls. Water lowers the air temperature and makes the air denser.","src":[["faa-h-8083-32b","chapter 2, Water Injection System"]]},
{"a":"fuel","q":"An engine has duplex fuel nozzles. What does the pressurizing valve do as fuel flow rises?","o":["It closes the primary line","It sends fuel back to the tank","It opens the second line"],"c":2,"not":["The primary line keeps working. It carries the fuel for the start.","Its job is to split the flow to the nozzles.",""],"why":"The start needs only the primary line. As the flow rises, the valve opens the main line, and at maximum flow it carries about 90 percent of the fuel.","src":[["faa-h-8083-32b","chapter 2, Fuel Pressurizing & Dump Valves"]]},
{"a":"fuel","q":"It is winter, and the fuel filter warning comes on in cruise. The filter is new. What can it be?","o":["Ice in the filter","Too much fuel in the tank","A filter that is too clean"],"c":0,"not":["","A full tank does not block a filter.","A clean filter lets fuel pass."],"why":"Fuel below freezing carries ice crystals. They get trapped in the filter and block it. Fuel heat melts them.","src":[["faa-h-8083-32b","chapter 2, Fuel Heater"]]},
{"a":"fuel","q":"You open the throttle and more air goes through the venturi. Why does more fuel come, too?","o":["The jet opens wider","The pressure in the venturi drops further","The float pushes harder on the fuel"],"c":1,"not":["The hole has a fixed size. What changes on the other side of it?","","The float only holds the level. What pulls and what pushes at the nozzle?"],"why":"Faster air means lower pressure at the nozzle. The outside air in the bowl then pushes more fuel through the same hole.","src":[["faa-h-8083-32b","chapter 2, Metering and Discharge of Fuel"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"An airplane climbs to a high field. Nobody touches the mixture. What happens to it?","o":["It gets leaner","It stays the same","It gets richer"],"c":2,"not":["The air is thinner up there. Does the carburetor give less fuel by itself?","The venturi feels how fast the air moves, not how heavy it is. What is missing at height?",""],"why":"Thin air weighs less, but the carburetor gives about the same fuel. So the mixture gets richer with height, until somebody leans it.","src":[["faa-h-8083-32b","chapter 2, Mixture Control System"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"You are lean of the peak and pull the mixture a little further out. What does the EGT do?","o":["It falls","It climbs","It stays at the peak"],"c":0,"not":["","It climbs only on the way from rich to the peak. Where are you now?","You have left the peak behind. What does the extra air do to the fire?"],"why":"Past the peak there is more and more air that does not burn. It carries heat away, and the engine loses power as well.","src":[["faa-h-8083-32b","chapter 2, Air-Fuel Mixtures"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"The engine runs and uses fuel all the time. What does the needle valve do?","o":["It opens and shuts with a snap","It stays partly open","It stays wide open"],"c":1,"not":["Then the level would jump up and down. What would hold it steady?","","Then the bowl would overflow. What does the float feel?"],"why":"The needle finds a place in between. As much fuel comes in as the engine takes out, and the level stays the same.","src":[["faa-h-8083-32b","chapter 2, Float Chamber Mechanism System"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"A little air leaks in through a cracked intake pipe. When does the engine notice it most?","o":["At full throttle","Never, air is free","At idle"],"c":2,"not":["Then so much air flows anyway that a small leak hardly counts. When does little air flow?","That air did not pass the carburetor. Did any fuel come with it?",""],"why":"At idle the engine takes in very little air, so a small leak is a big part of it. The mixture gets lean, and the engine idles roughly.","src":[["lycoming-ssp-475","Rough idle, cause 3"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"Why does the pilot still open the throttle smoothly, even with a good pump?","o":["The pump gives only one short squirt","The pump works only at idle","The throttle lever could break"],"c":0,"not":["","It is linked to the throttle and moves with it. How much can one stroke hold?","That is not the point. How much extra fuel is in the small cylinder?"],"why":"One stroke holds a small, fixed amount. A smooth hand gives the main nozzle time to follow the air.","src":[["faa-h-8083-32b","chapter 2, Accelerating System"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"After you fix the idle mixture, the engine idles faster than before. What do you do?","o":["Lean the mixture until it slows down","Reset the idle speed at its own stop screw","Leave it, faster is better"],"c":1,"not":["Then the mixture is wrong again. Which screw sets the speed?","","Then the airplane taxis too fast and wears its brakes. Which screw did you not use yet?"],"why":"A better mixture gives more power at the same throttle. The idle stop then has to be set again, to the speed in the manual.","src":[["faa-h-8083-32b","chapter 2, Idle Speed Adjustment; Adjusting Idle Mixtures"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"You must turn the propeller by hand to line up a mark. The switch is off. How do you treat the propeller?","o":["As safe, because the switch is off","As safe when the engine is cold","As if the switch were on"],"c":2,"not":["The switch works by joining a wire to ground. What if that wire is broken?","A cold cylinder can still hold fuel. What else does it need to fire?",""],"why":"A broken wire leaves the magneto live. With a little fuel in a cylinder, one small turn is enough. Stand clear of the blades and have the system checked.","src":[["faa-h-8083-25c","chapter 7, Ignition System"],["faa-h-8083-30b","chapter 1, Hand Cranking Engines"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"Why is carburetor heat off for takeoff?","o":["Hot air costs power and can bring on detonation","The hot air skips the filter in every airplane","Ice cannot form on the ground"],"c":0,"not":["","That depends on the airplane. What does hot air do to the engine at full power?","Ice can form there, too. What does the engine need most for takeoff?"],"why":"Hot air is thinner, so the engine makes less power. At high power, hot intake air can also cause detonation, a violent burning that damages the engine.","src":[["faa-h-8083-32b","chapter 3, Induction System Icing"],["faa-h-8083-25c","chapter 7, Carburetor Heat"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"Why does an injected engine have less trouble with ice?","o":["The fuel is heated before it goes in","The fuel turns to vapor near the warm cylinder","It uses less fuel"],"c":1,"not":["Nobody heats it. Where does it turn to vapor?","","The amount is not the point. Where does the cold come from in a carburetor, and where is that place here?"],"why":"Fuel takes up heat when it turns to vapor. In a carburetor that happens in the narrow throat. Here it happens in the cylinder head, where it is warm.","src":[["faa-h-8083-32b","chapter 2, Fuel-Injection Systems"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"One nozzle is partly clogged. How does the EGT of that cylinder react to the mixture control?","o":["It falls to zero","It follows better than before","It hardly reacts until cutoff"],"c":2,"not":["The cylinder still burns some fuel. What decides how much it gets now?","Something else limits the fuel now. What is the tightest place?",""],"why":"The dirt is now the tightest place. The mixture control changes the pressure a little, but the clog decides the flow. That cylinder stays hot and lean.","src":[["lycoming-nozzles","fourth paragraph"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"Fuel burns in the drain pan. Which extinguisher do you NOT use?","o":["Water","Carbon dioxide","Dry chemical for Class B"],"c":0,"not":["","It takes the oxygen away and works on liquids. Which one would make the fuel float and spread?","It is made for burning liquids. Which one is made for paper and wood?"],"why":"Fuel floats on water, so water spreads the fire. Burning liquids are Class B. The label on the extinguisher says what it is for.","src":[["faa-h-8083-30b","page 1-5, Classification of Fires; Types and Operation of Fire Extinguishers"]],"lesson":"fuel-metering"},
{"a":"fuel","q":"You change the engine computer. What happens to its programming plug?","o":["It goes back to the shop with the old computer","It stays with the engine","It is thrown away"],"c":1,"not":["The plug is tied to the engine with a cord. Why might that be?","","The new computer needs to know the engine. Who tells it?"],"why":"The plug selects the software for the thrust rating of this engine. It hangs on the fan case by a cord, so that it stays there.","src":[["faa-h-8083-32b","chapter 2, FADEC Fuel Control Propulsion Engine"]],"lesson":"fuel-metering"},
{"a":"induction","q":"What are the three kinds of ice in an induction system?","o":["Clear, rime and dry ice","Wing ice, tail ice and propeller blade ice","Impact, fuel evaporation and throttle ice"],"c":2,"not":["Clear and rime ice form on wings. Dry ice is not water.","Those are places on the airplane, not in the intake.",""],"why":"Impact ice comes from outside. Fuel evaporation ice forms where fuel turns to vapor and takes heat. Throttle ice forms where the air speeds up at the throttle.","src":[["faa-h-8083-32b","chapter 3, Induction System Icing"]],"lesson":"fuel-metering"},
{"a":"induction","q":"What turns an internally driven supercharger?","o":["The engine, through gears","The gas in the exhaust pipe","An electric motor"],"c":0,"not":["","Exhaust gas turns a turbocharger.","It has no motor of its own."],"why":"It is connected to the engine mechanically. A turbocharger uses the energy of the exhaust gas.","src":[["faa-h-8083-32b","chapter 3, Internally Driven Superchargers"]],"lesson":"exhaust"},
{"a":"induction","q":"What happens to air when a supercharger squeezes it?","o":["It gets colder","It gets hotter","It turns to liquid"],"c":1,"not":["Air cools when it expands.","","That takes extreme cold."],"why":"Compressed air gains heat. Air that is too hot lowers the charge in the cylinder and can cause detonation, so some systems cool it.","src":[["faa-h-8083-32b","chapter 3, Internally Driven Superchargers"]],"lesson":"exhaust"},
{"a":"induction","q":"An airplane works on dusty strips with a torn intake filter. What wears first?","o":["The bearings inside the propeller hub","The battery","The cylinder walls and piston rings"],"c":2,"not":["The hub has its own grease and seals.","The battery does not breathe intake air.",""],"why":"Dust is hard grit. It grinds the cylinder walls and the rings, then gets into the oil and wears bearings and gears.","src":[["faa-h-8083-32b","chapter 3, Induction System Filtering"]]},
{"a":"induction","q":"Dust gathers on the metering parts of a carburetor. What does it upset?","o":["The balance of air and fuel","The timing of the left magneto","The oil level"],"c":0,"not":["","The magneto sets the timing.","The oil level has nothing to do with the carburetor."],"why":"The parts that measure air no longer read it right, so the fuel no longer fits the air at any power setting.","src":[["faa-h-8083-32b","chapter 3, Induction System Filtering"]]},
{"a":"induction","q":"A cylinder runs so hot that the mixture heats up before the spark. What can happen?","o":["The oil gets thicker","The mixture can burn too soon and detonate","The engine makes more power from less fuel"],"c":1,"not":["Does oil get thicker or thinner in heat?","","Fire that comes too early pushes against the piston. Does that help?"],"why":"A mixture that is preheated can burn before its time. That leads to knocking and damage.","src":[["faa-h-8083-32b","chapter 6, Reciprocating Engine Cooling Systems"]],"lesson":"cooling"},
{"a":"induction","q":"Why do the rear cylinders of a flat engine not get only the used, hot air of the front ones?","o":["The rear cylinders have no fire in them","The propeller blows harder on the rear ones","The air falls from the space above, past each cylinder on its own"],"c":2,"not":["All cylinders burn fuel. Which way does the air move past them?","The propeller is in front. Where is the air stored before it falls between the fins?",""],"why":"The space above the engine is filled with cool air. Each cylinder gets its share from there.","src":[["busch-baffles-2020","how the air moves"],["faa-h-8083-32b","chapter 6, Cylinder Baffle and Deflector System Inspection"]],"lesson":"cooling"},
{"a":"induction","q":"A seal is in the right direction but has one deep wrinkle. What does the air do there?","o":["It leaks through the wrinkle","It pushes the wrinkle flat","Nothing, because rubber is soft"],"c":0,"not":["","The push is only a fraction of a pound. Is that enough to press out a fold?","Soft rubber seals where it touches. Does it touch in a fold?"],"why":"A fold leaves a small tunnel. One owner found that such a wrinkle was a real leak, and it could only be seen with the cowling on.","src":[["busch-baffles-2020","flexible seals; the T210 example"]],"lesson":"cooling"},
{"a":"induction","q":"A cylinder was changed last week. Now that cylinder and the one next to it run hot. What do you check first?","o":["The paint on the cowling","The intercylinder baffle between the two","The oil level in the engine"],"c":1,"not":["Paint does not cool two neighbors. What sits between them and had to come out for the job?","","Oil cools all of them alike. What do these two share?"],"why":"The baffle between them comes off for a cylinder change. It is easy to forget, and hard to see.","src":[["busch-baffles-2020","intercylinder baffles"]],"lesson":"cooling"},
{"a":"induction","q":"It is a cold morning. Somebody wants to close the cowl flaps so the engine warms up faster. What do you say?","o":["Close them halfway","Close them, and open them for takeoff","Leave them open"],"c":2,"not":["Is there enough air on the ground to take that risk? What does the handbook say about warm-up?","The engine can get too hot in places before the gauge shows it. What does the handbook say?",""],"why":"The handbook is clear: do not close cowl flaps to warm the engine up. On the ground they stay open.","src":[["faa-h-8083-30b","p. 1-14"]],"lesson":"cooling"},
{"a":"induction","q":"A fin has a rough, sharp corner where a small piece broke off. The manual allows smoothing. Why do it?","o":["A new crack could start at the sharp corner","The engine gets lighter","It looks better at the inspection"],"c":0,"not":["","A crumb of metal weighs nothing. What does metal do at a sharp notch when it shakes?","Looks do not matter here. What could grow from that corner?"],"why":"Stress collects at sharp corners. A smooth curve takes that starting point away.","src":[["faa-h-8083-32b","chapter 6, Engine Cylinder Cooling Fin Inspection"]],"lesson":"cooling"},
{"a":"induction","q":"You took a nest out this morning. When do you look again?","o":["At the next 100-hour inspection","Before the next flight","Next spring"],"c":1,"not":["What could happen between now and then, with the same bird outside?","","The bird is still looking for a home. How long would you wait?"],"why":"The place was good enough for a bird once. Check before each flight as long as the season lasts.","src":[["aopa-nest-2020","whole article"]],"lesson":"cooling"},
{"a":"induction","q":"The engine will not cool on the ground. Somebody wants to take the cowling off for the run. What happens?","o":["The fins get more air than before","The propeller turns more slowly","The air is no longer forced between the fins"],"c":2,"not":["Air takes the easy way. Without a cowling, what makes it go down between narrow fins?","The cowling does not hold the propeller. What does it do to the air?",""],"why":"Cowling and baffles make the pressure. Without them, most of the air passes by and cools little.","src":[["faa-h-8083-30b","p. 1-14"],["faa-h-8083-32b","chapter 6, Reciprocating Engine Cooling System Maintenance"]],"lesson":"cooling"},
{"a":"induction","q":"Two experts disagree about shock cooling. What do you follow at work?","o":["The manual of the engine you work on","The expert with more years","What most pilots at the airport do"],"c":0,"not":["","Years do not make a limit. What document is written for this engine?","Habits differ from airport to airport. Which document is written for this engine?"],"why":"Maintenance follows the data of the maker. An argument on the internet does not change a limit.","src":[["lycoming-sudden-cooling","whole article"]],"lesson":"cooling"},
{"a":"induction","q":"Why must an insulation blanket around a hot exhaust pipe stay free of oil?","o":["Oil makes it too heavy","Oil in the blanket can burn","Oil makes the pipe rust"],"c":1,"not":["A little weight is not the danger. What does oil do beside very hot metal?","","Oil protects from rust. What does it do beside very hot metal?"],"why":"The blanket is there to keep fuel and oil away from hot metal. Once it is soaked, it holds the fuel for a fire.","src":[["faa-h-8083-32b","chapter 6, Turbine Engine Insulation Blankets"]],"lesson":"cooling"},
{"a":"induction","q":"You found the seal folded, turned it, and saw normal temperatures. Why also write what you found?","o":["The rule limits how short an entry may be","The owner pays by the word","The next mechanic sees at once what went wrong before"],"c":2,"not":["The rule asks for certain facts, not for length. Who reads this entry next?","Nobody pays for words. Who needs this information in half a year?",""],"why":"The same fault can come back when the cowling is closed again. An entry that names the cause saves hours.","src":[["cfr-14-43","43.9(a)(1)"]],"lesson":"cooling"},
{"a":"air","q":"Which port of a compressor gives the highest pressure?","o":["The one behind the last stage","The one at the first stage","They all give the same"],"c":0,"not":["","How much has this air been squeezed yet?","Each stage squeezes a little more. What does that do from front to back?"],"why":"Each stage adds pressure and heat. The last stage gives the most of both.","src":[["faa-h-8083-32b","chapter 1, Compressor Section"]],"lesson":"bleed-air"},
{"a":"air","q":"Why does a labyrinth seal wear slowly?","o":["It is made of soft rubber","Its teeth do not rub on the shaft","It sits in cold air"],"c":1,"not":["Rubber burns near a turbine. What stops the oil here?","","Is it cold beside a turbine?"],"why":"Air fills a small gap. The air holds the oil back, not a rubbing lip.","src":[["faa-h-8083-32b","chapter 1, Turbine Engine Bearings and Seals"],["army-al0993","4.16"]],"lesson":"bleed-air"},
{"a":"air","q":"You switch the engine anti-ice on. The turbine temperature does not move. What do you suspect?","o":["The engine is stronger than others","The fuel is too cold","The valve did not move"],"c":2,"not":["Every engine pays for its air. What if no air was taken?","What does the switch control?",""],"why":"If the air does not change, the temperature does not change. Look at the valve.","src":[["bohling-tfe731","Troubleshooting Steps"]],"lesson":"bleed-air"},
{"a":"air","q":"The highest normal pressure is 45 psi. What does the proof test need?","o":["67.5 psi","45 psi","135 psi"],"c":0,"not":["","That is only the normal pressure. What factor does the rule add?","That is 3 times, for the burst test. Which factor is for proof?"],"why":"1.5 × 45 = 67.5 psi. For burst it is 3 × 45 = 135 psi.","src":[["cfr-14-25-1438","(b)"]],"lesson":"bleed-air"},
{"a":"air","q":"The ground cart is connected and blows. The APU also gives air. What is wrong?","o":["Nothing. More air is better","Only one source may feed the starter at a time","The cart must stand on the other side"],"c":1,"not":["What happens where two sources push against each other?","","Does the side matter to the air?"],"why":"The handbook says to use one source at a time.","src":[["faa-h-8083-32b","chapter 5, Air Turbine Starters"]],"lesson":"bleed-air"},
{"a":"air","q":"A compressor bleed valve stays closed at low speed. What can you hear?","o":["Nothing","A whistle from the fuel pump","A pop or a bang when the engine speeds up"],"c":2,"not":["What did the open valve do for the front blades?","Is the fuel pump part of the air path?",""],"why":"Without the bleed the front stages can stall during acceleration.","src":[["navy-14008","chapter 1, compressor stall"],["ntsb-wpr17la042","Analysis"]],"lesson":"bleed-air"},
{"a":"air","q":"The clamp has its full torque, but you still see a gap on one side. What now?","o":["Take it apart and line up the ducts","Add more torque until the gap closes","Fill the gap with sealant"],"c":0,"not":["","Is the clamp made to bend a duct?","Can sealant stand this heat and pressure?"],"why":"Torque does not repair a bad fit. Open it, line it up, use a new seal.","src":[["lyc-si1238b","alignment"],["navy-ase2","mating and alignment of flanges"]],"lesson":"bleed-air"},
{"a":"air","q":"You found the burned hole. What do you check besides the duct?","o":["The color of the paint outside","Wires and metal around it","The cabin lights"],"c":1,"not":["Hot air blew inside the wing. What was in its way?","","Are they near the duct?"],"why":"Hot air can damage wiring and weaken aluminum nearby. Inspect everything in the path of the jet.","src":[["navy-ase2","insulation protects aluminum and wiring"],["ad-2026-24-03","unsafe condition"]],"lesson":"bleed-air"},
{"a":"air","q":"You fixed the leaking seal. The next crew smells it again. Why?","o":["The new seal is too tight","They imagine it","Oil is still in the ducts"],"c":2,"not":["Would a tight seal let oil out?","Two crews wrote it down. What is left in the airplane?",""],"why":"Hot air keeps lifting old oil from the duct walls. Clean the ducts as the manual says.","src":[["ifalpa-fumes-2018","Maintenance"]],"lesson":"bleed-air"},
{"a":"air","q":"You take over a half-finished job from the night shift. What do you do first?","o":["Read the record and look at the work yourself","Start with the next step you remember","Sign for the whole job"],"c":0,"not":["","How do you know which step is next?","Did you see the whole job?"],"why":"The open steps must be clear before you go on. In the accident, the installer and the person who removed the part were not the same.","src":[["ntsb-wpr17la042","Additional information"]],"lesson":"bleed-air"},
{"a":"exhaust","q":"A pilot has a headache in winter and the cabin heat is on. The muffler looks good from outside. What do you do first?","o":["Fly again to see if it comes back","Take the heat shroud off and inspect the muffler wall","Clean the cabin air hose"],"c":1,"not":["CO can put the next pilot to sleep. Do you want to test that in the air?","","The hose may be fine. Which wall separates gas from cabin air?"],"why":"The crack that matters is hidden by the shroud. Nobody flies until the source is found.","src":[["ntsb-sa-070","What can you do?"],["faa-h-8083-31b","chapter 16, Exhaust Shroud Heaters"]],"lesson":"exhaust"},
{"a":"exhaust","q":"You see a sooty black streak beside a clamp. The clamp is tight. What is the usual cause?","o":["The fuel is too old","The clamp was painted","The two pipes do not line up"],"c":2,"not":["Old fuel would leave soot everywhere. Why only here?","Paint would burn off. What lets gas out at a tight clamp?",""],"why":"The handbook says that leaks usually come from pipes that do not line up. Loosen, move them, tighten to the torque.","src":[["faa-h-8083-32b","chapter 3, Exhaust System Inspection"]],"lesson":"exhaust"},
{"a":"exhaust","q":"Somebody drew a pencil line on a new stack. It has never been on an engine. When does the damage happen?","o":["When the pipe gets hot","As soon as the line is drawn","When the line is wiped off"],"c":0,"not":["","The line only lies on the surface now. What drives it into the metal?","Wiping takes some of it away. What makes the metal take it in?"],"why":"Heat makes the metal take in the mark. Report it before the part gets hot, and follow the manual.","src":[["faa-h-8083-32b","chapter 3, Exhaust System Inspection"]],"lesson":"exhaust"},
{"a":"exhaust","q":"An engine loses power slowly. The outside of the muffler looks good. What could be wrong with the muffler?","o":["Its shroud is too loose","A broken baffle blocks the outlet","It is too clean"],"c":1,"not":["The shroud carries cabin air. Does it stand in the way of the gas?","","Clean metal does not hold the gas back. What inside could?"],"why":"A piece of a broken baffle can cover the outlet. The gas backs up and the engine cannot breathe.","src":[["faa-ac-43-13-1b","chapter 8, par. 8-48"]],"lesson":"exhaust"},
{"a":"exhaust","q":"The muffler is plugged and at 2 psi under water. You see no bubbles. What comes next?","o":["Raise the pressure to 50 psi to be sure","Fly it wet, the heat will dry it","Dry it well before it goes back on"],"c":2,"not":["What does 50 psi do to a thin can?","Water inside eats the metal. What does the AC ask for?",""],"why":"AC 43.13-1B says to dry it thoroughly before you install it again. Trapped water causes pits.","src":[["faa-ac-43-13-1b","chapter 8, par. 8-49 c and d"]],"lesson":"exhaust"},
{"a":"exhaust","q":"An airplane used to hold full pressure up to 16,000 feet. Now it falls off at 11,000. Which fault fits?","o":["An exhaust leak in front of the turbine","A waste gate that is stuck shut","Too much oil in the engine"],"c":0,"not":["","Stuck shut gives more pressure, not less. What takes gas away from the turbine?","Does the oil level change the gas that reaches the turbine?"],"why":"Gas that escapes before the turbine does no work. The controller closes the gate earlier to make up for it, and runs out earlier.","src":[["faa-h-8083-32b","chapter 3, A Typical Turbosupercharger System"],["faa-ac-43-13-1b","chapter 8, par. 8-51"]],"lesson":"exhaust"},
{"a":"exhaust","q":"A turbocharger wheel turns stiffly, and its shaft has less play than the manual allows. What is the likely cause?","o":["The bearing is worn","Carbon has built up in the bearing","The air filter is new"],"c":1,"not":["A worn bearing gives more room. What takes room away?","","Does a filter change the play of a shaft?"],"why":"Burned oil leaves carbon. It fills the small gap, so the shaft has less room. That comes from heat and too little oil.","src":[["gauntt-turbo-2016","whole article"]],"lesson":"exhaust"},
{"a":"exhaust","q":"On a cascade reverser the sleeve slides back, but the blocker doors stay open. Where does most of the fan air go?","o":["Forward through the vanes","Into the core of the engine","Straight back as before"],"c":2,"not":["What has to stop the air before it takes the way out?","The core inlet is in front. Which way is free behind the fan?",""],"why":"The way back is still open, so the air takes it. The doors are what forces it out through the vanes.","src":[["faa-h-8083-32b","chapter 3, Thrust Reversers"]],"lesson":"exhaust"},
{"a":"exhaust","q":"The breaker of the reverser is open and tagged. Is that enough to reach in?","o":["No, the mechanical lock has to be in as well","Yes, without electricity nothing moves","Yes, if the engine is cold"],"c":0,"not":["","Oil or air pressure can move it. What holds it if a valve leaks?","A cold engine does not hold a sleeve. What does?"],"why":"The handbook asks for a mechanical lock. A breaker stops a signal. A pin stops the metal.","src":[["faa-h-8083-32b","chapter 3, Thrust Reversers"]],"lesson":"exhaust"},
{"a":"exhaust","q":"A helper puts in the new muffler. A mechanic checks it and approves it. Whose name goes in the record?","o":["Only the name of the helper","Both","Only the name of the mechanic"],"c":1,"not":["Who approves the work for flight?","","The rule asks for something when somebody else did the work. What?"],"why":"The person who did the work is named, and the person who approves it signs with number and kind of certificate.","src":[["cfr-14-43-9","(a)(3) and (4)"]],"lesson":"exhaust"},
{"a":"propeller","q":"What does a propeller synchronizer keep the same?","o":["The oil pressure of the engines","The age of the propellers","The rpm of the engines"],"c":2,"not":["Each engine has its own oil system.","Nothing can do that.",""],"why":"Engines at different speeds make a slow beat and vibration. The system brings them to the same rpm.","src":[["faa-h-8083-32b","chapter 7, Propeller Synchronization & Synchrophasing"]],"lesson":"propeller"},
{"a":"propeller","q":"Synchrophasing goes one step further than synchronizing. What does it hold?","o":["A set angle between the blades of the propellers","The same fuel flow","The same temperature on every blade of the propellers"],"c":0,"not":["","Fuel flow belongs to each engine.","Temperature matters for deicing, not for phase."],"why":"It keeps a preset angle between the master propeller and the others.","src":[["faa-h-8083-32b","chapter 7, Propeller Synchronization & Synchrophasing"]],"lesson":"propeller"},
{"a":"propeller","q":"A turboprop taxis in the beta range. What sets the blade angle?","o":["The governor","The power lever","The wind"],"c":1,"not":["The governor works in flight. In beta it does not set the angle.","","Wind can push a blade, but it does not set the pitch."],"why":"On the ground the blade angle follows the position of the power lever. Pulled further back, it gives reverse thrust.","src":[["faa-h-8083-32b","chapter 7, Turboprop Engines & Propeller Control Systems"]],"lesson":"propeller"},
{"a":"propeller","q":"When is an autofeather system normally armed?","o":["Only in cruise, high above the ground","Only during maintenance","For takeoff, approach and landing"],"c":2,"not":["In cruise the crew has height and time.","In the shop it is tested. It works in flight.",""],"why":"A dead engine close to the ground leaves no time. The system feathers the propeller by itself when power is lost.","src":[["faa-h-8083-32b","chapter 7, Autofeathering System"]],"lesson":"propeller"},
{"a":"propeller","q":"You must move a blade by hand. How do you hold it?","o":["Flat palms, standing where you do not lean","Fingers curled around the edge for a good grip","One arm through the arc, to reach the far side"],"c":0,"not":["","What happens to curled fingers when the engine kicks?","What part of your body is in the arc then?"],"why":"Flat palms slip off when the blade kicks. Standing upright lets you step away.","src":[["faa-h-8083-30b","chapter 1, p. 1-13"]],"lesson":"propeller"},
{"a":"propeller","q":"Which side of the blade does the pilot of a single-engine airplane see, with the propeller in front?","o":["The curved back","The flat face","The leading edge only"],"c":1,"not":["The curved side works like the top of a wing. Which way does it pull?","","He looks at the propeller from behind. Which broad side points at him?"],"why":"The curved side points forward, because that is the way the blade pulls. The flat face looks back at the pilot.","src":[["faa-h-8083-32b","chapter 7, Basic Propeller Principles"]],"lesson":"propeller"},
{"a":"propeller","q":"An airplane with a fixed pitch propeller starts a dive. The throttle is not touched. What does the RPM do?","o":["It stays the same","It falls","It climbs"],"c":2,"not":["What would hold it? This propeller has no governor.","The air now helps to turn the propeller. Does that load the engine more or less?",""],"why":"The faster air takes load off the blades, so the engine speeds up. Nothing changes the blade angle to stop it.","src":[["faa-h-8083-32b","chapter 7, Types of Propellers; Constant-Speed Propellers"]],"lesson":"propeller"},
{"a":"propeller","q":"Why does the governor need its own pump?","o":["Engine oil pressure is too low to hold the blades","Engine oil is too dirty","The engine pump turns the wrong way"],"c":0,"not":["","It is the same oil. What does the pump change about it?","Direction does not matter to a valve. What does a piston need?"],"why":"The piston works against strong forces. The governor pump raises the pressure to about 300 psi.","src":[["faa-h-8083-32b","chapter 7, Constant-Speed Propellers"]],"lesson":"propeller"},
{"a":"propeller","q":"The pilot pushes the propeller control forward. The spring pushes harder. What happens first?","o":["The valve goes up and oil drains","The valve goes down and oil flows to the hub","The flyweights swing out"],"c":1,"not":["Which way does the spring push the valve?","","They swing out when the RPM rises. Has it risen yet?"],"why":"The spring wins, the valve goes down, oil flattens the blades and the RPM climbs to the new setting. Then the flyweights catch up.","src":[["faa-h-8083-32b","chapter 7, Underspeed Condition; Governor System Operation"]],"lesson":"propeller"},
{"a":"propeller","q":"What is feathering good for?","o":["It cools the engine faster","It makes the good engine turn faster","It takes most of the drag off a dead engine"],"c":2,"not":["The engine has stopped. What is the trouble it now causes in flight?","Does one propeller change the other engine’s governor?",""],"why":"Flat blades on a dead engine hold the airplane back on one side. Edge-on they let the air pass.","src":[["faa-h-8083-32b","chapter 7, Feathering Propellers"]],"lesson":"propeller"},
{"a":"propeller","q":"After you set the zero, a helper climbs into the cockpit. What now?","o":["Set the zero on the hub again","Go on. The propeller did not turn","Add one degree to be safe"],"c":0,"not":["","The propeller did not turn. But did the airplane tip on its wheels?","A guess is not a measurement. How can you know the real lean?"],"why":"The airplane sinks and leans when weight moves. The zero is only good while everything stands still.","src":[["faa-h-8083-32b","chapter 7, Universal Propeller Protractor"]],"lesson":"propeller"},
{"a":"propeller","q":"The manual gives the angle at station 30. You measured at station 24. What do you get?","o":["A smaller number than at 30","A larger number than at 30","The same number"],"c":1,"not":["Remember the ramps. Where is the blade steeper?","","A blade is twisted. Can two stations have the same angle?"],"why":"Closer to the hub the blade is steeper. A right blade measured at the wrong station looks wrong.","src":[["faa-h-8083-32b","chapter 7, Basic Propeller Principles; Universal Propeller Protractor"]],"lesson":"propeller"},
{"a":"propeller","q":"The nick is smooth now. What is the last thing you do before you paint?","o":["File the other blade to match","Rub oil into it","Check the place again for a crack"],"c":2,"not":["The other blade had no nick. What would you be taking away?","Oil hides fine lines. What do you want to see?",""],"why":"If a crack had already started below the nick, polishing alone does not remove it. The circular asks for a careful inspection of the whole blade after a repair.","src":[["ac-4313-1b-ch8","paragraph 8-73"]],"lesson":"propeller"},
{"a":"propeller","q":"You removed metal from one blade. Which blade is now light?","o":["The one you filed","The other one","Neither, the metal was only dust"],"c":0,"not":["","What did you take off, and from where?","The dust came from somewhere. And it sat far from the hub, where little weight counts a lot."],"why":"The filed blade lost metal. The circular says a blade that lost any real amount of metal is balanced before use.","src":[["ac-4313-1b-ch8","paragraph 8-73"]],"lesson":"propeller"},
{"a":"propeller","q":"The bent propeller is too long for its box. What do you do?","o":["Bend the tips back a little so it fits","Find a bigger box","Cut off the bent ends"],"c":1,"not":["What would the repair shop no longer be able to see?","","A cut blade cannot be judged or repaired. What do they need to see?"],"why":"Straightening it, even in part, hides damage. The shop needs to see it exactly as it happened.","src":[["ac-4313-1b-ch8","paragraph 8-73 c; 8-93 b (3)"]],"lesson":"propeller"}
];
