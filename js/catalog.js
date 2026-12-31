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
 },
 {
  "id": "powerplant",
  "n": "Engines and propellers",
  "d": "Piston engines, turbines and the systems that keep them running.",
  "jobs": "Aircraft mechanic",
  "station": "hangar",
  "lessons": [
   {
    "id": "piston",
    "t": "Inside a piston engine",
    "goal": "Turn a flat four aircraft engine by hand, name what moves, work out its size and power, and know why its propeller can hurt you with the key off.",
    "time": "About 20 minutes",
    "steps": [
     "From fire to propeller",
     "The intake stroke",
     "Four cylinders, four jobs",
     "Light it early",
     "Both valves open",
     "Half as fast",
     "How a valve gets pushed",
     "Who fires next?",
     "How big is it?",
     "How hard does it squeeze?",
     "What is horsepower?",
     "The key says OFF",
     "The propeller stops dead",
     "Read the pistons"
    ],
    "tasks": 14,
    "skills": {
     "pis-01": "Name the main parts of a flat four and follow the push from piston to propeller",
     "pis-02": "Tell which stroke a cylinder is in from its valves and its piston",
     "pis-03": "Say when the spark must come, and tell detonation from preignition",
     "pis-04": "Follow the valve train from cam lobe to valve and explain half speed and overlap",
     "pis-05": "Number the cylinders and use a firing order",
     "pis-06": "Work out displacement, compression ratio and brake horsepower",
     "pis-07": "Treat every propeller as live, and clear a hydraulic lock without bending a rod"
    }
   },
   {
    "id": "cylinders",
    "t": "Is this cylinder healthy?",
    "goal": "Test an aircraft engine cylinder with air, find the part that leaks, measure the wear, and put the cylinder back so that it can be trusted.",
    "time": "About 20 minutes",
    "steps": [
     "Find top center",
     "Set the test pressure",
     "What does 58/80 mean?",
     "Follow the hiss",
     "Look before you pull",
     "Off, in good order",
     "Which crack kills it?",
     "Where is it worn?",
     "Narrow on purpose",
     "Does the valve seal?",
     "Room for the ring",
     "Tighten it evenly",
     "Break it in",
     "Write it down"
    ],
    "tasks": 14,
    "skills": {
     "cyl-01": "Set up a differential pressure test without letting the propeller swing",
     "cyl-02": "Read the two gauges and decide what a low cylinder needs next",
     "cyl-03": "Find the leaking part by sound and confirm it with a borescope",
     "cyl-04": "Take a cylinder off and tighten it back on in a safe order",
     "cyl-05": "Judge cracks, bore wear and choke against the limits of the engine",
     "cyl-06": "Check a valve seat for leaks, and check and stagger ring gaps",
     "cyl-07": "Plan a break-in and write a complete record entry"
    }
   },
   {
    "id": "turbine-types",
    "t": "Jet, fan, prop or shaft?",
    "goal": "Tell the four kinds of turbine engine apart, say what the air does in each part, work out thrust, and count the life of a disk.",
    "time": "About 20 minutes",
    "steps": [
     "Same core, four jobs",
     "Four strokes at the same time",
     "Three lines",
     "One big push or many small ones",
     "Two shafts, one inside the other",
     "Cans or a ring",
     "Most of the air never burns",
     "Bucket or wing",
     "Work out the push",
     "Hot and high",
     "Free or fixed",
     "Which engine for the job?",
     "Count the cycles",
     "Where you never stand"
    ],
    "tasks": 14,
    "skills": {
     "tty-01": "Tell a turbojet, a turbofan, a turboprop and a turboshaft engine apart",
     "tty-02": "Compare the turbine cycle with a piston engine and follow pressure, temperature and speed",
     "tty-03": "Compare compressors, spools, burners and turbine blades",
     "tty-04": "Work out thrust and say what heat, height and speed do to it",
     "tty-05": "Choose the kind of engine for a job",
     "tty-06": "Count the cycles of a life-limited part and read its record",
     "tty-07": "Stay out of the danger areas of a running engine"
    }
   },
   {
    "id": "engine-inspection",
    "t": "Is this engine fit to fly?",
    "goal": "Judge an engine by its papers and its parts, take it off and put it on in a safe order, and sign for it.",
    "time": "About 20 minutes",
    "steps": [
     "Is it the right engine?",
     "Which directive is for you?",
     "When is it due again?",
     "Overhauled or rebuilt?",
     "It turned too fast",
     "Look at the mount",
     "Full travel at both ends",
     "Take the engine off",
     "Hang it level",
     "Put it on",
     "Oil before the first start",
     "Look for leaks",
     "Keep it dry",
     "Sign it back to service"
    ],
    "tasks": 14,
    "skills": {
     "ein-01": "Check that the right engine, propeller and magnetos are installed",
     "ein-02": "Find the airworthiness directives for an engine and record them",
     "ein-03": "Tell overhauled from rebuilt, and keep total time and time since overhaul",
     "ein-07": "Choose the inspection after an overspeed and write the return to service entry",
     "ein-04": "Inspect the mount, hoses and controls of an engine",
     "ein-05": "Take an engine off and put it on in a safe order",
     "ein-06": "Pre-oil an engine, check it for leaks and preserve it for storage"
    }
   },
   {
    "id": "engine-gauges",
    "t": "What the gauges tell you",
    "goal": "Learn how each engine gauge gets its number, test it, and tell a bad engine from a bad gauge.",
    "time": "About 20 minutes",
    "steps": [
     "Before the start",
     "A tube that uncurls",
     "A hole that saves the oil",
     "Air gets in",
     "Stand in for the bulb",
     "Two metals make a voltage",
     "The lead is too long",
     "Two wires, three posts",
     "Freeze the propeller",
     "Count the teeth",
     "Marks on the glass",
     "Cold cylinder or bad probe?",
     "Compare the engines",
     "What may you repair?"
    ],
    "tasks": 14,
    "skills": {
     "gau-01": "Check engine gauges at rest and say what each one should show",
     "gau-02": "Explain how pressure gauges work and protect their lines",
     "gau-03": "Test a temperature bulb, a thermocouple and their leads",
     "gau-04": "Check a tachometer with a strobe or a test box",
     "gau-05": "Read color marks and find a cover glass that has turned",
     "gau-06": "Tell a bad engine from a bad gauge by comparing",
     "gau-07": "Decide which instrument work a mechanic may do, and record it"
    }
   },
   {
    "id": "engine-fire",
    "t": "Find the fire, stop the fire",
    "goal": "Follow an engine fire warning from the loop to the bottle, and check each part so that it works the one time it is needed.",
    "time": "About 20 minutes",
    "steps": [
     "From flame to bottle",
     "Four holes in the firewall",
     "How fast is it getting hot?",
     "One long sensor",
     "Two loops, one answer",
     "The test gives no light",
     "Hold the loop still",
     "Which place needs work?",
     "A warning without a fire",
     "Is the bottle full enough?",
     "Take the cartridge out",
     "One disc is gone",
     "Pull the handle",
     "Write it down"
    ],
    "tasks": 14,
    "skills": {
     "fir-01": "Follow a fire signal from the sensor to the bottle",
     "fir-02": "Check the firewall and everything that goes through it",
     "fir-03": "Explain how spot detectors and loops feel heat",
     "fir-05": "Tell a false warning from a real one",
     "fir-04": "Test and inspect a detector loop",
     "fir-06": "Check a fire bottle and handle its cartridge safely",
     "fir-07": "Check the fire handle, read the discs and write the record"
    }
   },
   {
    "id": "engine-electrical",
    "t": "Start it, charge it",
    "goal": "Follow the current that starts an engine and the current that charges its battery, find what stops them, and make the job safe first.",
    "time": "About 20 minutes",
    "steps": [
     "Follow the heavy current",
     "It lets go by itself",
     "Let it cool",
     "It turns too slowly",
     "It clicks, nothing turns",
     "Battery off first",
     "Inside the alternator",
     "Read the commutator",
     "Set the voltage",
     "Which battery is going empty?",
     "The belt chirps",
     "Stack the terminal",
     "Share the load",
     "Write it down"
    ],
    "tasks": 14,
    "skills": {
     "enl-01": "Follow the current of a starter circuit from the battery and back",
     "enl-02": "Explain how a starter drive engages, lets go, and why the starter must rest",
     "enl-03": "Find a bad joint or contactor with voltage readings under load",
     "enl-04": "Make an engine electrical job safe before the first wrench",
     "enl-05": "Compare an alternator with a DC generator and judge brushes and commutator",
     "enl-06": "Set a voltage, read an ammeter or loadmeter, and share a load",
     "enl-07": "Check a belt and a terminal, and write the record"
    }
   },
   {
    "id": "oil",
    "t": "Follow the oil",
    "goal": "Follow the oil through an engine, set its pressure, choose and change it, and read what it says about the engine.",
    "time": "About 20 minutes",
    "steps": [
     "From the sump and back",
     "One film, five jobs",
     "Two gears make the flow",
     "Cold oil takes the short way",
     "Set the oil pressure",
     "The filter is full",
     "How thick should it be?",
     "Which kind goes in?",
     "The dry sump",
     "Change the oil",
     "Open the old filter",
     "What the laboratory sees",
     "The pressure has dropped",
     "Write it down"
    ],
    "tasks": 14,
    "skills": {
     "oil-01": "Follow the oil through a wet sump and a dry sump system",
     "oil-02": "Name the five jobs of engine oil",
     "oil-03": "Explain what the relief valve, the filter bypass and the cooler thermostat do",
     "oil-04": "Choose the grade and kind of oil from the manual",
     "oil-05": "Change oil and filter in a safe order and look for leaks",
     "oil-06": "Read metal in a filter and a trend in oil samples",
     "oil-07": "Find causes of low pressure, high temperature and high oil use, and write the record"
    }
   },
   {
    "id": "ignition",
    "t": "Fire at the right moment",
    "goal": "Follow the spark from a turning magnet to the plug, time it, test the switch and the leads, and read used spark plugs.",
    "time": "About 20 minutes",
    "steps": [
     "A spark without a battery",
     "The strongest moment",
     "Black points",
     "Whose turn is it?",
     "Two of everything",
     "Off means grounded",
     "The switch says OFF",
     "Set the timing",
     "A snap for the start",
     "The drop that is not there",
     "Find the leaking lead",
     "Read the plugs",
     "Set the gap",
     "Stored energy"
    ],
    "tasks": 14,
    "skills": {
     "ign-01": "Explain how the magnet, coil, points, capacitor and distributor of a magneto make a spark",
     "ign-02": "Read a magneto switch circuit and recognize a magneto that is not grounded",
     "ign-03": "Time a magneto to an engine with a timing light and explain the impulse coupling",
     "ign-04": "Judge a magneto check from the drop on each side",
     "ign-05": "Test ignition leads and find the cause of a leak",
     "ign-06": "Read, gap, test and fit aircraft spark plugs",
     "ign-07": "Take a turbine igniter out without touching stored energy"
    }
   },
   {
    "id": "fuel-metering",
    "t": "The right mix",
    "goal": "Follow the fuel through a carburetor, an injection system and a turbine control, set the mixture, and find ice, a clogged nozzle and a leak.",
    "time": "About 20 minutes",
    "steps": [
     "A hole of an exact size",
     "Weigh the air",
     "Lean it by temperature",
     "The level in the bowl",
     "How it idles",
     "It stumbles",
     "Is the idle mixture right?",
     "Stop the engine",
     "Ice on a warm day",
     "Fuel injection",
     "Four jars",
     "Read the blue stain",
     "Before you drain it",
     "The computer does it"
    ],
    "tasks": 14,
    "skills": {
     "fum-01": "Name the parts that meter fuel in a carburetor, an injection system and a turbine, and say what each one does",
     "fum-02": "Explain rich and lean by weight and set a mixture from exhaust gas temperature",
     "fum-03": "Find a carburetor fault from the moment when it shows",
     "fum-04": "Check an idle mixture and stop an engine so that no fuel stays inside",
     "fum-05": "Recognize carburetor ice and use carburetor heat",
     "fum-06": "Find a clogged nozzle and the start of a fuel leak",
     "fum-07": "Bond a container and control fire dangers before fuel flows"
    }
   },
   {
    "id": "cooling",
    "t": "Keep the engine cool",
    "goal": "Follow the cooling air through a cowled engine, find what lets it escape, judge damaged fins, and run an engine on the ground without cooking it.",
    "time": "About 20 minutes",
    "steps": [
     "Why it has fins",
     "Follow the air",
     "High above, low below",
     "The seal that lies wrong",
     "Light from below",
     "One is hot",
     "Doors at the outlet",
     "How much may be missing?",
     "Somebody moved in",
     "Nose into the wind",
     "Come down slowly?",
     "Cooled by liquid",
     "Air around a turbine",
     "Write it down"
    ],
    "tasks": 14,
    "skills": {
     "coo-01": "Say where the heat of the fuel goes and why an air-cooled cylinder needs its fins",
     "coo-02": "Follow the cooling air through a cowling and name the high and the low pressure side",
     "coo-03": "Find a baffle or a seal that is missing, bent or laid the wrong way",
     "coo-04": "Tell one hot cylinder from an engine that is hot all over, and choose where to look first",
     "coo-05": "Set cowl flaps and place an airplane for a ground run, and explain slow cooling in a descent",
     "coo-06": "Judge broken fins by the limits of the maker, and look for blocked openings",
     "coo-07": "Treat a hot liquid cooling system safely, and explain how air cools the outside of a turbine engine"
    }
   },
   {
    "id": "bleed-air",
    "t": "Air from the engine",
    "goal": "Follow the air a jet engine gives away, control it with valves, and find the leak, the smell and the fault.",
    "time": "About 20 minutes",
    "steps": [
     "Follow the air",
     "Air that stays inside",
     "Nothing is free",
     "Slow engine, two pressures",
     "Low port or high port?",
     "Too hot for the duct",
     "Borrow air from the other side",
     "When the compressor stalls",
     "Before you open a duct",
     "Close it with a V-band clamp",
     "BLEED LEAK",
     "It smells in the cabin",
     "Weak air at idle",
     "Write it down"
    ],
    "tasks": 14,
    "skills": {
     "bla-01": "Follow bleed air from the port to the parts that use it",
     "bla-02": "Explain what bleed air costs in power and turbine temperature",
     "bla-03": "Say what the check, high stage, shutoff and isolation valves do",
     "bla-04": "Explain a compressor stall and how vanes and bleed valves prevent it",
     "bla-05": "Make a bleed duct safe and close it with a V-band clamp",
     "bla-06": "Find a duct leak and the source of oil in bleed air",
     "bla-07": "Find a fault from valve positions and duct pressure, test it, and record it"
    }
   },
   {
    "id": "exhaust",
    "t": "Hot gas, safe cabin",
    "goal": "Follow hot gas through an exhaust system, find the crack that can poison a cabin, run a turbocharger inside its limit, and lock a thrust reverser before you work on it.",
    "time": "About 20 minutes",
    "steps": [
     "Follow the hot gas",
     "The air you breathe",
     "Read the pipe",
     "How to mark a crack",
     "Find the thin spot",
     "Look for bubbles",
     "New gasket, right nuts",
     "Free power from waste",
     "The gate that wastes",
     "As high as it can",
     "Look at the wheel",
     "Turn the air around",
     "Lock it before you reach in",
     "Write it down"
    ],
    "tasks": 14,
    "skills": {
     "exh-01": "Follow exhaust gas from the port to the tailpipe and name each part",
     "exh-02": "Explain how a cracked muffler puts carbon monoxide in a cabin",
     "exh-03": "Find cracks, thin spots, bulges and leak traces, and check for leaks with low air pressure",
     "exh-04": "Keep lead and zinc off hot parts, and choose the right gasket, nuts and repair",
     "exh-05": "Follow the push through a turbocharger and explain waste gate, critical altitude and overboost",
     "exh-06": "Inspect a turbocharger for rubbing, damage, oil and shaft play",
     "exh-07": "Explain two kinds of thrust reverser, lock one before work, and write a complete record"
    }
   },
   {
    "id": "propeller",
    "t": "Pitch, track and nicks",
    "goal": "Read a propeller from hub to tip, explain how a governor holds the RPM, and check track, angle, nicks and balance.",
    "time": "About 20 minutes",
    "steps": [
     "Treat it as live",
     "Find station 30",
     "Why the tip is flatter",
     "Which one can hold the RPM?",
     "Follow the oil",
     "On speed",
     "The nose goes down",
     "The engine quits",
     "Do both tips pass the same point?",
     "Set the protractor to zero",
     "Read the blade angle",
     "Which one may you dress out?",
     "Round it out",
     "Does it stay level?",
     "It hit the ground"
    ],
    "tasks": 15,
    "skills": {
     "prp-01": "Work around a propeller as if it could start at any moment",
     "prp-02": "Find a blade station and explain why a blade is twisted",
     "prp-03": "Tell fixed pitch, ground adjustable and constant speed propellers apart",
     "prp-04": "Explain how a governor holds the RPM and what happens when oil pressure is lost",
     "prp-05": "Check blade track with a fixed point and blade angle with a propeller protractor",
     "prp-06": "Judge blade damage, and dress out a small nick inside the limits",
     "prp-07": "Check static balance, and say what a ground strike requires"
    }
   }
  ]
 },
 {
  "id": "airframe",
  "n": "Airframe",
  "d": "The structure of an aircraft and every system in it.",
  "jobs": "Aircraft mechanic",
  "station": "hangar",
  "lessons": [
   {
    "id": "sheet-metal",
    "t": "Patch the skin",
    "goal": "Judge damage to an aluminum skin, plan and build a patch for it, bend a small part, and choose the right record.",
    "time": "About 20 minutes",
    "steps": [
     "Who carries what?",
     "Read the stamp",
     "How bad is it?",
     "Stop the crack",
     "Cut out the damage",
     "How thick a rivet?",
     "Count the rivets",
     "How big a patch?",
     "Put it together",
     "Smooth or simple?",
     "Find the grain",
     "How long is the blank?",
     "Bend it at the brake",
     "Which paper?"
    ],
    "tasks": 14,
    "skills": {
     "shm-01": "Name the parts of a semi-monocoque structure and say what each one carries",
     "shm-02": "Read the alloy, temper and thickness on a sheet and choose repair metal",
     "shm-03": "Judge damage and choose the record for the repair",
     "shm-04": "Stop a crack and cut out damage without sharp corners",
     "shm-05": "Work out rivet size, rivet count and patch size from a table",
     "shm-06": "Put a patch together in the right order, with corrosion protection between the layers",
     "shm-07": "Lay out and bend an angle, with grain, radius, setback, bend allowance and springback"
    }
   },
   {
    "id": "flight-controls",
    "t": "Rig the controls",
    "goal": "Rig a control system: level the airplane, set tension, travel and balance, find worn or wrong parts, and prove that every surface moves the right way.",
    "time": "About 20 minutes",
    "steps": [
     "Level comes first",
     "From the wheel to the wing",
     "Which cable goes here?",
     "Feel for a broken wire",
     "How far is it screwed in?",
     "Set the cable tension",
     "Look into the small hole",
     "Set the travel",
     "Which way does it move?",
     "Three small tabs",
     "One flap stays up",
     "New paint, new balance",
     "The wheel stops too early",
     "A second pair of eyes"
    ],
    "tasks": 14,
    "skills": {
     "fct-01": "Level an airplane and say which papers give the rigging numbers",
     "fct-02": "Follow a control system from the wheel to the surface",
     "fct-03": "Choose control cable and find wear and broken wires",
     "fct-04": "Set cable tension for the temperature and judge turnbuckles and push rods",
     "fct-05": "Set neutral, travel and stops, and check that surfaces move the right way",
     "fct-06": "Explain tabs, flap asymmetry and the balance of a control surface",
     "fct-07": "Find a jam, ask for a second inspection and write the record"
    }
   },
   {
    "id": "airframe-inspection",
    "t": "The annual inspection",
    "goal": "Work out what is due, check the papers, walk the airframe with light and mirror, and write down what you found.",
    "time": "About 20 minutes",
    "steps": [
     "When the annual runs out",
     "The 100-hour clock",
     "Who may sign the annual",
     "Papers in the airplane",
     "Dates on the equipment",
     "Open, note, wash, look",
     "Marks beside the rivets",
     "After a hard landing",
     "The back of the fitting",
     "Pick the right test",
     "Three seat belts",
     "A hole in the seat rail",
     "Lightning at the tail",
     "Not airworthy: what now?"
    ],
    "tasks": 14,
    "skills": {
     "afi-01": "Work out when an annual, a 100-hour inspection and an equipment test are due",
     "afi-02": "Say who may sign an annual and who may sign a 100-hour inspection",
     "afi-03": "Check the papers of an airplane before the inspection",
     "afi-04": "Open, note leaks, clean and inspect in a sensible order with a checklist",
     "afi-05": "Tell signs of damage from harmless marks on skin, fittings, belts and rails",
     "afi-06": "Choose a test that fits the metal, the fault and the paint",
     "afi-07": "Write up what you found and close an inspection that did not pass"
    }
   },
   {
    "id": "landing-gear",
    "t": "Wheels, struts and brakes",
    "goal": "Follow how landing gear takes a landing, folds and locks, and service its strut, wheel, tire and brake without getting hurt.",
    "time": "About 20 minutes",
    "steps": [
     "Three kinds of legs",
     "Inside the strut",
     "Read the chart",
     "Fill the strut",
     "The nose wheel shakes",
     "Up on jacks",
     "Four moves to get it up",
     "The switch that knows",
     "No pressure, gear still up",
     "Take the wheel apart",
     "Which tire needs an answer?",
     "Hot brakes",
     "How much brake is left?",
     "Write it down"
    ],
    "tasks": 14,
    "skills": {
     "lgr-01": "Name kinds of landing gear and explain how an air-oil strut takes a landing",
     "lgr-02": "Read a strut chart and service a strut in a safe order",
     "lgr-03": "Find the cause of a shaking nose wheel",
     "lgr-04": "Prepare an airplane for jacking",
     "lgr-05": "Follow a retraction system, its locks, its switch and its emergency way",
     "lgr-06": "Take a split wheel apart safely and judge a tire",
     "lgr-07": "Judge a brake, stay safe near a hot one, and write the record"
    }
   },
   {
    "id": "cabin-air",
    "t": "Air to breathe",
    "goal": "Keep the right pressure in a cabin, cool and heat its air, handle oxygen without a fire, and leave the system ready to fly.",
    "time": "About 20 minutes",
    "steps": [
     "Seconds to act",
     "Air in, air out",
     "The push on the skin",
     "When the way out is shut",
     "Before a door opens",
     "Find the leak",
     "Cold air from hot air",
     "A cooler with refrigerant",
     "A fire that must stay inside",
     "Which bottle can you fill?",
     "Fill it slowly",
     "A can that makes oxygen",
     "The cabin climbs",
     "Leave it ready to fly"
    ],
    "tasks": 14,
    "skills": {
     "cab-01": "Explain why people need pressure or oxygen up high",
     "cab-02": "Work out differential pressure and say what each pressure valve does",
     "cab-03": "Make a cabin safe before a door opens, and find a leak",
     "cab-04": "Follow the air or the refrigerant through a cooling system",
     "cab-05": "Name the safety switches of a combustion heater",
     "cab-06": "Check, fill and handle oxygen equipment without starting a fire",
     "cab-07": "Find a pressurization fault, put the system back, and record it"
    }
   },
   {
    "id": "flight-instruments",
    "t": "Airspeed, altitude, attitude",
    "goal": "Learn where each flight instrument gets its number, test the lines, swing a compass, and find the fault by comparing.",
    "time": "About 20 minutes",
    "steps": [
     "One gauge needs two pressures",
     "The little window",
     "The port closed on the way",
     "After the rain",
     "Five hands on the test set",
     "Pass or fail",
     "A quick puff of air",
     "Push here, moves there",
     "The suction gets weak",
     "Swing the compass",
     "Fill in the card",
     "New from the store",
     "A red X",
     "Who may sign?"
    ],
    "tasks": 14,
    "skills": {
     "fin-01": "Say which flight instrument uses pitot air, static air or both",
     "fin-02": "Set an altimeter and check it against the field elevation",
     "fin-03": "Find a blocked, wet or leaking line from what the gauges show",
     "fin-04": "Do a static leak test in the right order without damage to instruments",
     "fin-05": "Explain what turns a gyro, what disturbs it, and why suction falls",
     "fin-06": "Swing a compass and fill in its correction card",
     "fin-07": "Handle instruments, compare displays, and know who may test and sign"
    }
   },
   {
    "id": "avionics",
    "t": "Radios, antennas and the beacon",
    "goal": "Tell the antennas apart, mount one, find faults in cable and tray, and keep the emergency beacon, the transponder and the autopilot safe and legal.",
    "time": "About 20 minutes",
    "steps": [
     "The wave that lies flat",
     "High frequency, short antenna",
     "A place for the GPS",
     "Bolt it to the skin",
     "How tight may it bend?",
     "Inside the plug",
     "A radio that is half in",
     "Who makes the whine?",
     "Two years are over",
     "Which way does it point?",
     "A date for the battery",
     "When may it make noise?",
     "The pilot must win",
     "Close the job"
    ],
    "tasks": 14,
    "skills": {
     "avi-01": "Tell the antennas of an airplane apart and explain why each one sits where it does",
     "avi-02": "Mount an antenna with a doubler, a seal and a good bond",
     "avi-03": "Route coax without hurting it and find a short in a plug",
     "avi-04": "Seat a radio in its tray and track down noise in a headset",
     "avi-05": "Name who may test a transponder, and when",
     "avi-06": "Inspect an ELT: its direction, its battery date and its test time",
     "avi-07": "Check that a pilot can overpower the autopilot, and close the papers for a new radio"
    }
   },
   {
    "id": "fuel-system",
    "t": "From the tank to the engine",
    "goal": "Follow fuel and air through an airplane, find what stops the flow, judge a leak, and make a tank safe to work on.",
    "time": "About 20 minutes",
    "steps": [
     "The right fuel",
     "Three kinds of tanks",
     "Downhill to the engine",
     "It stops with fuel left",
     "Uphill needs a push",
     "Inside the selector valve",
     "Four cups",
     "Feed it from the other side",
     "What zero means",
     "No moving parts",
     "Give the leak a name",
     "Before anybody goes in",
     "A whisper of air",
     "Write it down"
    ],
    "tasks": 14,
    "skills": {
     "afs-01": "Tell avgas from jet fuel and catch a wrong fueling before flight",
     "afs-02": "Name three kinds of tanks and how each one is cared for",
     "afs-03": "Follow fuel and air through a gravity system and a pump system",
     "afs-04": "Find a blocked vent, a worn selector valve and water in the fuel",
     "afs-05": "Explain what a fuel gauge shows and set its zero",
     "afs-06": "Name a fuel leak by its size and decide what comes next",
     "afs-07": "Make a tank safe, test its repair with low air pressure and write the record"
    }
   },
   {
    "id": "aircraft-power",
    "t": "Battery, bus and breaker",
    "goal": "Follow electric power through an airplane, test and handle its batteries, choose wires and breakers, and find a dead circuit with two meters.",
    "time": "About 20 minutes",
    "steps": [
     "The way of the power",
     "Read the float",
     "One hour of work",
     "Acid or lye?",
     "It heats itself",
     "The clock still runs",
     "A breaker for the wire",
     "The lightest wire that works",
     "Room for one more?",
     "Why 400 hertz?",
     "Before you plug in",
     "Red, green, white",
     "Twenty-eight volts and no light",
     "Numbers, not “OK”"
    ],
    "tasks": 14,
    "skills": {
     "apw-01": "Follow the power from the battery to a load, and name each bus",
     "apw-02": "Test a lead-acid and a nickel-cadmium battery, each in its own way",
     "apw-03": "Handle acid, lye, gas and a hot battery safely",
     "apw-04": "Choose a wire and the breaker that guards it",
     "apw-05": "Add up loads and compare them with the alternator",
     "apw-06": "Tell AC from DC equipment, check ground power, and place the outside lights",
     "apw-07": "Find a dead circuit with a voltmeter and an ammeter, and record it"
    }
   },
   {
    "id": "wiring-faults",
    "t": "Find the bad wire",
    "goal": "Inspect a wire bundle in its place, judge what must be changed, find a fault with a meter, and find its cause before the breaker goes in.",
    "time": "About 20 minutes",
    "steps": [
     "Dead before you touch",
     "Where the wire rubs",
     "The clamp that fits",
     "Above the fuel line",
     "How tight may it bend?",
     "Where does the water go?",
     "Four old wires",
     "A good place for a splice",
     "Too much on one stud",
     "Look into the connector",
     "Short to ground",
     "Where the volts get lost",
     "The fault that comes and goes",
     "The breaker popped"
    ],
    "tasks": 14,
    "skills": {
     "wfa-01": "Make an airplane circuit dead and prove it before work",
     "wfa-02": "Inspect clamps, grommets and holes, and find chafing",
     "wfa-03": "Route a bundle: distance from fluid lines, bend radius, slack and drip loop",
     "wfa-04": "Judge old insulation and recognize arc tracking",
     "wfa-05": "Place a splice, load a terminal stud and inspect a connector",
     "wfa-06": "Find an open, a short to ground, a weak joint and a fault that comes and goes",
     "wfa-07": "Find the cause of a popped breaker before reset, and record the repair"
    }
   },
   {
    "id": "ice-rain",
    "t": "Keep the ice off",
    "goal": "Know how an airplane fights ice and rain, check boots, heaters and windshields safely, and help deice an airplane on the ground.",
    "time": "About 20 minutes",
    "steps": [
     "Three kinds of ice",
     "Stop it or break it",
     "One cycle of a boot",
     "Look at the boot",
     "Lay the patch right",
     "One cleaner for both",
     "Hot in your hand",
     "Ask the heater wire",
     "One blade stays cold",
     "Glass with a heater",
     "Where no fluid may go",
     "How long is it safe?",
     "The boot that stays up",
     "Write what you proved"
    ],
    "tasks": 14,
    "skills": {
     "icr-01": "Tell clear, rime and mixed ice apart, and say what ice does to an airplane",
     "icr-02": "Tell anti-ice from deice, and name how each system works",
     "icr-03": "Follow one cycle of a rubber boot and find a fault in it",
     "icr-04": "Inspect, patch and clean a boot, and clean a plastic window without harm",
     "icr-05": "Test an electric heater safely and work out its resistance",
     "icr-06": "Check propeller heat and a heated windshield for damage",
     "icr-07": "Guide ground deicing, read a holdover chart, and record a repair"
    }
   },
   {
    "id": "fire-protection",
    "t": "Smoke in the cabin",
    "goal": "Check what finds a fire in the cabin, the hold, the lavatory and the wheel well, and keep the bottles that stop it ready.",
    "time": "About 20 minutes",
    "steps": [
     "Smoke comes first",
     "Light around the corner",
     "Four fires",
     "In a closed cabin",
     "One of four may stay",
     "When is it due?",
     "The bin that guards itself",
     "Hot brakes, closed doors",
     "A cold bottle",
     "Three bottles, six discs",
     "Test it, but fire nothing",
     "The flame is out",
     "The fault that moved",
     "Clean it, then write it"
    ],
    "tasks": 14,
    "skills": {
     "afp-01": "Explain how smoke, heat and carbon monoxide are found in an airplane",
     "afp-02": "Name the class of a fire and choose an extinguisher that fits the fire and the room",
     "afp-03": "Inspect a hand extinguisher and work out its next test date",
     "afp-04": "Judge a fixed bottle by weight, pressure, temperature and discs",
     "afp-06": "Trace a false warning to the part that causes it",
     "afp-05": "Make a squib safe and test a smoke detector",
     "afp-07": "Cool a battery fire, clean up after an extinguisher and write the record"
    }
   },
   {
    "id": "helicopter",
    "t": "The rotor above you",
    "goal": "Follow power and controls to the blades of a helicopter, tell what shakes it, and inspect, correct and record like an airframe mechanic.",
    "time": "About 20 minutes",
    "steps": [
     "Walk up to it",
     "The body wants to turn too",
     "Three kinds of heads",
     "All blades together",
     "A quarter turn late",
     "From the engine to both rotors",
     "The engine quits",
     "Metal in the oil",
     "Up and down, or side to side?",
     "Bring the tips together",
     "A few ounces that shake a ton",
     "Listen to the blade",
     "It rocked harder and harder",
     "Count the hours"
    ],
    "tasks": 14,
    "skills": {
     "hel-01": "Walk to a helicopter with turning rotors by the safe way",
     "hel-02": "Explain what the tail rotor cancels and work out its push",
     "hel-03": "Tell three rotor heads apart and name how a blade can move",
     "hel-04": "Follow collective and cyclic through the swashplate to the blades",
     "hel-05": "Follow the drive train, explain the freewheel and judge metal on a chip plug",
     "hel-06": "Tell a track fault from a balance fault and work out the correction from a chart",
     "hel-07": "Inspect blades and dampers and work out the hours a part has left"
    }
   },
   {
    "id": "water-waste",
    "t": "Water in, waste out",
    "goal": "Follow water and waste through an airplane, keep the clean side clean, find a leak or a blocked pipe, and leave nothing that can freeze.",
    "time": "About 20 minutes",
    "steps": [
     "Follow the clean water",
     "Air does the lifting",
     "Fill it clean",
     "Two carts, one airplane",
     "Mix the chlorine",
     "Flush until it matches",
     "Who pulls the flush?",
     "Two weak, one good",
     "Dress for it",
     "Where may it drip?",
     "Follow the blue",
     "Three pounds for five minutes",
     "Ten degrees tonight",
     "What the page must say"
    ],
    "tasks": 14,
    "skills": {
     "wws-01": "Follow clean water and gray water through an airplane",
     "wws-02": "Fill a water tank without letting dirt in",
     "wws-03": "Work out a chlorine mix, soak a water system and prove that it is flushed",
     "wws-04": "Explain what moves waste in a vacuum toilet and find a blocked pipe",
     "wws-05": "Choose protection for waste work and clean up after it",
     "wws-07": "Keep water and drains from freezing, find corrosion below a lavatory and write the record",
     "wws-06": "Trace blue ice to the leak and test a drain valve"
    }
   },
   {
    "id": "wood-fabric",
    "t": "Wood under the cloth",
    "goal": "Judge the wood in a wing, splice a spar by the numbers, cover it with approved fabric and prove that the fabric is strong enough.",
    "time": "About 20 minutes",
    "steps": [
     "Water looks for the low place",
     "The joint that hides",
     "One board for a spar",
     "A glue that lasts",
     "Squeeze it right",
     "A long, long cut",
     "Read the roll",
     "Set the iron",
     "Tie it to the ribs",
     "Coat by coat",
     "Where the sun hits hardest",
     "How strong is strong enough?",
     "A patch that holds",
     "The page that goes with it"
    ],
    "tasks": 14,
    "skills": {
     "wdf-01": "Find water, rot and an open glue joint in a wooden wing",
     "wdf-02": "Judge aircraft wood by its grain, knots and hidden damage",
     "wdf-03": "Choose a glue and work out the clamp force",
     "wdf-04": "Work out a scarf joint for a spar, a rib or a skin",
     "wdf-05": "Choose approved fabric, shrink it, lace it and coat it",
     "wdf-06": "Test fabric for strength and decide if it may fly",
     "wdf-07": "Size a patch and record the work"
    }
   },
   {
    "id": "aircraft-windows",
    "t": "See through it",
    "goal": "Clean, inspect, repair and replace acrylic airplane windows without adding stress, and check belts and seats against the rules.",
    "time": "About 20 minutes",
    "steps": [
     "Four strips from the oven",
     "Where the sheet waits",
     "Wash without harm",
     "Three marks in the light",
     "Not in front of these eyes",
     "Stop it here",
     "Fill it for good",
     "A bit that scrapes",
     "Soft at the right heat",
     "Room for a cold night",
     "Tight, and then back",
     "Under pressure",
     "The belt that stays",
     "Which plastic was it?"
    ],
    "tasks": 14,
    "skills": {
     "win-01": "Tell clear plastics and glass apart, and store sheets so that they stay good",
     "win-02": "Clean and protect an acrylic window",
     "win-03": "Find scratches, crazing and cracks, and decide where a repair is allowed",
     "win-04": "Stop a crack and explain temporary and permanent repairs",
     "win-05": "Choose the bit and the heat to drill and form acrylic",
     "win-06": "Work out the room a window needs and set its screws",
     "win-07": "Inspect pressurized windows, belts and upholstery against limits, and write the record"
    }
   },
   {
    "id": "tube-welding",
    "t": "Weld the frame",
    "goal": "Set up gas and TIG for steel tube, judge the welds, and lay out sleeves and patches for a welded aircraft frame.",
    "time": "About 20 minutes",
    "steps": [
     "A place for the spare bottle",
     "Put the regulator on",
     "Does it hold its pressure?",
     "The flame for steel",
     "Pick the tip",
     "Bare metal only",
     "Set the TIG machine",
     "Which weld would you fly?",
     "A sleeve inside the tube",
     "One end, then wait",
     "A dent where tubes meet",
     "What no torch may touch",
     "Take the stress out",
     "Close the tube, sign the page"
    ],
    "tasks": 14,
    "skills": {
     "tbw-01": "Store gas bottles, put on a regulator and check a gas set for leaks",
     "tbw-02": "Set a neutral flame and choose a tip for the wall of a tube",
     "tbw-03": "Clean 4130 tube for welding and choose the current for TIG",
     "tbw-04": "Tell a good weld from a bad one and say what caused the fault",
     "tbw-05": "Work out the length of a sleeve and a patch and plan the order of the welds",
     "tbw-06": "Name parts that are never welded and relieve the stress after TIG",
     "tbw-07": "Protect the inside of a repaired tube and record a major repair"
    }
   }
  ]
 },
 {
  "id": "controls",
  "n": "Controls and power",
  "d": "Run motors, valves and drives.",
  "jobs": "Maintenance technician, controls technician, industrial mechanic",
  "station": "workshop",
  "lessons": [
   {
    "id": "motor-control",
    "t": "Start a motor safely",
    "goal": "Start, stop, protect and reverse a three-phase motor, lock it out, and find three common faults.",
    "time": "About 20 minutes",
    "steps": [
     "Two voltages in one box",
     "Read the nameplate",
     "Set the overload",
     "Big contacts and a small one",
     "Follow the control current",
     "Let go of the button",
     "The power comes back",
     "Slow heat or sudden short",
     "Make it turn the other way",
     "Never both at once",
     "Stopped is not locked out",
     "Voltage, but no pull",
     "It hums and does not turn",
     "Start acts like a jog button"
    ],
    "tasks": 14,
    "skills": {
     "mtr-01": "Name the parts of a motor starter and say which voltage each one works with",
     "mtr-02": "Read a motor nameplate and set the overload relay from it",
     "mtr-03": "Trace a start and stop circuit with a seal-in contact",
     "mtr-04": "Explain what the overload, the breaker and the fuse each protect",
     "mtr-05": "Reverse a three-phase motor and interlock its two contactors",
     "mtr-06": "Lock out a motor circuit and prove that it is dead",
     "mtr-07": "Find a fault in a motor starter from what it does and what the meter says"
    }
   },
   {
    "id": "plc",
    "t": "Read and fix ladder logic",
    "goal": "Read a ladder program, compare it with the lights on the PLC, and find out if a sensor, a wire, an output or the logic stops the machine.",
    "time": "About 20 minutes",
    "steps": [
     "The wires became a program",
     "Follow one press",
     "A bit, not a switch",
     "The Stop button surprise",
     "Stay on after START",
     "In a line or side by side",
     "Two coils, one address",
     "Wait before you act",
     "Three bits of a timer",
     "Count the boxes",
     "Fault one: a dark input",
     "Fault two: an output that lies",
     "Fault three: read the rung",
     "A force moves real metal"
    ],
    "tasks": 14,
    "skills": {
     "plc-01": "Name the parts of a PLC and follow a signal through one scan",
     "plc-02": "Tell from an input light if an XIC or an XIO is true",
     "plc-03": "Read a start and stop rung with a seal-in, AND and OR",
     "plc-05": "Find two coils that write to one address",
     "plc-04": "Set a timer and a counter and read their bits",
     "plc-06": "Compare the device, the lights and the bits to find where a signal is lost",
     "plc-07": "Explain why a program, a STOP button or a force never replaces a lockout"
    }
   },
   {
    "id": "sensors",
    "t": "How a machine knows",
    "goal": "Choose, set, wire and repair the sensors of a production line, and read a 4 to 20 mA signal.",
    "time": "About 20 minutes",
    "steps": [
     "Is it there?",
     "Metal only",
     "Set the gap",
     "On here, off there",
     "Through the plastic wall",
     "Three kinds of photo eye",
     "A shiny surprise",
     "Choose the right one",
     "Three wires, one job",
     "When the wire breaks",
     "Read 4 to 20 mA",
     "The lamp is on, the input is dark",
     "Clean first, then aim",
     "Not an ordinary sensor"
    ],
    "tasks": 14,
    "skills": {
     "sns-01": "Tell normally open from normally closed and choose the one that fails safe",
     "sns-02": "Choose a sensor by the part, the distance and the dirt around it",
     "sns-03": "Set the gap of a proximity sensor and explain hysteresis",
     "sns-04": "Name three kinds of photo eye and say what fools each one",
     "sns-05": "Wire a three-wire sensor and match PNP or NPN to the input",
     "sns-06": "Scale a 4 to 20 mA signal and tell zero from a broken loop",
     "sns-07": "Find a sensor fault with its lamp and a meter, and leave safety devices alone"
    }
   },
   {
    "id": "pneumatics",
    "t": "Move it with air",
    "goal": "Clean and set the air of a machine, steer it with a 5/2 valve, clamp a part, find faults, and lock the air out.",
    "time": "About 20 minutes",
    "steps": [
     "Air in a tank",
     "Build the air unit",
     "Water in the bowl",
     "Set the regulator",
     "Pulling is weaker",
     "Five ports, two positions",
     "Read the drawing",
     "Clamp without a bang",
     "Who tells the valve?",
     "The emergency stop",
     "Follow the hiss",
     "The valve does not move",
     "Take the air away"
    ],
    "tasks": 13,
    "skills": {
     "pnu-01": "Follow the air from the receiver to the machine and put the air unit in order",
     "pnu-02": "Drain a filter bowl and set a regulator to the machine plate",
     "pnu-03": "Work out the push and the pull of an air cylinder",
     "pnu-04": "Name the ports of a 5/2 valve and read its symbol",
     "pnu-05": "Set the speed of a cylinder and place its sensors",
     "pnu-07": "Lock out a machine and prove that its air is gone",
     "pnu-06": "Find a leak, a stuck valve or a wrong pressure in a safe order"
    }
   },
   {
    "id": "drives",
    "t": "Belts, chains and straight shafts",
    "goal": "Set up a belt drive, judge a chain, press a bearing on the right ring, and align a motor with a pump.",
    "time": "About 20 minutes",
    "steps": [
     "Follow the turning",
     "Choose the big sheave",
     "A gear in between",
     "Lock it before you touch it",
     "Read the grooves",
     "Line up the sheaves",
     "Pull the belt tight",
     "Measure the chain",
     "Press on the right ring",
     "Find the soft foot",
     "Turn it and read the dial",
     "Shims: half the reading",
     "Now side to side",
     "Before you press Start"
    ],
    "tasks": 14,
    "skills": {
     "drv-01": "Work out speed and direction through belts, gears and chains, and say what happens to the torque",
     "drv-02": "Lock out a drive before work, and put it back in service with its guards on",
     "drv-03": "Judge a sheave groove and line up two sheaves with a straightedge",
     "drv-04": "Set the tension of a V-belt from its span and the force to press it",
     "drv-05": "Measure chain wear and oil a chain where it counts",
     "drv-06": "Press and grease a ball bearing without harming it",
     "drv-07": "Correct a soft foot and align a motor with shims, a dial indicator and jacking bolts"
    }
   },
   {
    "id": "networks",
    "t": "Machines that talk",
    "goal": "Follow a message through the network of a machine, give each device a good address, and find where a dead connection stops.",
    "time": "About 20 minutes",
    "steps": [
     "Follow the news",
     "A quiet way for the cable",
     "The round plug and the flat plug",
     "Read the lights",
     "An address of its own",
     "The wrong neighborhood",
     "What a ping proves",
     "Two with one address",
     "Six languages",
     "Read a register",
     "When the line goes dead",
     "A calm screen",
     "From the bottom up",
     "Keep strangers out"
    ],
    "tasks": 14,
    "skills": {
     "net-01": "Name the devices of a machine network and follow a message from the sensor to the screen",
     "net-02": "Choose the plug and the way for a network cable in a shop",
     "net-04": "Use link lights and a ping, from the bottom up, to find where a connection stops",
     "net-03": "Give a device an address that is free and in the right subnet",
     "net-05": "Match six industrial protocols to their jobs and read a register with its scale",
     "net-06": "Explain what a machine and its screen must do when the connection dies",
     "net-07": "Keep a machine network safe with five habits, and know who to call"
    }
   }
  ]
 },
 {
  "id": "machining",
  "n": "Machine shop and CNC",
  "d": "Turn, mill and program.",
  "jobs": "Machinist, CNC operator, CNC programmer",
  "station": "quality",
  "lessons": [
   {
    "id": "bench-layout",
    "t": "Lay it out, cut it by hand",
    "goal": "Take a drawing and a raw bar, and make a small part with layout tools, saw, file, drill press, tap and countersink.",
    "time": "About 20 minutes",
    "steps": [
     "Where do you start?",
     "Pick a file",
     "Square means no light",
     "Scribe a line",
     "A mark for the drill",
     "Three teeth in the metal",
     "Saw beside the line",
     "Clamp it, or it spins",
     "How fast?",
     "The hole before the thread",
     "The tap feels springy",
     "Sink the screw head",
     "Set the grinder",
     "Does it match the drawing?"
    ],
    "tasks": 14,
    "skills": {
     "bnc-01": "Choose datum edges, make them square and check them with light",
     "bnc-03": "Choose a file and a hacksaw blade, and cut to a line without hurting yourself or the part",
     "bnc-02": "Lay out lines and hole centers with blue, a height gauge and punches",
     "bnc-04": "Clamp work on a drill press, set the speed and drill a hole safely",
     "bnc-05": "Find the tap drill size, tap a thread by hand and countersink a hole",
     "bnc-06": "Check a bench grinder before you switch it on",
     "bnc-07": "Compare a finished part with its drawing and say if it passes"
    }
   },
   {
    "id": "lathe",
    "t": "Turn a part on a lathe",
    "goal": "Hold a bar in a lathe, set the speed, cut it to size with a shoulder and a thread, and know what went wrong when it does.",
    "time": "About 20 minutes",
    "steps": [
     "Four handwheels",
     "Before you press start",
     "How far may it stick out?",
     "Tool on center",
     "Set the speed",
     "Face the end",
     "A hole from the tailstock",
     "Hold up the far end",
     "The dial and the diameter",
     "Clear the chips",
     "Measure, then the last cut",
     "Stop at the shoulder",
     "Cut the thread",
     "Three parts, three faults"
    ],
    "tasks": 14,
    "skills": {
     "lat-01": "Name the parts of a lathe and say what each handwheel moves",
     "lat-02": "Make a lathe safe before the spindle turns, and clear chips without using your hands",
     "lat-03": "Hold a bar short in a three-jaw chuck, or support it with a center",
     "lat-05": "Set a tool on center, face an end and make a hole from the tailstock",
     "lat-04": "Work out the spindle speed from cutting speed and diameter",
     "lat-06": "Turn a diameter and a shoulder to size with the dials and a micrometer",
     "lat-07": "Start a thread with the thread dial and find the cause of taper, chatter and a nub"
    }
   },
   {
    "id": "mill",
    "t": "Square it up on a mill",
    "goal": "Square the head and the vise of a hand mill, square a block, cut a slot, a pocket and a thread to size, and know what went wrong when a cut is bad.",
    "time": "About 20 minutes",
    "steps": [
     "Look before you start it",
     "Square the head",
     "Square the vise",
     "Seat the block",
     "Four faces, one after another",
     "Put the cutter in",
     "Count the turns",
     "You went too far",
     "Which way to feed",
     "A slot to size",
     "A pocket, not quite deep enough",
     "Drill for a thread",
     "Four equal flats",
     "What went wrong?"
    ],
    "tasks": 14,
    "skills": {
     "mil-01": "Name the parts of a knee mill and make it safe before the spindle turns",
     "mil-02": "Square the head and the vise with an indicator",
     "mil-03": "Seat a part on parallels and square a block, face by face",
     "mil-04": "Choose a cutter, a holder and the right direction of feed",
     "mil-05": "Move an exact distance by counting turns, and take up the backlash",
     "mil-06": "Cut a slot, a pocket and a threaded hole to size with rough and finish cuts",
     "mil-07": "Divide a circle with an index crank and find the cause of a bad cut"
    }
   },
   {
    "id": "metals",
    "t": "Know your metal",
    "goal": "Tell metals apart, read their marks and papers, see what a pull test and heat do to them, and take a true hardness reading.",
    "time": "About 20 minutes",
    "steps": [
     "Same size, other weight",
     "Try a magnet",
     "Read the sparks",
     "Read the stamp",
     "Bar and paper",
     "Pull it apart",
     "Past the critical point",
     "Out of the furnace",
     "Take the glass out of it",
     "Three ways to cool",
     "Hard skin, tough heart",
     "Where to press",
     "Small load, then big load",
     "Where the crack starts"
    ],
    "tasks": 14,
    "skills": {
     "met-01": "Sort common metals by weight, magnet and spark, and say what each test cannot prove",
     "met-02": "Read a steel or aluminum number and pick a metal for a job",
     "met-03": "Match a bar to its mill test report by heat number",
     "met-04": "Read yield, ultimate strength and break on a pull test",
     "met-05": "Harden and temper steel by temperature, and say what happens to the grains",
     "met-06": "Choose between annealing, normalizing, hardening and case hardening",
     "met-07": "Set up a Rockwell test that gives a true number, and spot a shape that starts cracks"
    }
   },
   {
    "id": "cnc-mill",
    "t": "Program a CNC mill",
    "goal": "Set up a CNC mill, read its program line by line, catch a mistake before it crashes, and correct the first part.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the machine",
     "Think like the tool",
     "Two zeros",
     "Find the edge",
     "Every tool has a length",
     "How fast to turn",
     "How fast to feed",
     "Put the lines in order",
     "Around the corner",
     "Which side of the line?",
     "Deep enough, not too deep",
     "Prove it out",
     "Find the bug",
     "Measure and correct"
    ],
    "tasks": 14,
    "skills": {
     "cnm-01": "Name the parts of a CNC mill and stop a move that looks wrong",
     "cnm-02": "Tell X, Y and Z from the tool’s point of view and set part zero",
     "cnm-03": "Set and choose the tool length offset for each tool",
     "cnm-04": "Work out spindle speed and feed for an end mill",
     "cnm-05": "Read the lines of a simple mill program, with arcs and a drill cycle",
     "cnm-07": "Use cutter compensation and correct a size with the wear offset",
     "cnm-06": "Prove out a new program and find a mistake in it"
    }
   },
   {
    "id": "cnc-lathe",
    "t": "Set up a CNC lathe",
    "goal": "Set up a CNC lathe, understand each cycle in its program, and correct the first part.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the machine",
     "X is a diameter",
     "Soft jaws, cut to fit",
     "How hard to squeeze",
     "Touch off the tool",
     "The nose is round",
     "A top limit for the spindle",
     "Prove it out",
     "Rough it out",
     "Feed and finish",
     "Cut a thread",
     "Cut it off",
     "A nest of chips",
     "Measure and correct"
    ],
    "tasks": 14,
    "skills": {
     "cnl-01": "Name the parts of a CNC lathe and keep its door switch honest",
     "cnl-02": "Read X as a diameter and Z from the finished face",
     "cnl-03": "Bore soft jaws and choose a chuck pressure that holds without bending",
     "cnl-04": "Touch off a tool and correct a size with X wear",
     "cnl-05": "Use nose radius compensation and a top spindle limit",
     "cnl-07": "Prove out a new lathe program step by step",
     "cnl-06": "Read the roughing, finishing, threading and cut-off lines of a program"
    }
   },
   {
    "id": "cam",
    "t": "From model to toolpath",
    "goal": "Turn a solid model into a safe toolpath: plan the setup, pick tools, set the cuts, find the crash on the screen and read the posted program.",
    "time": "About 20 minutes",
    "steps": [
     "Model against drawing",
     "Change one number",
     "What can the tool reach?",
     "A tool that fits",
     "The order of the work",
     "The way down",
     "How far to the side",
     "How deep at once",
     "Simulate: will it crash?",
     "Which way around?",
     "Ridges on the slope",
     "Fly high enough",
     "Read what the post wrote",
     "A new revision"
    ],
    "tasks": 14,
    "skills": {
     "cam-01": "Check a model against its drawing and change it by its main sizes",
     "cam-02": "Plan a setup: stock, program zero and the faces a tool can reach",
     "cam-03": "Choose a cutter that fits the inside corner and reaches the floor",
     "cam-04": "Put operations in order, and choose a safe way in and the cutting direction",
     "cam-05": "Set stepover and stepdown from load, time and surface",
     "cam-06": "Find a crash in the simulation and set safe heights",
     "cam-07": "Read a posted program and keep drawing, program and setup sheet at one revision"
    }
   }
  ]
 },
 {
  "id": "robotics",
  "n": "Robots and vision",
  "d": "Teach robots and cameras.",
  "jobs": "Robotics technician, machine vision technician",
  "station": "workshop",
  "lessons": [
   {
    "id": "robot-arm",
    "t": "Jog and teach a robot arm",
    "goal": "Enter a robot cell safely, jog and teach a six-axis robot in slow mode, and recover it after a stop.",
    "time": "About 20 minutes",
    "steps": [
     "Meet the six joints",
     "The way into the cell",
     "Slow it down first",
     "Three positions, one is safe to move",
     "Jog one joint",
     "Straight lines need a frame",
     "Tell it how long the tool is",
     "How much can it carry?",
     "Choose the gripper",
     "Teach the point above",
     "Two ways from A to B",
     "When the wrist lines up",
     "After a stop",
     "Before your hands go in"
    ],
    "tasks": 14,
    "skills": {
     "rob-01": "Name the six joints of a robot arm and say what each one moves",
     "rob-02": "Enter a robot cell the right way and say what stops the robot",
     "rob-03": "Use the mode key, the enabling switch and the emergency stop on a pendant",
     "rob-04": "Jog a robot in joint mode and in a straight line in the right frame",
     "rob-05": "Check the tool center point, the payload and the gripper before a job",
     "rob-06": "Teach a pick with an approach point and choose joint or linear moves",
     "rob-07": "Recover a robot after a stop, and lock it out before repair"
    }
   },
   {
    "id": "robot-program",
    "t": "Program a pick and place",
    "goal": "Write, connect, test and hand over a pick and place program that waits for real signals and fills a tray.",
    "time": "About 20 minutes",
    "steps": [
     "Read the program",
     "The order of one pick",
     "Cut the corner",
     "Do not guess the time",
     "Shake hands with the PLC",
     "One signal is missing",
     "Check every wire first",
     "One corner fills the tray",
     "When the gripper is empty",
     "Tell it what it carries",
     "The first run",
     "Find the slow line",
     "Home, and start again",
     "For the next person"
    ],
    "tasks": 14,
    "skills": {
     "rbp-01": "Read a robot program line by line and put the lines of a pick and place in order",
     "rbp-02": "Choose a full stop or a blend for each point and check what the blend cuts off",
     "rbp-03": "Connect a robot and a PLC with signals, and find the one that is missing",
     "rbp-04": "Fill a tray from one taught corner with a counter and offsets",
     "rbp-05": "Handle an empty gripper and set the payload in a program",
     "rbp-06": "Test a new program in safe steps and bring the robot home after a stop",
     "rbp-07": "Shorten the cycle time and hand the program over with a backup and a note"
    }
   },
   {
    "id": "robot-cell",
    "t": "Plan a robot cell",
    "goal": "Plan a robot cell for a lathe, from the job and the numbers to the guards and the acceptance test.",
    "time": "About 20 minutes",
    "steps": [
     "Is this a job for a robot?",
     "Beat the clock",
     "Which robot?",
     "Reach is more than distance",
     "What falls when the air is gone?",
     "How big are the cups?",
     "How do the parts come in?",
     "One round at the lathe",
     "How far away is the light curtain?",
     "A place to be trapped",
     "Where does the reset button go?",
     "Lock every energy",
     "What the computer did not see",
     "Is the cell ready?"
    ],
    "tasks": 14,
    "skills": {
     "cel-01": "Judge if a job fits a robot and work out the time that each part may take",
     "cel-02": "Choose a robot by payload and place it so that it reaches every point with the right wrist angle",
     "cel-03": "Choose a gripper, size a vacuum cup, and say what happens when air or power is lost",
     "cel-04": "Plan how parts come in and the order of one round of machine tending",
     "cel-05": "Place a light curtain, a fence and a reset button, and find places where a person can be trapped",
     "cel-06": "Plan lockout points for every energy and hoses that do not twist or rub",
     "cel-07": "Correct a simulated cell with real measurements and plan its acceptance test"
    }
   },
   {
    "id": "cobot",
    "t": "Work next to a robot",
    "goal": "Judge a robot that works beside people, set and lock its limits, and prove that it stops.",
    "time": "About 20 minutes",
    "steps": [
     "What makes this robot dangerous?",
     "Four ways to share the work",
     "Risk assessment, step by step",
     "Free to move, or trapped?",
     "Make the tool round",
     "Slow it down until the bump is soft",
     "Keep it away from the head",
     "Faster needs more room",
     "Teach a point by hand",
     "Where may the tool point?",
     "The last thing before you leave",
     "Prove that it stops",
     "It stopped by itself. Why?",
     "The right job for a cobot"
    ],
    "tasks": 14,
    "skills": {
     "cob-01": "Judge a whole robot application: tool, part, place and people, not only the arm",
     "cob-02": "Choose among the four ways for a person and a robot to share a space",
     "cob-03": "Put the steps of a risk assessment in order and use them on one task",
     "cob-04": "Tell a passing bump from clamping, and make a contact softer",
     "cob-07": "Set, lock and test the limits, and recover after a protective stop",
     "cob-05": "Explain why a faster robot needs a larger safe distance",
     "cob-06": "Lead a robot by hand to teach a point"
    }
   },
   {
    "id": "vision",
    "t": "Teach a camera to inspect",
    "goal": "Set up a camera station on a conveyor, prove that it catches bad parts, and find the cause when rejects go up.",
    "time": "About 20 minutes",
    "steps": [
     "Four parts of one station",
     "How many pixels on the scratch?",
     "Make it sharp",
     "Freeze a moving part",
     "Three jobs, three lights",
     "Keep the sun out",
     "The right moment",
     "Find it first",
     "Black or white",
     "From pixels to inches",
     "Where is the limit?",
     "Did it really leave?",
     "Rejects go up",
     "When a model learns"
    ],
    "tasks": 14,
    "skills": {
     "vis-01": "Name the parts of a camera station and choose jobs that suit it",
     "vis-02": "Work out how many pixels lie across the smallest defect",
     "vis-03": "Set focus, exposure and trigger so that a moving part is sharp and whole in the picture",
     "vis-04": "Choose the light that shows a scratch, an edge or a code, and block the light from the room",
     "vis-05": "Find a part, set a threshold and calibrate pixels to inches",
     "vis-06": "Set a pass and fail limit with known good and known bad parts, and test a trained model fairly",
     "vis-07": "Prove that rejects leave the line, and find the cause when rejects go up"
    }
   },
   {
    "id": "scan-3d",
    "t": "Scan a part into the computer",
    "goal": "Choose the right tool, set up a scanner, scan a part from every side, and compare it with its design without fooling yourself.",
    "time": "About 20 minutes",
    "steps": [
     "Three tools, one tight bore",
     "How light finds a height",
     "Three words people mix up",
     "Before the first scan",
     "What the scanner cannot read",
     "Stick on the last target",
     "How far away?",
     "Turn the part",
     "Join two scans",
     "What is still missing?",
     "From points to a model",
     "Set the color scale",
     "Best fit or datums?",
     "May you copy it?"
    ],
    "tasks": 14,
    "skills": {
     "scn-01": "Choose between a caliper, a coordinate measuring machine and a 3D scanner for a job",
     "scn-02": "Explain how a scanner finds a point, and tell accuracy, repeatability and resolution apart",
     "scn-03": "Read the laser label, warm up, calibrate and check a scanner on a known length",
     "scn-04": "Prepare a part for scanning with a clean, dull surface and well-placed targets",
     "scn-05": "Scan from the right distance and from every side, join the scans, and say what was not seen",
     "scn-06": "Turn a scan into a model without inventing data or design sizes",
     "scn-07": "Compare a scan with a design using the right limits and datums, and report it honestly"
    }
   },
   {
    "id": "vision-guided",
    "t": "Let the robot see",
    "goal": "Choose, calibrate, check and repair a camera that tells a robot where the parts are, on a table, in a bin and on a belt.",
    "time": "About 20 minutes",
    "steps": [
     "A fixture or a camera?",
     "On a post or on the wrist?",
     "The chain of frames",
     "Show it the dots",
     "Check it with a pointer",
     "X, Y and turn",
     "The height trap",
     "The grip turns with the part",
     "How sure is it?",
     "Which one first?",
     "Hit a moving part",
     "Nothing found",
     "The picks drift off",
     "Who protects you?"
    ],
    "tasks": 14,
    "skills": {
     "vgr-01": "Choose between a fixture and a camera, and between a camera on a post and on the wrist",
     "vgr-02": "Calibrate a camera to a robot with poses that differ, and check the error with a pointer",
     "vgr-03": "Read X, Y and turn from a picture and place the grip relative to the part",
     "vgr-04": "Correct the place of a tall part for the height that a 2D camera does not see",
     "vgr-05": "Set a score limit and choose which part in a bin the robot can take first",
     "vgr-06": "Work out with an encoder where a part on a moving belt will be",
     "vgr-07": "Find out why picks fail, save the evidence, and know what protects people"
    }
   }
  ]
 },
 {
  "id": "plant",
  "n": "The plant floor",
  "d": "Work safe, keep it running.",
  "jobs": "Production technician, quality technician, maintenance technician",
  "station": "hangar",
  "lessons": [
   {
    "id": "maintenance",
    "t": "Fix it before it breaks",
    "goal": "Find a bad bearing early, plan the repair, fix the cause and hand the machine back with a good record.",
    "time": "About 20 minutes",
    "steps": [
     "Wait, or look ahead",
     "Read the work order",
     "Eyes before tools",
     "Heat without touching",
     "Put the sensor where it counts",
     "Which sign comes first",
     "Draw the line",
     "Pick the day",
     "Make it dead",
     "Open the cause",
     "Ask why until it ends",
     "The right grease, the right amount",
     "Hand it back",
     "Cut the search in half"
    ],
    "tasks": 14,
    "skills": {
     "mnt-01": "Choose between reactive, preventive and predictive maintenance for a machine",
     "mnt-02": "Read a work order and write a record the next shift can use",
     "mnt-03": "Check a running machine by eye, ear, heat and vibration without touching it",
     "mnt-04": "Set a baseline and an alert line, read a trend and pick the repair day",
     "mnt-05": "Make a pump safe to open, and hand it back safely",
     "mnt-06": "Find the root cause of a failure and change the work so that it does not return",
     "mnt-07": "Give a bearing the right amount of the right grease",
     "mnt-08": "Find a fault by splitting the system in half and changing one thing at a time"
    }
   },
   {
    "id": "line",
    "t": "Keep the line moving",
    "goal": "Follow a part through a line, set the takt, find the bottleneck, and help the line with cards, 5S, the stop cord, a quick changeover and a good handover.",
    "time": "About 20 minutes",
    "steps": [
     "Follow one lantern",
     "The beat of the line",
     "Find the slow station",
     "Where does help count?",
     "Wait for the card",
     "One at a time",
     "A bench you can trust",
     "Read the work instruction",
     "Stop the line",
     "Only one way in",
     "Change over fast",
     "Seven wastes on one floor",
     "One shift in one number",
     "Hand it over"
    ],
    "tasks": 14,
    "skills": {
     "lin-01": "Follow a part through a line and compare each cycle time with the takt time",
     "lin-02": "Find the bottleneck of a line and say what a faster station would change",
     "lin-03": "Explain pull with a kanban card and why one-piece flow is sooner done than a batch",
     "lin-04": "Keep a bench in order with 5S and work to a written work instruction",
     "lin-05": "Stop the line for a bad part and error-proof a simple fixture",
     "lin-06": "Name the seven wastes and plan a changeover with a short stop",
     "lin-07": "Work out the OEE of a shift and hand the line over to the next one"
    }
   },
   {
    "id": "spc",
    "t": "Catch it before it goes bad",
    "goal": "Measure parts from a running lathe, keep an X-bar and R chart, catch a drift before a bad part is made, and find its cause.",
    "time": "About 20 minutes",
    "steps": [
     "No two are the same",
     "Pick five the right way",
     "One dot for five parts",
     "Where the limits come from",
     "Two kinds of limits",
     "Hands off",
     "Read the signals",
     "Run the line",
     "Stop the machine",
     "Hold the parts",
     "Find what changed",
     "Ask why again",
     "Wide enough and centered",
     "A sample is a risk"
    ],
    "tasks": 14,
    "skills": {
     "spc-01": "Tell common cause variation from a special cause",
     "spc-02": "Take a subgroup of five and work out its average and range",
     "spc-03": "Work out control limits and keep them apart from the tolerance",
     "spc-04": "Read an X-bar and R chart and act only on a signal",
     "spc-05": "Stop, hold and sort the parts since the last good check",
     "spc-06": "Trace a signal to its cause and keep it from coming back",
     "spc-07": "Explain Cp, Cpk and the risk in a sampling plan"
    }
   },
   {
    "id": "tracking",
    "t": "Every part has a history",
    "goal": "Mark, scan and record parts, then use the record to find a bad lot and keep the recall small.",
    "time": "About 20 minutes",
    "steps": [
     "The batch and the one",
     "Find a code that fits",
     "Leave it some room",
     "One number that checks the rest",
     "A phone can read it",
     "Where the hammer may hit",
     "Radio does not like metal",
     "Four scans before the press",
     "The station says no",
     "Take the right tube",
     "Mistakes stay visible",
     "Search backward",
     "Search forward",
     "Two parts, one number"
    ],
    "tasks": 14,
    "skills": {
     "trk-01": "Tell a lot number from a serial number and say what each one finds",
     "trk-02": "Choose a code that fits, give it a clear zone and work out its check digit",
     "trk-03": "Judge a mark, and choose a place on a part where a mark does no harm",
     "trk-04": "Put an RFID tag where the gate can read it, and keep the wrong pallet out",
     "trk-05": "Record a step at a station honestly, and correct a mistake without hiding it",
     "trk-06": "Pick the right material by date and status, and keep held material apart",
     "trk-07": "Trace a failure back to its lot, find each unit with that lot, and spot a mark that does not fit its record"
    }
   },
   {
    "id": "digital-twin",
    "t": "Try it on the model first",
    "goal": "Know what a digital twin is, build trust in a simulation, use it to choose a change, and bring the change to the real machine safely.",
    "time": "About 20 minutes",
    "steps": [
     "Which one is the twin?",
     "One clear question",
     "What to leave out",
     "Measure again and again",
     "Why the average lies",
     "Stops and repairs",
     "Room to wait",
     "Where does room help?",
     "One run is not an answer",
     "Let it warm up",
     "Check before you trust",
     "One change at a time",
     "The two disagree",
     "From the model to the machine"
    ],
    "tasks": 14,
    "skills": {
     "twn-01": "Tell a drawing, a model, a simulation and a digital twin apart",
     "twn-02": "Turn a wish into one clear question, and choose what the model needs for it",
     "twn-03": "Collect times that vary and explain why an average is not enough",
     "twn-04": "Work out how much of the time a machine is ready, and say where a buffer helps",
     "twn-05": "Read a set of runs: average, range and warm-up",
     "twn-06": "Check a model with your own sums and with the real line before you compare changes",
     "twn-07": "Find out why a twin and its machine disagree, and bring a tested change to the machine safely"
    }
   },
   {
    "id": "design-to-make",
    "t": "Design it so it can be made",
    "goal": "Turn a costly product into a good one: fewer parts, honest tolerances, the right process for the number, and a change order that everybody can follow.",
    "time": "About 20 minutes",
    "steps": [
     "Where does the money go?",
     "Must it be its own part?",
     "How tight is tight enough?",
     "Stack them up",
     "Which one do you change?",
     "Use what is on the shelf",
     "Too close to the bend",
     "Ribs, not lumps",
     "Will it leave the mold?",
     "Which way up on the printer?",
     "How many will you make?",
     "Push against the stops",
     "Drop it in from above",
     "Change it in the open"
    ],
    "tasks": 14,
    "skills": {
     "dfm-01": "Find what drives the cost of a product and name the design choice behind it",
     "dfm-02": "Decide which parts can become one and plan an assembly from above",
     "dfm-03": "Set a tolerance from the function and add up a tolerance stack two ways",
     "dfm-04": "Choose standard sizes and place holes in sheet metal with respect to the bend",
     "dfm-05": "Shape a molded or printed part for its process: even walls, ribs, draft and direction",
     "dfm-06": "Work out the break-even number between two processes",
     "dfm-07": "Locate and clamp a part with 3-2-1, and turn pilot run results into a change order"
    }
   }
  ]
 },
 {
  "id": "safety",
  "n": "Safety at work",
  "d": "Know your rights, find the danger, fix it.",
  "jobs": "Every job in a plant, a shop or a warehouse",
  "station": "hangar",
  "lessons": [
   {
    "id": "your-rights",
    "t": "Know your rights",
    "goal": "Say what your employer has to give you, report a danger or an injury, get your records, and reach OSHA without losing your job for it.",
    "time": "About 20 minutes",
    "steps": [
     "Find the notice",
     "Whose job is it?",
     "Something is wrong",
     "Words you understand",
     "You got hurt",
     "Does it go on the log?",
     "Last year on one page",
     "The clock is running",
     "Your own records",
     "Write to OSHA",
     "The inspector is here",
     "They cut your hours"
    ],
    "tasks": 12,
    "skills": {
     "osha-01": "Say what your employer owes you, and act when it is missing"
    }
   },
   {
    "id": "get-out",
    "t": "When the alarm sounds",
    "goal": "Find two ways out of any building, tell when one of them is blocked, judge a small fire, and get yourself counted outside.",
    "time": "About 20 minutes",
    "steps": [
     "Two ways out",
     "Clear the way",
     "Push and go",
     "The door that fools you",
     "Read the plan",
     "Starve the fire",
     "Read the letters",
     "How far to walk?",
     "Is it ready?",
     "What do you do first?",
     "Where do you stand?",
     "Somebody is missing"
    ],
    "tasks": 12,
    "skills": {
     "osha-03": "Find the way out, judge a small fire, and know when to leave"
    }
   },
   {
    "id": "suit-up",
    "t": "Suit up",
    "goal": "Spot what could hurt you in a shop, pick the gear that matches it, check it, and wear it right.",
    "time": "About 20 minutes",
    "steps": [
     "Look before you dress",
     "Fix it first",
     "Chips come from the side",
     "Splash is different",
     "Which glove?",
     "How long in the noise?",
     "Get the plug in",
     "Before the respirator",
     "What breaks the seal?",
     "Look it over",
     "Who pays?",
     "The last piece"
    ],
    "tasks": 12,
    "skills": {
     "osha-05": "Pick, check and wear the right protective gear for the job"
    }
   },
   {
    "id": "guards",
    "t": "Nothing gets past the guard",
    "goal": "Find the three danger spots on a machine, set a grinder, test a wheel by ear, choose a guard for the people who really stand there, and lead a guard round that ends with a fix.",
    "time": "About 20 minutes",
    "steps": [
     "Where can it bite?",
     "The gap at the grinder",
     "Listen to the wheel",
     "Nine feet up, or five?",
     "Somebody took it off",
     "Which guard fits?",
     "Can a finger reach it?",
     "The drum that keeps turning",
     "A gap for a finger",
     "It walks",
     "A cloth on the rolls",
     "Your round"
    ],
    "tasks": 12,
    "skills": {
     "osha-28": "Spot a machine that can hurt you and fix the guard first"
    }
   },
   {
    "id": "lockout",
    "t": "Nobody can turn it on",
    "goal": "Find every energy in a machine, lead a lockout in the right order, run a group lock box and a shift change, and say when a lock may be removed by somebody else.",
    "time": "About 20 minutes",
    "steps": [
     "Four ways to get hurt",
     "Work from the right sheet",
     "Tell them first",
     "Five parts, one order",
     "Locked is not empty",
     "Try it, then turn it back",
     "No place for a lock",
     "Six people, one box",
     "Three o’clock",
     "A lock left behind",
     "Just a minute",
     "The yearly check"
    ],
    "tasks": 12,
    "skills": {
     "osha-27": "Run a lockout from start to finish"
    }
   },
   {
    "id": "live-parts",
    "t": "Cords, panels and wet floors",
    "goal": "Spot damaged cords, bad plugs, wet spots and open panels, keep the space clear, and tell which jobs belong to a qualified person.",
    "time": "About 20 minutes",
    "steps": [
     "Read the cord",
     "How little is enough?",
     "Count the pins",
     "Not a cord for keeps",
     "Water on the floor",
     "Three feet, always",
     "The hole in the cover",
     "Which breaker?",
     "Who may open it?",
     "Lock it out",
     "Whose lock is it?",
     "Somebody cannot let go"
    ],
    "tasks": 12,
    "skills": {
     "osha-04": "Find what can shock you, and know who may open it"
    }
   },
   {
    "id": "ladders-and-roofs",
    "t": "Ladders and roofs",
    "goal": "Get up to a flat roof, work near its edge and its skylights, and get back down, with the right protection at every step.",
    "time": "About 20 minutes",
    "steps": [
     "Look up first",
     "Read the ladder",
     "What is it standing on?",
     "One out, four up",
     "Three feet past",
     "Both hands free",
     "The floor that is not a floor",
     "How close is too close?",
     "Draw the line",
     "Three feet from the edge",
     "What could land on somebody?",
     "The way down"
    ],
    "tasks": 12,
    "skills": {
     "saf-07": "Climb a ladder, work on a roof, work alone and lift without getting hurt"
    }
   },
   {
    "id": "forklift",
    "t": "The truck that tips",
    "goal": "Decide who may drive, find what is wrong with a truck before it rolls, keep it from tipping, and keep people out of its way.",
    "time": "About 20 minutes",
    "steps": [
     "Who gets the key?",
     "Walk around it",
     "Read the plate",
     "Three points, not four",
     "Load uphill",
     "How low can you go?",
     "You cannot see over it",
     "Before it drives in",
     "Stop the truck",
     "She wants a lift",
     "While it charges",
     "The blind corner"
    ],
    "tasks": 12,
    "skills": {
     "osha-26": "Keep people and trucks apart, and check a forklift before use"
    }
   },
   {
    "id": "move-it",
    "t": "Stacked, strapped, lifted",
    "goal": "Plan where material is stored, find the real weight of a load, pick gear that can carry it, and lead a lift with nobody in the way.",
    "time": "About 20 minutes",
    "steps": [
     "Clear the aisle",
     "It moved",
     "What can this floor hold?",
     "Away from the hole",
     "The hidden weight",
     "One of three slings",
     "Flat legs pull harder",
     "Measure the link",
     "Where does it balance?",
     "Before you cut the strap",
     "Send the scrap down",
     "Lead the lift"
    ],
    "tasks": 12,
    "skills": {
     "osha-22": "Store and move materials so nothing falls on anyone"
    }
   },
   {
    "id": "body-work",
    "t": "Your back is not a crane",
    "goal": "Find the reach, the bend, the twist and the shaking in a job, and change the job so it is easier on the body.",
    "time": "About 20 minutes",
    "steps": [
     "What hurts later",
     "Bring it close",
     "Between knee and shoulder",
     "Turn your feet",
     "Two people or a cart?",
     "Overhead all day",
     "The tool that shakes",
     "Raise the bench",
     "Off your knees",
     "Numb fingers",
     "Touch it once",
     "Rebuild one job"
    ],
    "tasks": 12,
    "skills": {
     "osha-23": "Change the job so it does not wear out the body"
    }
   },
   {
    "id": "whats-in-the-bottle",
    "t": "What is in the bottle?",
    "goal": "Read the label on a chemical, find what you need on its data sheet, and know what to do when it spills.",
    "time": "About 20 minutes",
    "steps": [
     "The bottle with no name",
     "How bad is it?",
     "Eight pictures",
     "You fill a bottle",
     "The sheet behind the label",
     "What do you wear?",
     "Where are the sheets?",
     "Two that must not meet",
     "How it gets in",
     "A new drum",
     "Something spills",
     "Make the label"
    ],
    "tasks": 12,
    "skills": {
     "osha-06": "Read a chemical label and a safety data sheet, and act on them"
    }
   },
   {
    "id": "hazmat",
    "t": "Gas, acid, fire",
    "goal": "Store fuel, gas and acid so they stay apart and stay put, and keep your crew out of a leak that is not their job.",
    "time": "About 20 minutes",
    "steps": [
     "It lights in the cold",
     "Where the vapor goes",
     "Pour without a spark",
     "The can somebody “improved”",
     "How full may the cabinet be?",
     "Acid goes into the water",
     "Four moves before it rolls",
     "Bad neighbors",
     "Count the empty ones too",
     "“I can just roll it over”",
     "Upwind and uphill",
     "Your Friday check"
    ],
    "tasks": 12,
    "skills": {
     "osha-30": "Store fuel, gas and acid so they stay apart and stay put"
    }
   },
   {
    "id": "hot-work",
    "t": "Sparks travel",
    "goal": "Plan a hot job from the first look to the last minute of the fire watch, and say no when something is missing.",
    "time": "About 20 minutes",
    "steps": [
     "How far do sparks go?",
     "The other side of the wall",
     "Move it, or cover it",
     "Before you sign",
     "The watch after the work",
     "Where the cylinders wait",
     "Which hose is done?",
     "Find the leak",
     "Pull it away from the face",
     "Somebody smells something",
     "The drum that was empty",
     "Above the ceiling"
    ],
    "tasks": 12,
    "skills": {
     "osha-25": "Plan hot work so nothing burns and nobody breathes it"
    }
   },
   {
    "id": "tight-space",
    "t": "Before you climb in",
    "goal": "Tell a confined space from any other, know when it needs a permit, and keep people out until the air, the pipes and the rescue are ready.",
    "time": "About 20 minutes",
    "steps": [
     "Three signs",
     "Does it need a permit?",
     "The sign on the hole",
     "Test before you open",
     "Which line first?",
     "Where does the blower stand?",
     "The number that says no",
     "Close the pipe, twice",
     "Three jobs at one hole",
     "Nobody answers",
     "Before you sign",
     "Close it down"
    ],
    "tasks": 12,
    "skills": {
     "osha-24": "Tell when a tight space needs a permit, and stop a deadly entry"
    }
   },
   {
    "id": "air-and-noise",
    "t": "How much is too much?",
    "goal": "Read an air report or a noise number, say if it is too much, and pick a fix that helps everybody.",
    "time": "About 20 minutes",
    "steps": [
     "Four kinds of trouble",
     "What gets through the filter?",
     "Where does the pump go?",
     "Average or ceiling?",
     "Eight hours, one number",
     "Your nose is no meter",
     "Where does the hood go?",
     "Where does the bad air go?",
     "85 and 90",
     "The law and the advice",
     "The result comes back",
     "You pick the fix"
    ],
    "tasks": 12,
    "skills": {
     "osha-31": "Read an air or noise result and pick the right control"
    }
   },
   {
    "id": "blood",
    "t": "Treat it all as if",
    "goal": "Tell who the blood rule covers, take off gloves without touching the dirty side, get needles and glass into the right box, clean up a spill in the right order, and lead somebody through the first hour after contact.",
    "time": "About 20 minutes",
    "steps": [
     "Does the rule cover you?",
     "Whose blood is it?",
     "Off without touching",
     "Above the ceiling",
     "How full is full?",
     "A spot on the floor",
     "Broken glass",
     "What goes in the red bag?",
     "The free shot",
     "It got in your eye",
     "The plan on the shelf",
     "Ready for the next one"
    ],
    "tasks": 12,
    "skills": {
     "osha-29": "Handle blood at work without catching anything"
    }
   },
   {
    "id": "lead-learn",
    "t": "It almost happened",
    "goal": "Make a near miss safe, find the cause, fix it so it stays fixed, and know who has to be told.",
    "time": "About 20 minutes",
    "steps": [
     "It missed everybody",
     "Who has to be told?",
     "Gone in ten minutes",
     "Ask, do not blame",
     "Keep asking why",
     "“Be more careful”",
     "Is it a work injury?",
     "The wrist",
     "A prize for silence",
     "Two out of forty",
     "Tell the crew",
     "Make it easy"
    ],
    "tasks": 12,
    "skills": {
     "osha-21": "Look into a near miss and fix the cause"
    }
   },
   {
    "id": "lead-plan",
    "t": "Find it before it finds you",
    "goal": "Walk a job before the crew comes, rank what you find, pick the strongest fix that works, and make sure it gets done.",
    "time": "About 20 minutes",
    "steps": [
     "The 6:30 walk",
     "Which one first?",
     "Five kinds of fix",
     "The best one that fits",
     "One job, four steps",
     "Who can say stop?",
     "Two crews, one hall",
     "Five minutes at seven",
     "Somebody says no",
     "Who, by when, who checks?",
     "When it goes on paper",
     "Tomorrow at 6:30"
    ],
    "tasks": 12,
    "skills": {
     "osha-20": "Find hazards before the work starts and pick the best fix"
    }
   }
  ]
 },
 {
  "id": "site-safety",
  "n": "Construction safety",
  "d": "Falls, power, trenches and lifts on a building site.",
  "jobs": "Every job on a building site",
  "station": "hangar",
  "lessons": [
   {
    "id": "con-falls",
    "t": "Six feet up",
    "goal": "Walk a building site, find the places where someone could fall, and say what has to be there before anyone works.",
    "time": "About 20 minutes",
    "steps": [
     "Three ways to stop a fall",
     "The number to know",
     "Set the rail",
     "The hole in the floor",
     "The window that needs a rail",
     "Check it before you wear it",
     "Where the hook goes",
     "What do you tie to?",
     "How much room is below?",
     "Look over the scaffold",
     "The ladder that ends too soon",
     "After the fall"
    ],
    "tasks": 12,
    "skills": {
     "osha-11": "Find where you can fall on a building site, and pick what stops it"
    }
   },
   {
    "id": "con-shock",
    "t": "Find the power first",
    "goal": "Find the power on a building site, keep your distance from it, and use outlets and cords that will not hurt you.",
    "time": "About 20 minutes",
    "steps": [
     "Look up, then look down",
     "Is that line dead?",
     "How far does the crane stay?",
     "Three ladders",
     "A place for the scaffold",
     "The boom is on the wire",
     "Outlets on a post",
     "Press the button first",
     "The other way: test the cords",
     "Five cords, one is right",
     "Before the bucket goes in",
     "Off, and it stays off"
    ],
    "tasks": 12,
    "skills": {
     "osha-12": "Keep yourself, your ladder and your machine away from the power on a building site"
    }
   },
   {
    "id": "con-struck",
    "t": "Heads up",
    "goal": "Spot what can swing, fall, roll or fly on a site, and find the place to stand and walk where it cannot reach you.",
    "time": "About 20 minutes",
    "steps": [
     "Four ways to get hit",
     "Under the hook",
     "Check the sling",
     "Hold it from far away",
     "The alarm is dead",
     "Where the driver sees you",
     "Be seen",
     "Stop it at the edge",
     "What will roll, what will topple?",
     "Turn the guard",
     "Turn the air down",
     "Cross the truck road"
    ],
    "tasks": 12,
    "skills": {
     "osha-13": "Stay out of the path of loads, trucks and things that fly"
    }
   },
   {
    "id": "con-caught",
    "t": "Nothing under, nothing between",
    "goal": "Tell when a trench, a machine, a raised load or a new wall can trap you, and what has to be in place before you go near.",
    "time": "About 20 minutes",
    "steps": [
     "What does dirt weigh?",
     "How deep is too deep?",
     "Slope it, shore it, shield it",
     "The way out",
     "Where does the dirt go?",
     "Who says it is safe today?",
     "The ground tells you",
     "Air you cannot trust",
     "The machine that swings",
     "Under something held up",
     "What can grab you",
     "A wall that is not done"
    ],
    "tasks": 12,
    "skills": {
     "osha-14": "Know when a trench, a machine or a load can trap you, and keep out"
    }
   },
   {
    "id": "con-gear",
    "t": "Dressed for the site",
    "goal": "Get dressed for a building site: match the gear to the danger, check it, make sure it fits, and know who pays.",
    "time": "About 20 minutes",
    "steps": [
     "Before the gate",
     "It has to fit",
     "Look inside the hat",
     "The letter in the hat",
     "Three jobs for your eyes",
     "Which shade?",
     "When the glove is the danger",
     "Who buys what?",
     "Cotton is not a plug",
     "Who can wear the mask today?",
     "Your own gear",
     "Dress for the roof"
    ],
    "tasks": 12,
    "skills": {
     "osha-15": "Pick the right gear for a building site, and check that it fits"
    }
   },
   {
    "id": "con-dust",
    "t": "What you breathe and hear",
    "goal": "Spot dust, old insulation, old paint, noise, heat and exhaust on a site, and pick the fix that works at the source.",
    "time": "About 20 minutes",
    "steps": [
     "The dust you cannot see",
     "Wet or dry?",
     "Catch it at the wheel",
     "How fast is the day full?",
     "Clean up without a cloud",
     "What the boss owes you",
     "Do not touch it yet",
     "Leave the lead at work",
     "Noise adds up",
     "First day in the heat",
     "Exhaust drifts in",
     "Best fix first"
    ],
    "tasks": 12,
    "skills": {
     "osha-16": "Spot the site hazards that hurt you slowly, and turn them down"
    }
   },
   {
    "id": "con-stairs",
    "t": "Every way up",
    "goal": "Look at any way up on a building site, say if it is good enough for your crew, and plan a better one if it is not.",
    "time": "About 20 minutes",
    "steps": [
     "How high is that door?",
     "One ladder for 27 people",
     "Which stair needs rails?",
     "A rail your hand can find",
     "Pans with nothing in them",
     "The step that feels wrong",
     "A stepladder is not a wall ladder",
     "The highest step",
     "Nail up a ladder",
     "The broken rung",
     "A ladder behind a door",
     "Monday’s way up"
    ],
    "tasks": 12,
    "skills": {
     "osha-32": "Pick, set and check stairs and ladders on a site"
    }
   },
   {
    "id": "con-scaffold",
    "t": "Who built this?",
    "goal": "Look over a scaffold from the ground up, say yes or no, and name the rule behind it.",
    "time": "About 20 minutes",
    "steps": [
     "Four tags, one yes",
     "How much brick goes up?",
     "The end that tips",
     "Fill the frame",
     "The side with no rail",
     "Four ways up",
     "When does it need the wall?",
     "Rails, harness, or both?",
     "Nobody rides",
     "Your own line",
     "“I don’t want to go up”",
     "Feet on the floor"
    ],
    "tasks": 12,
    "skills": {
     "osha-33": "Tell a scaffold you can climb from one you cannot"
    }
   },
   {
    "id": "con-dig",
    "t": "Read the dirt",
    "goal": "Plan a dig from the first walk to the morning check, sort the soil, and choose what holds the walls.",
    "time": "About 20 minutes",
    "steps": [
     "The pipe nobody marked",
     "Three clods on a table",
     "How far back?",
     "Mark it before you dig",
     "A box and a slope",
     "Take the braces out",
     "Next to the garage",
     "The trucks go by",
     "Deeper than 20 feet",
     "Where does the water go?",
     "Three ways across",
     "Before the first boot"
    ],
    "tasks": 12,
    "skills": {
     "osha-34": "Plan a dig, read the soil and choose the protection"
    }
   },
   {
    "id": "con-crane",
    "t": "On the hook",
    "goal": "Plan a lift from the ground up, check that the total weight fits the chart, and know who may do which job.",
    "time": "About 20 minutes",
    "steps": [
     "A place for the crane",
     "Set the legs",
     "The cord inside the line",
     "What counts as load?",
     "Read the chart",
     "Three jobs, five people",
     "Say it with your arms",
     "Somebody else says stop",
     "The daily look",
     "The wind picks up",
     "Nobody rides",
     "Before it leaves the ground"
    ],
    "tasks": 12,
    "skills": {
     "osha-35": "Lead a lift: ground, chart, rigging, signals"
    }
   },
   {
    "id": "con-tools",
    "t": "Ready, sharp, guarded",
    "goal": "Check a crew’s hand and power tools before work, stop the bad ones, keep guards working, decide who may use the tools that need training, and run the tool round.",
    "time": "About 20 minutes",
    "steps": [
     "The gang box",
     "The wrong tool",
     "Whose drill is it?",
     "The guard that sticks open",
     "The thin steel blade",
     "Pick a nail gun",
     "A hose that could whip",
     "Let go and it stops",
     "Before the first pin",
     "Block it first",
     "The can and the engine",
     "Your tool round"
    ],
    "tasks": 12,
    "skills": {
     "osha-36": "Choose, check and use hand and power tools without getting hurt"
    }
   },
   {
    "id": "con-concrete",
    "t": "Heavy, wet and not ready",
    "goal": "Check bars, forms, shores, hoses and panels before they can hurt somebody, and say when a pour has to stop.",
    "time": "About 20 minutes",
    "steps": [
     "The bars that stand up",
     "Which way does the bucket go?",
     "The form pushes back",
     "Does it match the drawing?",
     "“The deck just moved”",
     "When may the shores come out?",
     "Blocks on a young floor",
     "The hose that jumps",
     "Wet cement burns",
     "Brace it, then let go",
     "Nobody behind the jack",
     "Before the first truck"
    ],
    "tasks": 12,
    "skills": {
     "osha-37": "Keep a pour, a wall and a slab from hurting anyone"
    }
   },
   {
    "id": "con-steel",
    "t": "Up on the iron",
    "goal": "Lead work around new steel: check what has to be in place first, know who must be protected from a fall, and decide when other crews may come in.",
    "time": "About 20 minutes",
    "steps": [
     "Two notes before the first column",
     "Four bolts, or no column",
     "Before the hook lets go",
     "Too many on one hook",
     "Who has to hook up?",
     "Who stays out from under it?",
     "Where may the bundle land?",
     "The line on the roof",
     "Cut it today?",
     "Same floor, other number",
     "Whose wire is it?",
     "Your crew comes in next"
    ],
    "tasks": 12,
    "skills": {
     "osha-38": "Stay alive around steel that is still going up"
    }
   },
   {
    "id": "con-road",
    "t": "Trucks, cones and flaggers",
    "goal": "Plan and run a job next to a road, so that trucks, machines and cars never meet the people on foot.",
    "time": "About 20 minutes",
    "steps": [
     "Fewer trips in reverse",
     "Before the first load",
     "Frame up, belt on",
     "One seat, one person",
     "Dark at five",
     "Bucket down",
     "The ring that can fly",
     "Which sign?",
     "Where the flagger stands",
     "Lead the cars over",
     "Stay off the edge",
     "Set up the road"
    ],
    "tasks": 12,
    "skills": {
     "osha-39": "Keep moving machines and people apart"
    }
   },
   {
    "id": "con-fire",
    "t": "Fire on a half-built site",
    "goal": "Set up fire protection on a half-built site, keep fuel and heat apart, and lead everybody out when it burns.",
    "time": "About 20 minutes",
    "steps": [
     "Not ready yet",
     "Count the floor",
     "Where you run past it",
     "How much fuel may stay?",
     "One spot for the heater",
     "Linh has a headache",
     "Somebody opens the glue",
     "First the water",
     "The lumber is in the way",
     "Who hears you?",
     "The spare cylinder",
     "If it burns on Monday"
    ],
    "tasks": 12,
    "skills": {
     "osha-40": "Keep a site from burning, and get everyone out if it does"
    }
   }
  ]
 }
];
