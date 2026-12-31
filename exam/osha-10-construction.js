// Written by tools/safety-center.mjs. Designed by Jarret A. Orcutt, instructional designer.
import {SOURCES as S,Q as ALL} from './safety-bank.js';
export const EXAM={
 "id": "osha-10-construction",
 "title": "OSHA 10 construction",
 "short": "OSHA 10 construction",
 "intro": "See what you know before your class. This is a practice test made by this site. It does not give you an OSHA card. The card comes from a class with an OSHA-authorized trainer.",
 "pick": 20,
 "minutes": 30,
 "pass": 70,
 "areas": {
  "your-rights": [
   "Introduction to OSHA",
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
   2
  ],
  "whats-in-the-bottle": [
   "Hazard communication",
   2
  ]
 },
 "about": "The topics follow the OSHA outreach program. This site chose the number of questions, the time and the passing score. Each question names the rule or the guide it comes from."
};
export const Q=ALL.filter(q=>q.a in EXAM.areas),SOURCES=Object.fromEntries(Object.entries(S).filter(([id])=>Q.some(q=>q.src.some(s=>s[0]===id))));
