// Written by tools/lesson.mjs. The bays, their lessons and the steps of each lesson.
export const BAYS = [
 {
  "id": "drones",
  "n": "Drones",
  "d": "Fly for pay, build and repair.",
  "jobs": "Drone pilot, drone technician",
  "station": "workshop",
  "lessons": [
   {
    "id": "charts",
    "t": "Charts and airspace",
    "goal": "Find a job on a sectional chart, read the airspace above it, and know when a drone flight needs approval.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the chart",
     "Find the job",
     "Two ways to say how high",
     "Read an obstacle",
     "The big blue number",
     "Read an airport",
     "Build Class D",
     "Class C has a shelf",
     "Class B, the big one",
     "Class E at the ground",
     "Where Class G ends",
     "Keep out, or keep watch",
     "Ask with LAANC",
     "Three jobs, one call"
    ],
    "tasks": 14,
    "skills": {
     "chr-01": "Read airport symbols, colors and data on a sectional chart",
     "chr-02": "Find a place by latitude and longitude",
     "chr-03": "Change between height above sea level and height above the ground",
     "chr-04": "Read obstacles and maximum elevation figures and work out a legal height",
     "chr-05": "Say where Class B, C, D, E and G airspace starts and ends",
     "chr-06": "Recognize special use airspace and name who gives permission",
     "chr-07": "Decide if a job needs approval and ask for the right height"
    }
   },
   {
    "id": "weather",
    "t": "Weather and thin air",
    "goal": "Read a weather report and a forecast, find the limits they set for a drone, and know what thin air, ice and storms do to it.",
    "time": "About 20 minutes",
    "steps": [
     "Read the report",
     "Where the wind comes from",
     "How much cloud",
     "Find the ceiling",
     "Stay under the clouds",
     "Stay beside the clouds",
     "Go or no go",
     "Read a forecast",
     "Wind meets a building",
     "Two kinds of air",
     "Before the fog",
     "Thin air",
     "Ice on the blades",
     "The life of a storm"
    ],
    "tasks": 14,
    "skills": {
     "wxr-01": "Read a METAR and a TAF group by group",
     "wxr-02": "Find the ceiling from the cloud groups",
     "wxr-03": "Keep the legal visibility and cloud distances",
     "wxr-04": "Predict rough air near buildings, hills and warm ground",
     "wxr-05": "Notice when fog, ice or a storm is on its way",
     "wxr-06": "Work out density altitude and say what it does to a propeller"
    }
   },
   {
    "id": "flight-rules",
    "t": "Rules on a real job",
    "goal": "Take one drone job from the first call to the last report, and know the Part 107 rule at each stop.",
    "time": "About 20 minutes",
    "steps": [
     "Papers before the job",
     "The night before",
     "Mark the drone",
     "The signal stops",
     "Check it before each flight",
     "Keep it in sight",
     "Higher than 400 feet",
     "People under the drone",
     "Cars on the street",
     "Drones made for people",
     "A helicopter comes",
     "After sunset",
     "What you must report",
     "Ask for a waiver"
    ],
    "tasks": 14,
    "skills": {
     "rul-01": "Check papers, dates and the label before a drone job",
     "rul-02": "Decide if a pilot is fit to fly",
     "rul-03": "Say what Remote ID sends and act when it stops",
     "rul-04": "Keep the drone in sight and inside the height limit",
     "rul-05": "Decide if a drone may fly over a person, a car or a crowd",
     "rul-06": "Give way to aircraft and light the drone after sunset",
     "rul-07": "Know what to report to the FAA and which rules can be waived"
    }
   },
   {
    "id": "airport-ops",
    "t": "Airports, radio and crew decisions",
    "goal": "Plan and fly one drone job beside a small airport without a tower: read the runway, stay out of the pattern, listen, lead the crew and know when to stop.",
    "time": "About 20 minutes",
    "steps": [
     "Read the wind cone",
     "Number the runway",
     "Follow the traffic pattern",
     "Choose the job site",
     "Tune the radio",
     "Find the airplane you hear",
     "Say it letter by letter",
     "Read the notices",
     "Understand the callout",
     "Search the sky in small pieces",
     "Answer the bad thought",
     "Go or no-go",
     "Add the load",
     "An airplane nobody heard"
    ],
    "tasks": 14,
    "skills": {
     "apt-01": "Read runway numbers and a wind cone and say which way airplanes land",
     "apt-02": "Name the legs of the traffic pattern and choose a job site away from them",
     "apt-03": "Listen on the CTAF and find an airplane from its call",
     "apt-04": "Read a NOTAM and decide if it changes the job",
     "apt-05": "Search the sky and give a clear callout",
     "apt-06": "Stop a flight for a bad thought, a tired pilot or a broken limit",
     "apt-07": "Work out what an extra load does to flight time"
    }
   },
   {
    "id": "drone-build",
    "t": "Build and bench test a drone",
    "goal": "Build a quadcopter, prove its wiring, motors and balance on the bench with the props off, and store its battery safely.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the kit",
     "Pick the motor screw",
     "One drop, one place",
     "Plus to plus",
     "Find the short",
     "First power",
     "Which way is front?",
     "Teach it level",
     "Motors in order",
     "One turns the wrong way",
     "Which prop fits?",
     "Find the balance point",
     "Reject a battery",
     "Put the battery to sleep"
    ],
    "tasks": 14,
    "skills": {
     "bld-01": "Name the parts of a quadcopter and say what each one does",
     "bld-02": "Choose a motor screw and lock it so it stays",
     "bld-03": "Wire a battery plug and find a short before power goes in",
     "bld-04": "Give a new build its first power through a current limit",
     "bld-05": "Mount and level a flight controller",
     "bld-06": "Prove motor order, motor direction and propeller fit",
     "bld-07": "Balance a drone and look after its lithium battery"
    }
   },
   {
    "id": "firmware",
    "t": "Firmware, radio and failsafe",
    "goal": "Load the right firmware, bind and check the radio, and prove that the drone does the right thing when the signal or the battery fails.",
    "time": "About 20 minutes",
    "steps": [
     "Before the cable",
     "Save it before you change it",
     "The file for this board",
     "What a saved file cannot promise",
     "A place for the compass",
     "A receiver that can bind",
     "Move a stick, watch the bar",
     "A flight mode on every click",
     "The switch that arms",
     "What silence sounds like",
     "Turn the radio off and prove it",
     "Leave enough to come home",
     "Thirty paces",
     "Write down what is in it"
    ],
    "tasks": 14,
    "skills": {
     "fwr-01": "Make a drone safe for bench work and save its settings",
     "fwr-02": "Choose and load the firmware for the exact board",
     "fwr-03": "Calibrate the sensors in the right place",
     "fwr-04": "Bind a receiver and check every channel",
     "fwr-05": "Put flight modes and arming on the right switches",
     "fwr-06": "Set the failsafes and prove them",
     "fwr-07": "Test the radio range and record the setup"
    }
   },
   {
    "id": "remote-id",
    "t": "Install and prove Remote ID",
    "goal": "Choose, mount, power, register and test a Remote ID module, and know what to do when it does not work.",
    "time": "About 20 minutes",
    "steps": [
     "Who needs it",
     "Built in or added on",
     "Is this one on the list?",
     "A place on the drone",
     "Stand the antenna up",
     "Five volts, not sixteen",
     "Do they disturb each other?",
     "The number on the form",
     "It keeps searching",
     "As far as you can see",
     "No light at all",
     "One module, two drones",
     "A field without Remote ID",
     "Once, or every time?"
    ],
    "tasks": 14,
    "skills": {
     "rid-01": "Decide whether a drone needs Remote ID and which kind",
     "rid-02": "Check a module against the FAA list by model and serial number",
     "rid-03": "Mount a module and its antenna in the right place",
     "rid-04": "Power a module and test for interference",
     "rid-05": "Register the serial number and move a module between drones",
     "rid-06": "Prove that the module works before takeoff and find out why it does not",
     "rid-07": "Fly within the limits of a module or of a recognized area"
    }
   },
   {
    "id": "drone-faults",
    "t": "Find the fault and fix it",
    "goal": "Find the real cause of seven common drone faults with simple tests, fix each one, and prove the repair before the drone goes back to work.",
    "time": "About 20 minutes",
    "steps": [
     "Read the report first",
     "Swap one thing",
     "Three wires, three readings",
     "Tug every plug",
     "Find the shaky flight",
     "Check the props",
     "Is the shaft bent?",
     "Move the compass away",
     "The log that just stops",
     "Find the weak cell",
     "Two props traded places",
     "Prove it, in order",
     "The first hover",
     "Write it down"
    ],
    "tasks": 14,
    "skills": {
     "flt-01": "Read a pilot’s report and make the drone safe to test",
     "flt-02": "Trace a dead motor to one wire by swapping and measuring",
     "flt-03": "Find a loose connection",
     "flt-04": "Read a vibration log and find the part that shakes",
     "flt-05": "Move a compass out of magnetic interference",
     "flt-06": "Find a weak battery cell from a flight log and a load test",
     "flt-07": "Prove a repair step by step and record it"
    }
   },
   {
    "id": "survey",
    "t": "Plan a survey and deliver the data",
    "goal": "Plan a drone mapping flight from the first look at the site to a map with a proven error, and deliver it in a package the client can use.",
    "time": "About 20 minutes",
    "steps": [
     "Walk the site first",
     "How high do you fly?",
     "Photos have to overlap",
     "Pick the flight plan",
     "Follow the ground",
     "Place a control target",
     "Spread them out",
     "Pick the hour",
     "Go or no go",
     "Bring it home with power left",
     "Look before you leave",
     "Read the error report",
     "Protect the neighbors",
     "Name it and send it"
    ],
    "tasks": 14,
    "skills": {
     "srv-01": "Look over a site and decide go or no go",
     "srv-02": "Set the flight height from the ground sample distance",
     "srv-03": "Plan overlap and flight lines over flat ground and hills",
     "srv-04": "Lay out control points and check points",
     "srv-05": "Plan battery swaps and check the photos on site",
     "srv-06": "Read an error report and find the bad point",
     "srv-07": "Protect privacy and deliver a complete package"
    }
   },
   {
    "id": "thermal",
    "t": "Thermal inspection",
    "goal": "Take a thermal picture from a drone that shows real heat, tell a fault from a false spot on a roof, a solar array and a power pole, and report only what you measured.",
    "time": "About 20 minutes",
    "steps": [
     "What does the camera see?",
     "Shiny metal lies",
     "Set the emissivity",
     "How close is close enough?",
     "Look straight at the glass",
     "Wait for the sun",
     "The spot that moves",
     "Set the scale",
     "Compare like with like",
     "Match the normal photo",
     "Come back at night",
     "Wet roof or warm vent?",
     "Three clamps, one load",
     "Write what you know"
    ],
    "tasks": 14,
    "skills": {
     "thr-01": "Explain what a thermal camera measures and what it cannot see",
     "thr-02": "Set emissivity and spot false readings from shiny surfaces",
     "thr-03": "Choose height, angle and time for a thermal flight",
     "thr-05": "Compare like parts and tell a fault from a normal warm part",
     "thr-04": "Set the span and level of a thermal picture",
     "thr-07": "Write a thermal finding with pictures, numbers and limits",
     "thr-06": "Find a wet roof area and know what proves it"
    }
   },
   {
    "id": "drone-business",
    "t": "Quote it, insure it, sign it",
    "goal": "Take one drone job from the phone call to the paid invoice: scope, checks, cost, price, quote, insurance, agreement, change, bill and taxes.",
    "time": "About 20 minutes",
    "steps": [
     "Answer the phone",
     "Check before you price",
     "Whose roof is it?",
     "Count all the hours",
     "What one hour in the air costs",
     "A price that keeps you flying",
     "A quote with nothing missing",
     "Which policy pays for the car?",
     "Read the certificate",
     "The wind did not sign",
     "Who owns the pictures?",
     "One more roof, please",
     "Send a bill that gets paid",
     "Money that is not yours"
    ],
    "tasks": 14,
    "skills": {
     "biz-01": "Write the scope of a drone job from a phone call",
     "biz-02": "Check that a job is legal, safe and allowed before naming a price",
     "biz-03": "Work out the cost of a job from hours, travel, gear and yearly bills",
     "biz-04": "Set a price and write a complete quote",
     "biz-05": "Tell liability from hull insurance and read a certificate",
     "biz-06": "Name the lines that a service agreement needs, and handle a change of scope",
     "biz-07": "Send a complete invoice, keep records and set tax money aside"
    }
   }
  ]
 },
 {
  "id": "electrical",
  "n": "Electrical bench",
  "d": "Solder, wire and test.",
  "jobs": "Electronics assembler, test technician, avionics",
  "station": "solder",
  "lessons": [
   {
    "id": "electricity",
    "t": "Electricity and the meter",
    "goal": "Set up a multimeter, measure a live 28 volt circuit safely, and find what is wrong with it.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the circuit",
     "Push, flow and resistance",
     "Three jacks, one home",
     "Set the dial",
     "Live, dead, live",
     "Volts are measured across",
     "Amps are measured in line",
     "The most common mistake",
     "Find the blown fuse",
     "Before you measure ohms",
     "Why is the lamp dim?",
     "Clean the joint",
     "The breaker keeps popping",
     "Follow the voltage"
    ],
    "tasks": 14,
    "skills": {
     "ele-01": "Trace a circuit and name what each part does",
     "ele-02": "Work out volts, amps and ohms with Ohm’s law",
     "ele-03": "Set up a multimeter: dial, jacks and leads",
     "ele-04": "Prove that a circuit is dead before touching it",
     "ele-05": "Measure voltage, current, resistance and continuity",
     "ele-06": "Find an open or a bad joint by following the voltage",
     "ele-07": "Choose circuit protection that fits the wire"
    }
   },
   {
    "id": "schematics",
    "t": "Schematics and wire lists",
    "goal": "Read a schematic and a wire list, follow a circuit from the bus to ground, and find where paper and hardware do not agree.",
    "time": "About 20 minutes",
    "steps": [
     "Two pictures of one circuit",
     "Names from the drawing",
     "Find it by zone",
     "Follow the current",
     "Read a wire number",
     "The wire that goes to ground",
     "Marks you can find",
     "Find the pin",
     "Mate P1 and J1",
     "Is this the right revision?",
     "List against drawing",
     "Drawing against hardware",
     "Paper and metal do not agree",
     "Use the drawing to find a fault"
    ],
    "tasks": 14,
    "skills": {
     "sch-01": "Match schematic symbols and reference designators to real parts",
     "sch-03": "Find a place on a drawing by its zone",
     "sch-02": "Trace a circuit from the bus to ground",
     "sch-04": "Read an aircraft wire number and check its marks",
     "sch-05": "Find a connector pin and mate a plug by its key",
     "sch-06": "Check that a drawing is the right revision",
     "sch-07": "Compare drawing, wire list and hardware, and report a mismatch"
    }
   },
   {
    "id": "static",
    "t": "Static and clean handling",
    "goal": "Protect a circuit board from static, dirt and damp air, from the wrist strap test to the closed tote.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the protected area",
     "The spark you never feel",
     "Put the strap on",
     "Which strap may go to work?",
     "It passed this morning",
     "One ground for all",
     "Keep plastic away",
     "Air that is too dry",
     "When plastic must stay",
     "Damp chips crack",
     "Choose the gloves",
     "Where your fingers go",
     "Somebody touched the contacts",
     "Pack it for the trip"
    ],
    "tasks": 14,
    "skills": {
     "esd-01": "Set up a static protected area and keep out what does not belong",
     "esd-02": "Explain how static harms a part that still looks good",
     "esd-03": "Wear, test and log a wrist strap, and act when it fails",
     "esd-04": "Connect people, mat and tools to one common ground",
     "esd-05": "Control plastic and dry air with distance, humidity and an ionizer",
     "esd-06": "Keep parts and boards dry and clean",
     "esd-07": "Hold, pack and move a board without harming it"
    }
   },
   {
    "id": "soldering",
    "t": "Solder a through-hole joint",
    "goal": "Solder one through-hole joint from start to finish, judge it against others, clean it, and take solder off again.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the station",
     "Pick the tip",
     "Keep the tip bright",
     "Take the gold off",
     "How much lead comes through",
     "Put flux where solder must go",
     "Heat both at once",
     "Feed the solder",
     "Hold still",
     "Judge six joints",
     "The one that moved",
     "Clean it off",
     "Take solder away",
     "Before you eat"
    ],
    "tasks": 14,
    "skills": {
     "sol-01": "Set up a safe soldering bench and keep lead out of your body",
     "sol-02": "Choose, clean and tin a soldering tip",
     "sol-03": "Prepare a lead: remove the gold, set its length, add flux",
     "sol-04": "Heat, feed and cool a through-hole joint",
     "sol-05": "Judge a joint and name what went wrong",
     "sol-06": "Clean a joint and remove solder without harming the board"
    }
   },
   {
    "id": "surface-mount",
    "t": "Surface mount and rework",
    "goal": "Place and solder surface mount parts, judge the joints, and take a chip off without harming the board.",
    "time": "About 20 minutes",
    "steps": [
     "Five parts, no holes",
     "Let the paste get warm",
     "Line up the stencil",
     "Place three chips",
     "Find pin 1",
     "Tack two corners",
     "Drag along the row",
     "Open a bridge",
     "The chip that stood up",
     "Look at the heel",
     "Tilt the board",
     "Before you take it off",
     "Hot air",
     "Look at the pads"
    ],
    "tasks": 14,
    "skills": {
     "smt-01": "Tell surface mount parts apart and find their polarity and pin 1",
     "smt-02": "Handle solder paste and print it through a stencil",
     "smt-03": "Place parts and judge how far they hang over a pad",
     "smt-04": "Tack and drag solder a gull-wing chip and open a bridge",
     "smt-05": "Inspect chip and gull-wing joints and explain a tombstone",
     "smt-06": "Take a chip off with hot air and protect the pads"
    }
   },
   {
    "id": "harness",
    "t": "Build a wire harness",
    "goal": "Strip, crimp, load, lace and test a wire harness, and tell a good one from a bad one.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the harness",
     "Strip the right length",
     "One bad strand",
     "What the ratchet is for",
     "Make the crimp",
     "Judge four crimps",
     "Pull one apart",
     "Three samples",
     "Read the list, load the pin",
     "Push test every pin",
     "How far apart are the ties?",
     "Tie the knot",
     "Tie at the breakout",
     "Three tests, one order",
     "Find the fault"
    ],
    "tasks": 15,
    "skills": {
     "har-01": "Name the parts of a harness and read its wire list",
     "har-02": "Strip a stranded wire to length without harming it",
     "har-03": "Make a full crimp and judge it by eye",
     "har-04": "Prove a crimp with a pull test and act on a failure",
     "har-05": "Load, seat and push test contacts in a connector",
     "har-06": "Lace a bundle with the right knot and spacing",
     "har-07": "Test a finished harness in a safe order and find a crossed wire"
    }
   },
   {
    "id": "box-test",
    "t": "Test and troubleshoot a box",
    "goal": "Test an electronics box from a written procedure, find the fault with few measurements, prove its cause and test it again.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the box",
     "Read before you touch",
     "Test the cable first",
     "Mate the connector",
     "Ohms before volts",
     "Set the current limit",
     "The first look at power",
     "When the limit catches it",
     "Where the black probe goes",
     "Cut it in half",
     "And in half again",
     "Part or joint?",
     "Repair in the right order",
     "Test it again"
    ],
    "tasks": 14,
    "skills": {
     "box-01": "Follow a written test procedure and check the test equipment first",
     "box-02": "Prove a cable safe and mate a connector in the right order",
     "box-03": "Check a box for shorts with the power off",
     "box-04": "Set a power supply and its current limit, and read the first current",
     "box-05": "Measure test points against the return",
     "box-06": "Find a fault with the half-split method and prove its cause",
     "box-07": "Report, repair, retest and record a failure"
    }
   }
  ]
 },
 {
  "id": "structures",
  "n": "Assembly and structures",
  "d": "Fasten, rivet, seal and laminate.",
  "jobs": "Structures and composite technician",
  "station": "hangar",
  "lessons": [
   {
    "id": "tool-control",
    "t": "Tool control and loose objects",
    "goal": "Keep every tool and every loose object out of the aircraft, and know what to do when the count is wrong.",
    "time": "About 20 minutes",
    "steps": [
     "Every tool has one home",
     "Count in",
     "No tool, no tag",
     "Carry only what the job needs",
     "Close the open line",
     "Before you walk away",
     "Count out",
     "What stops now",
     "Four moves in order",
     "Look where you cannot see",
     "In front of the fan",
     "The FOD walk",
     "A report somebody can use",
     "Hand it over"
    ],
    "tasks": 14,
    "skills": {
     "fod-01": "Count tools in and out and see at once what is missing",
     "fod-02": "Choose what goes to the aircraft and what stays behind",
     "fod-03": "Protect open lines and clean as you go",
     "fod-04": "Stop the work when a tool is missing and report it",
     "fod-05": "Search an area so that nothing is skipped",
     "fod-06": "Find loose objects at an inlet and on a ramp",
     "fod-07": "Write a lost tool report and hand over a work site"
    }
   },
   {
    "id": "torque",
    "t": "Fasteners and torque",
    "goal": "Pick the right bolt and nut, tighten them to the right torque, and know when a joint is not good.",
    "time": "About 20 minutes",
    "steps": [
     "Read the head",
     "Read the number",
     "How long is right?",
     "Put it together",
     "Which nut goes here?",
     "A bolt is a spring",
     "One drop of oil",
     "Measure the drag",
     "Set the wrench",
     "Where the hand goes",
     "A longer wrench lies",
     "Across, not around",
     "What the paint tells you",
     "Too far"
    ],
    "tasks": 14,
    "skills": {
     "trq-01": "Identify an aircraft bolt by its head marks and part number",
     "trq-02": "Choose the right grip length, washer and nut for a joint",
     "trq-03": "Prepare threads and assemble a bolted joint in order",
     "trq-04": "Explain what torque does to a bolt and find its limits in a table",
     "trq-05": "Measure drag and set a torque wrench for it",
     "trq-06": "Use a click wrench and a crowfoot without a false reading",
     "trq-07": "Tighten a bolt pattern in order, mark it, and act on a bad joint"
    }
   },
   {
    "id": "safety-wire",
    "t": "Safety wire and cotter pins",
    "goal": "Lock bolts with safety wire and nuts with cotter pins, and spot a lock that does not hold.",
    "time": "About 20 minutes",
    "steps": [
     "How a bolt gets loose",
     "Which way does it pull?",
     "Pick the wire",
     "The hole points the wrong way",
     "Where the wire comes out",
     "Before you cut",
     "How many twists?",
     "The pigtail",
     "How many on one wire?",
     "Pass one, reject three",
     "A slot meets a hole",
     "Bend it right",
     "The cable in between",
     "The whole job"
    ],
    "tasks": 14,
    "skills": {
     "saf-01": "Explain what safety wire does and which way it must pull",
     "saf-02": "Choose the right wire for the part and the hole",
     "saf-03": "Keep the torque right while lining up holes and slots",
     "saf-04": "Install double twist wire with even twists and a safe pigtail",
     "saf-05": "Protect eyes and hands when cutting wire",
     "saf-06": "Judge a finished wire or cotter pin and give the reason",
     "saf-07": "Check a turnbuckle and its lock"
    }
   },
   {
    "id": "rivets",
    "t": "Drill and rivet",
    "goal": "Lay out, drill, drive, judge and remove an aircraft rivet, and say why each step is there.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the joint",
     "Read the head",
     "Choose the length",
     "Place the next rivet",
     "Pick the drill bit",
     "Hold the drill square",
     "Four tools, one order",
     "Flush rivets in thin skin",
     "Where the bucking bar goes",
     "Listen for the taps",
     "Drive the rivet",
     "Judge four driven heads",
     "Take one out",
     "The hole got bigger"
    ],
    "tasks": 14,
    "skills": {
     "riv-01": "Name the parts of a riveted joint and read a rivet callout and head mark",
     "riv-02": "Work out rivet length, edge distance and spacing from the shank diameter",
     "riv-03": "Pick the drill bit and make a square, clean hole",
     "riv-04": "Choose between a countersink and a dimple for a flush rivet",
     "riv-05": "Work safely as a gunner and bucker team",
     "riv-06": "Measure and judge a shop head",
     "riv-07": "Take out a bad rivet and choose its replacement"
    }
   },
   {
    "id": "sealant",
    "t": "Sealant and electrical bonding",
    "goal": "Seal a joint with no leak path, and give electricity a clean metal path around it.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the sealed joint",
     "Pick the right kit",
     "Clean, then dry at once",
     "Weigh the mix",
     "The warm shop",
     "Cover the whole face",
     "Hold the gun right",
     "Judge three fillets",
     "Is it ready?",
     "Find the leak path",
     "A path for electricity",
     "Bare metal under the lug",
     "Read the milliohms",
     "One strap is broken"
    ],
    "tasks": 14,
    "skills": {
     "sea-01": "Name the seals in a joint and say what each one holds back",
     "sea-02": "Choose a kit, weigh the mix and work out the time it gives you",
     "sea-03": "Clean a surface so that sealant sticks",
     "sea-04": "Lay a faying surface seal and a fillet with no voids",
     "sea-05": "Judge a cured seal and repair a bad spot",
     "sea-06": "Install a bonding jumper on clean metal and protect it again",
     "sea-07": "Read a bonding meter and compare the number with the limit"
    }
   },
   {
    "id": "composites",
    "t": "Carbon fiber layup and repair",
    "goal": "Lay up a carbon fiber part that is right on the inside, and plan a repair that carries load.",
    "time": "About 20 minutes",
    "steps": [
     "Fibers have a direction",
     "Turn the ply to its angle",
     "Make the stack a mirror",
     "How long was it out?",
     "Let it warm up in the bag",
     "Count the films",
     "Build the vacuum bag",
     "Find the leak",
     "Heat it at the right speed",
     "Tap and listen",
     "Sand a long, flat taper",
     "Lay in the repair plies",
     "Keep the dust out of you",
     "Carbon and aluminum"
    ],
    "tasks": 14,
    "skills": {
     "cmp-01": "Read fiber direction and explain what each angle carries",
     "cmp-02": "Lay a stack to a ply table with the warp clock, films out",
     "cmp-03": "Track out time and thaw prepreg without wetting it",
     "cmp-04": "Build a vacuum bag in order and prove that it holds",
     "cmp-05": "Work out a cure ramp and read a cure chart",
     "cmp-06": "Find a disbond by tapping and plan a tapered repair",
     "cmp-07": "Control carbon dust and keep carbon away from bare aluminum"
    }
   }
  ]
 },
 {
  "id": "quality",
  "n": "Quality",
  "d": "Read it, measure it, decide.",
  "jobs": "Inspector, machinist, CNC operator",
  "station": "quality",
  "lessons": [
   {
    "id": "blueprint",
    "t": "Read the print",
    "goal": "Read an engineering drawing beside the real part: title block, views, lines, sections, tolerances, notes, balloons and revisions.",
    "time": "About 20 minutes",
    "steps": [
     "Read the corner first",
     "Find the front",
     "Put the top view back",
     "Dashed lines",
     "Cut it open",
     "Never measure the paper",
     "Set the caliper",
     "How far off may it be?",
     "One note, four holes",
     "Notes are orders",
     "Follow the balloons",
     "Which print is good?",
     "Find the good bracket"
    ],
    "tasks": 13,
    "skills": {
     "prt-01": "Read the title block and check that the print is the right revision",
     "prt-02": "Match the views on a print to the real part",
     "prt-03": "Read line types and section views",
     "prt-04": "Find a size and its tolerance on a print",
     "prt-05": "Read notes and hole callouts and count what they cover",
     "prt-06": "Lay out a kit from an assembly drawing and its parts list"
    }
   },
   {
    "id": "tolerances",
    "t": "Geometric tolerances",
    "goal": "See geometric tolerances as zones in 3D: datums, flatness, squareness, position, bonus tolerance, runout and profile.",
    "time": "About 20 minutes",
    "steps": [
     "A sentence in boxes",
     "Three, two, one",
     "The last stop",
     "How flat is flat?",
     "Square to what?",
     "A zone for a hole",
     "Why round beats square",
     "The most metal",
     "The bonus",
     "Pick the gauge pin",
     "One full turn",
     "Stay in the band",
     "Pass or fail?"
    ],
    "tasks": 13,
    "skills": {
     "gdt-01": "Read a feature control frame from left to right",
     "gdt-02": "Seat a part on its datums in the right order",
     "gdt-03": "Judge flatness and squareness with a zone",
     "gdt-04": "Check the position of a hole against a round zone",
     "gdt-05": "Work out bonus tolerance and the size of a gauge pin",
     "gdt-06": "Measure runout with an indicator and judge a profile"
    }
   },
   {
    "id": "measuring",
    "t": "Measure to a thousandth",
    "goal": "Read a micrometer to a ten-thousandth, check that it tells the truth, and pick the right tool for a tolerance.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the micrometer",
     "Set a size",
     "Read what it shows",
     "The fourth number",
     "Look straight at it",
     "Clean it, then trust it",
     "Check it at a known size",
     "The same squeeze each time",
     "More than one place",
     "Let it cool",
     "Four tools in one",
     "Rock the bore gauge",
     "Pick the tool for the job",
     "Is it allowed on the job?"
    ],
    "tasks": 14,
    "skills": {
     "mea-01": "Name the parts of a micrometer and say what each one does",
     "mea-02": "Read a micrometer to 0.001 and 0.0001 inch",
     "mea-03": "Check a measuring tool at zero, at a known size and by its calibration label",
     "mea-04": "Measure with a light, even squeeze, in more than one place",
     "mea-05": "Correct for heat, or wait until the part is ready",
     "mea-06": "Use a caliper and a bore gauge the right way",
     "mea-07": "Choose a tool that is fine enough for the tolerance"
    }
   },
   {
    "id": "first-article",
    "t": "First article inspection",
    "goal": "Balloon a drawing, inspect the first production part line by line, and handle the one result that fails.",
    "time": "About 20 minutes",
    "steps": [
     "Which part counts?",
     "One balloon for each requirement",
     "Pick the tool",
     "Read it and write it",
     "A number, not a word",
     "Match the metal to its paper",
     "What you cannot see afterward",
     "Find the line that fails",
     "The pressure is on",
     "What happens next?",
     "Does this change count?",
     "How long is too long?",
     "Put your name to it"
    ],
    "tasks": 13,
    "skills": {
     "fai-01": "Say what a first article proves and which part to use for it",
     "fai-02": "Balloon a drawing so that every size and note has a number",
     "fai-03": "Pick a tool for each requirement and record the real number",
     "fai-04": "Match a material and a special process to their certificates",
     "fai-05": "Find a result that is out of limits and act on it honestly",
     "fai-06": "Decide when a first article is due again, in full or in part",
     "fai-07": "Sign a report as the one who measured or the one who reviewed"
    }
   },
   {
    "id": "nonconformance",
    "t": "Bad parts, traceability and root cause",
    "goal": "Hold a bad part, report it, trace every part like it, and remove the cause.",
    "time": "About 20 minutes",
    "steps": [
     "Find the bad part",
     "Tag it",
     "Set it apart",
     "Write the report",
     "How many are bad?",
     "Who decides?",
     "Rework, repair, scrap or use as is",
     "Read the traveler",
     "Trace it forward",
     "A part that lies",
     "Go and look",
     "Five whys",
     "Fix the cause",
     "Prove that it worked"
    ],
    "tasks": 14,
    "skills": {
     "ncr-01": "Spot a part that does not meet its requirement, tag it and set it apart",
     "ncr-02": "Write a report with requirement, finding, quantity and evidence",
     "ncr-03": "Tell rework, repair, use as is and scrap apart, and say who decides",
     "ncr-04": "Trace a bad lot back to what changed and forward to every suspect part",
     "ncr-05": "Recognize a suspect part and keep it from going back into trade",
     "ncr-06": "Ask why until the answer is a cause that the shop can remove",
     "ncr-07": "Choose a corrective action and prove that it worked"
    }
   }
  ]
 },
 {
  "id": "aircraft",
  "n": "Aircraft",
  "d": "Systems, inspection and the logbook.",
  "jobs": "Aircraft mechanic",
  "station": "hangar",
  "lessons": [
   {
    "id": "how-it-flies",
    "t": "How it flies and what every system does",
    "goal": "Explain what makes an airplane fly, turn and stay steady, and what its main systems do.",
    "time": "About 20 minutes",
    "steps": [
     "What holds it up",
     "The angle that makes lift",
     "Too much angle",
     "Roll into a turn",
     "Three axes, three surfaces",
     "Let the trim hold it",
     "Slower with flaps",
     "Where the weight has to sit",
     "Follow the fuel",
     "Pressure needs a way out",
     "Who feeds the bus?",
     "Air for the cabin",
     "The gauges disagree",
     "When the pitot tube is shut"
    ],
    "tasks": 14,
    "skills": {
     "fly-01": "Explain how a wing makes lift and what angle of attack does",
     "fly-02": "Recognize a stall and say what ends it",
     "fly-03": "Match each control surface to the way it turns the airplane",
     "fly-04": "Explain what trim and flaps do for the pilot",
     "fly-05": "Tell why the center of gravity sits ahead of the center of lift",
     "fly-06": "Trace the fuel, hydraulic, electrical and cabin air systems and name their main parts",
     "fly-07": "Find a blocked static port or pitot tube from what the gauges show"
    }
   },
   {
    "id": "ground-handling",
    "t": "Ground handling and hangar safety",
    "goal": "Move, park, fuel and jack an airplane without hurting anyone, and act right when something goes wrong.",
    "time": "About 20 minutes",
    "steps": [
     "The way to the door",
     "Two engines are running",
     "Block the wheels",
     "How far may it turn?",
     "Who watches the wing?",
     "Where the pilot can see you",
     "One of them says stop",
     "Bring it in",
     "Four cables before fuel",
     "Fuel on the ground",
     "Pick the right extinguisher",
     "One jack is not safe",
     "Lock it before you reach in",
     "How long can your ears take it?"
    ],
    "tasks": 14,
    "skills": {
     "gnd-01": "Stay clear of propeller, intake and exhaust zones",
     "gnd-02": "Chock and tow an airplane inside its limits with the right people in place",
     "gnd-03": "Give and read the basic marshalling signals",
     "gnd-04": "Ground and bond an airplane before fueling and act on a spill",
     "gnd-05": "Match a fire to the right extinguisher",
     "gnd-06": "Check a jack’s safety collar and lock out a system before work",
     "gnd-07": "Choose hearing and eye protection from the noise and the job"
    }
   },
   {
    "id": "weight-balance",
    "t": "Weight and balance",
    "goal": "Weigh an airplane, find its center of gravity, and load it so that it stays inside its limits.",
    "time": "About 20 minutes",
    "steps": [
     "What does not belong?",
     "Make it level",
     "Not all of it is airplane",
     "The real number",
     "Where do you measure from?",
     "Measure the arm",
     "From weights to one point",
     "Does it really balance?",
     "Where do the bags go?",
     "How much fuel fits?",
     "Where does it land?",
     "Nobody in the back",
     "New radio, new numbers",
     "One thing is missing"
    ],
    "tasks": 14,
    "skills": {
     "wnb-01": "Prepare an airplane for weighing: clean, drained, level",
     "wnb-02": "Find net weights and arms from scales, tare and datum",
     "wnb-03": "Calculate moments and the empty weight center of gravity",
     "wnb-04": "Load an airplane so that it stays inside its envelope from takeoff to landing",
     "wnb-05": "Calculate the ballast that brings an airplane back inside its limits",
     "wnb-06": "Work out and sign a revision after an equipment change"
    }
   },
   {
    "id": "hydraulics",
    "t": "Hydraulics and landing gear",
    "goal": "Make pressure, limit it, store it and steer it, then swing a landing gear on jacks and lock it.",
    "time": "About 20 minutes",
    "steps": [
     "Follow the pressure",
     "Pressure times area",
     "Set the relief valve",
     "Pressure in storage",
     "Steer the fluid",
     "Which fluid goes in?",
     "Look for a leak",
     "How much may leak?",
     "Pump up the strut",
     "Get the air out",
     "What a tire tells you",
     "Before the gear swings",
     "Swing it slowly",
     "Lock it down"
    ],
    "tasks": 14,
    "skills": {
     "hyd-01": "Name the parts of a hydraulic system and say what each one does",
     "hyd-02": "Work out force from pressure and area",
     "hyd-03": "Choose the right hydraulic fluid and keep it clean",
     "hyd-04": "Look for a hydraulic leak safely and judge what may stay",
     "hyd-05": "Service a shock strut and bleed a brake",
     "hyd-06": "Read the wear on an aircraft tire",
     "hyd-07": "Run a gear swing on jacks and lock the gear for ground work"
    }
   },
   {
    "id": "turbine",
    "t": "Turbine engine and borescope",
    "goal": "Follow the air through a turbofan, start it without cooking it, and find a cracked blade with a camera.",
    "time": "About 20 minutes",
    "steps": [
     "Follow the air",
     "Where the squeeze ends",
     "The hardest place to live",
     "Most of the air goes around",
     "Look before you start",
     "Start it",
     "Too hot, too fast",
     "Which one is stuck?",
     "Let it cool down",
     "Send the camera in",
     "Turn the core",
     "What may stay?",
     "Ask the oil",
     "Wash it"
    ],
    "tasks": 14,
    "skills": {
     "tur-01": "Follow the air through a turbofan and name each section",
     "tur-02": "Say where pressure and temperature rise and fall along the core",
     "tur-03": "Keep foreign objects out of an engine",
     "tur-04": "Run a normal start and spot a hot start and a hung start",
     "tur-05": "Use a borescope and match the picture to the place",
     "tur-06": "Judge blade damage by its shape and place",
     "tur-07": "Read a chip detector and prepare a compressor wash"
    }
   },
   {
    "id": "corrosion",
    "t": "Corrosion, inspection and the logbook",
    "goal": "Find corrosion, clean it off, measure what is left, protect the metal, and write an entry that holds up.",
    "time": "About 20 minutes",
    "steps": [
     "Every metal has its own color",
     "Take one thing away",
     "Where does water wait?",
     "Hold the light low",
     "What may touch it?",
     "How deep did it go?",
     "Put the coat back on",
     "Let the crack show itself",
     "Feel under the paint",
     "Is this rule for you?",
     "When is it due again?",
     "Who may sign the annual?",
     "What is missing here?",
     "Close it out"
    ],
    "tasks": 14,
    "skills": {
     "cor-01": "Name corrosion by its color and say what feeds it",
     "cor-02": "Search the places where water and corrosion hide",
     "cor-03": "Remove corrosion with the right tool and measure what is left",
     "cor-04": "Protect clean metal again",
     "cor-05": "Explain what dye penetrant and eddy current can find",
     "cor-06": "Decide if a directive applies and when an inspection is due",
     "cor-07": "Write a complete maintenance entry and say who may sign"
    }
   }
  ]
 }
];
