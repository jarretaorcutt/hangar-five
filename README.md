# Hangar Five

**Designed by Jarret A. Orcutt, instructional designer**

A free 3D training site for aerospace, defense and drone jobs. Students match a class to a job, practice the real tasks, log their hours, and show an employer what they worked on.

**[Open the training](https://jarretaorcutt.github.io/hangar-five)** · [About the project and one-minute video](https://jarretaorcutt.github.io/hangar-five/about.html)

![The front page: a hologram of a twin turboprop that comes apart](docs/hangar.jpg)

## Why I built it

I want my students to have a clear path into aerospace, defense and drone work.

These are hard fields to break into. The ads ask for experience, and it is hard to get experience before you have the job. Most people also can't see how the class they are taking now leads to any of it.

So I built a place to practice.

I teach instructional design, applied AI and AI governance. This project puts all three to work:

- **Instructional design.** Each station starts with a real job task, lets you get it wrong safely, tells you why, and then sends you to do it with real tools.
- **Applied AI.** I set the goals and directed the design. Claude wrote the code.
- **AI governance.** There are no accounts, ads or trackers. Facts have sources and dates. A simulator badge is never called a certificate. No AI grades or answers students, and a person signs off on real skills.

Jarret A. Orcutt, instructional designer

## What is inside

| Station | What students do |
|---|---|
| Career map | Pick a class and see the jobs, local pay, employers and credentials it leads to |
| Drone pilot test | Fly the FAA Part 107 rules in 3D, read new charts and weather reports, take a 60-question practice test |
| Drone workshop | Build a drone in six sessions, bench test it, hover it, then find out why a broken one won't fly |
| Solder and wire lab | Make and inspect solder joints, build a wire harness, find the fault with a meter |
| Quality shop | Read a print, measure a part to a thousandth of an inch, write up a bad part, walk the shop floor |

**The 3D lessons.** Thirty lessons in five bays. In each step the student does the job by hand, sees what happens, and reads why. Every wrong choice has its own reason. Most steps have a second page, a follow-up question and a source.

| Bay | Lessons |
|---|---|
| Drones | Charts and airspace, weather and thin air, rules on a real job, build and bench test, find the fault and fix it, plan a survey and deliver the data |
| Electrical bench | Electricity and the meter, schematics and wire lists, static and clean handling, through-hole soldering, surface mount and rework, wire harness, test and troubleshoot a box |
| Quality | Read the print, geometric tolerances, measure to a thousandth, first article inspection, bad parts and root cause |
| Assembly and structures | Tool control, fasteners and torque, safety wire and cotter pins, drill and rivet, sealant and electrical bonding, carbon fiber layup and repair |
| Aircraft | How it flies, ground handling and safety, weight and balance, hydraulics and landing gear, turbine engine and borescope, corrosion, inspection and the logbook |

There is also:

- **The Work Order.** Build one flight box from the traveler to the sign-off, with a different defect each time.
- **Grounded.** One aircraft with ten hidden faults. Students find each one, prove the cause and return the aircraft to service.
- **The Shift.** 24 short jobs across the five bays, with new numbers each time and a report at the end.
- **Workplace walk-throughs.** An aircraft hangar, an electronics factory and a drone flight line, each with a safety hunt.
- **Shop planner.** Students lay out a repair shop. The page checks exits, aisles, storage and safety gear.
- **Five-minute demo.** One step from each of five lessons, for a first look.
- **Practice exams.** FAA Part 107, the FAA mechanic General subjects, and *Shop ready*. None of them gives a certificate.
- **Review.** Steps a student missed come back after 1, 3, 7 and 21 days with a new question.
- **Employer map.** Employers across the United States with the page where each one lists its jobs.
- **Teacher tools.** A class link, a report for each student, printed lab sheets, and lesson files for a course system.
- **Walkthroughs.** Press "Show me how" at any station and the site runs itself. The home page has a two-minute tour.
- **Passport.** Badges, résumé lines and an hours log. Practice time counts by itself, and students add their hands-on hours.
- **Training record.** One page a student can send to an employer. It says plainly that the student kept it and no one has verified it.
- **Teach page.** Lesson plans, a kit list, safety rules, a six-week class plan and a big-screen quiz.

It works on a phone, with a keyboard, and on computers that can't show 3D.

## Run it

There is nothing to install or build. You need Python 3.

```
python tools/serve.py
```

Then open http://127.0.0.1:8706. The site is plain files, so any web host will also work. The live site runs on GitHub Pages from this branch: a push to `main` publishes it. `404.html` uses the full `/hangar-five/` path.

## Where things are

- **Classes, jobs, pay, employers and credentials** are in `js/data.js`. Each fact group lists its source.
- **Part 107 questions** are in `js/questions.js`. The other two exams are in `exam/`.
- **Employers** are in `js/employers.js`.
- **The 3D lessons** are in `lessons/`. The engine is in `rig/`, the steps of a lesson in `course/play/`, and its deeper pages, follow-up questions and sources in `extra/`. After you change a lesson, run `node tools/lesson.mjs` to rewrite its page.
- **Tests:** `python tools/serve.py`, then `python tests/release.py`, `python tests/front.py`, `python tests/play.py`, `python tests/jobs.py`, `python tests/grounded.py`, `python tests/shift.py`, `python tests/places.py`, `python tests/planner.py` and `python tests/teach.py`. The question banks have `node tests/questions.mjs`, `node tests/banks.mjs` and `node tests/employers.mjs`.
- **The map** shows Northern Nevada. The land is in `js/terrain-data.js`, and the town labels are in `js/pathways.js`.

Pay, job ads and rules were checked December 23, 2026. Check them again before you teach from them.

## Privacy

Progress is saved in the student's own browser. The site sends nothing to a server and loads nothing from other sites. A training record travels inside the link the student chooses to share, so anyone with that link can read it.

## Good to know

This is practice. It does not replace hands-on training, and it is not a license or a certificate. Practice charts show made-up places and must never be used to fly.

Hangar Five is an independent project. It is not connected to or endorsed by the FAA or any employer, school or agency named in it.

## Design a practice activity

To design a practice exercise for a different field, see Jarret’s [guide to building a learning prototype with AI](https://jarretaorcutt.github.io/ai-tutoring/building-with-ai/).

## Put it in your own course system

The whole course comes in [one free file](https://jarretaorcutt.github.io/hangar-five/course-file.html) for Canvas, Moodle, Blackboard, Brightspace and other systems that read Common Cartridge 1.1: 30 lessons, 680 quiz questions with a reason for every wrong choice, 30 lab sheets, 7 practice tests and a teacher guide. `node tools/course.mjs` writes it, and `python tests/course.py` checks it.

## License

Hangar Five is the work of Jarret A. Orcutt. All rights reserved. You may use it, teach with it and print it for your own students, free of charge, with the author's name on it. To publish it, host it, sell it or change it for your own site, you need written permission. The full terms are in [LICENSE](LICENSE).

Cite it like this:

> Orcutt, J. A. (2026). *Hangar Five* [Computer software]. https://jarretaorcutt.github.io/hangar-five/

Fonts, three.js and map data keep their own licenses, listed in [THIRD-PARTY.md](THIRD-PARTY.md).
