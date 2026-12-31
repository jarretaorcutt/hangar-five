// Written by tools/safety-center.mjs. Designed by Jarret A. Orcutt, instructional designer.
import {SOURCES as S,Q as ALL} from './safety-bank.js';
export const EXAM={
 "id": "osha-30-general-industry",
 "title": "OSHA 30 general industry",
 "short": "OSHA 30 general industry",
 "intro": "See what you know before your class. This is a practice test made by this site. It does not give you an OSHA card. The card comes from a class with an OSHA-authorized trainer.",
 "pick": 40,
 "minutes": 60,
 "pass": 70,
 "areas": {
  "your-rights": [
   "Introduction to OSHA",
   3
  ],
  "lead-plan": [
   "Managing safety and health: find and fix",
   3
  ],
  "lead-learn": [
   "Managing safety and health: learn from it",
   3
  ],
  "ladders-and-roofs": [
   "Walking and working surfaces, and falls",
   3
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
  "move-it": [
   "Materials handling",
   3
  ],
  "whats-in-the-bottle": [
   "Hazard communication",
   3
  ],
  "hazmat": [
   "Hazardous materials",
   2
  ],
  "lockout": [
   "Lockout and tagout",
   2
  ],
  "guards": [
   "Machine guarding",
   2
  ],
  "forklift": [
   "Forklifts",
   2
  ],
  "air-and-noise": [
   "Industrial hygiene",
   1
  ],
  "blood": [
   "Bloodborne pathogens",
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
  ]
 },
 "about": "The topics follow the OSHA outreach program. This site chose the number of questions, the time and the passing score. Each question names the rule or the guide it comes from."
};
export const Q=ALL.filter(q=>q.a in EXAM.areas),SOURCES=Object.fromEntries(Object.entries(S).filter(([id])=>Q.some(q=>q.src.some(s=>s[0]===id))));
