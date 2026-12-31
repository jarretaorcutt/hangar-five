// Written by tools/safety-center.mjs. Designed by Jarret A. Orcutt, instructional designer.
import {SOURCES as S,Q as ALL} from './safety-bank.js';
export const EXAM={
 "id": "osha-30-construction",
 "title": "OSHA 30 construction",
 "short": "OSHA 30 construction",
 "intro": "See what you know before your class. This is a practice test made by this site. It does not give you an OSHA card. The card comes from a class with an OSHA-authorized trainer.",
 "pick": 40,
 "minutes": 60,
 "pass": 70,
 "areas": {
  "your-rights": [
   "Introduction to OSHA",
   2
  ],
  "lead-plan": [
   "Managing safety and health: find and fix",
   2
  ],
  "lead-learn": [
   "Managing safety and health: learn from it",
   2
  ],
  "con-falls": [
   "Focus Four: falls",
   3
  ],
  "con-shock": [
   "Focus Four: electrocution",
   3
  ],
  "con-struck": [
   "Focus Four: struck-by",
   3
  ],
  "con-caught": [
   "Focus Four: caught-in or between",
   3
  ],
  "con-gear": [
   "Protective gear",
   2
  ],
  "con-dust": [
   "Health hazards in construction",
   3
  ],
  "whats-in-the-bottle": [
   "Hazard communication",
   2
  ],
  "con-stairs": [
   "Stairways and ladders",
   2
  ],
  "con-scaffold": [
   "Scaffolds",
   1
  ],
  "con-dig": [
   "Excavations",
   1
  ],
  "con-crane": [
   "Cranes and hoists",
   1
  ],
  "con-tools": [
   "Hand and power tools",
   1
  ],
  "con-concrete": [
   "Concrete and masonry",
   1
  ],
  "con-steel": [
   "Steel erection",
   1
  ],
  "con-road": [
   "Vehicles, signs and barricades",
   1
  ],
  "con-fire": [
   "Fire protection",
   1
  ],
  "tight-space": [
   "Confined spaces",
   1
  ],
  "hot-work": [
   "Welding, cutting and brazing",
   1
  ],
  "body-work": [
   "Ergonomics",
   1
  ],
  "forklift": [
   "Forklifts",
   1
  ],
  "move-it": [
   "Materials handling",
   1
  ]
 },
 "about": "The topics follow the OSHA outreach program. This site chose the number of questions, the time and the passing score. Each question names the rule or the guide it comes from."
};
export const Q=ALL.filter(q=>q.a in EXAM.areas),SOURCES=Object.fromEntries(Object.entries(S).filter(([id])=>Q.some(q=>q.src.some(s=>s[0]===id))));
