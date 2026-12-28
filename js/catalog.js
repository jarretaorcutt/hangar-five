// Written by tools/lesson.mjs. The bays, their lessons and the steps of each lesson.
export const BAYS = [
 {
  "id": "drones",
  "n": "Drones",
  "d": "Fly for pay, build and repair.",
  "jobs": "Drone pilot, drone technician",
  "station": "workshop",
  "lessons": []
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
  "lessons": []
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
  "lessons": []
 }
];
