// Written by tools/safety-center.mjs. Designed by Jarret A. Orcutt, instructional designer.
import {SOURCES as S,Q as ALL} from './safety-bank.js';
export const EXAM={
 "id": "osha-10-general-industry",
 "title": "OSHA 10 general industry",
 "short": "OSHA 10 general industry",
 "intro": "See what you know before your class. This is a practice test made by this site. It does not give you an OSHA card. The card comes from a class with an OSHA-authorized trainer.",
 "pick": 20,
 "minutes": 30,
 "pass": 70,
 "areas": {
  "your-rights": [
   "Introduction to OSHA",
   4
  ],
  "ladders-and-roofs": [
   "Walking and working surfaces, and falls",
   4
  ],
  "get-out": [
   "Exits, emergency plans and fire",
   3
  ],
  "live-parts": [
   "Electrical",
   3
  ],
  "suit-up": [
   "Protective gear",
   3
  ],
  "whats-in-the-bottle": [
   "Hazard communication",
   3
  ]
 },
 "about": "The topics follow the OSHA outreach program. This site chose the number of questions, the time and the passing score. Each question names the rule or the guide it comes from."
};
export const Q=ALL.filter(q=>q.a in EXAM.areas),SOURCES=Object.fromEntries(Object.entries(S).filter(([id])=>Q.some(q=>q.src.some(s=>s[0]===id))));
