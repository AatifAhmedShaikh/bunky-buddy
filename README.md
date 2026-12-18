# BUNKMATE — Attendance Tracker

**Live demo:** https://bunky-buddy.lovable.app/

College attendance, without the mental maths before every 9am lecture.

Add your subjects, mark yourself present or bunked, and BUNKMATE tells you the only two things that actually matter:

- how many more classes you can skip and still stay above your target (75% by default), and
- if you're already below it, how many classes in a row you need to attend to climb back.

## Screenshots

### Your attendance
Today's classes up front, with one-tap present / missed / cancelled marking.
It also calls out unmarked classes so nothing silently slips.

<img src="docs/screenshots/your-attendance.jpg" width="320" alt="Your attendance">

### Scan your timetable
No typing your whole timetable in by hand — scan a document and OCR reads it,
then fills in your classes automatically. Adding by hand is still there if you prefer.

<img src="docs/screenshots/scan-timetable.jpg" width="320" alt="Scan a document to add classes">

### Plan a skip
Pick a range — tomorrow, rest of the week, next 7 days — and see exactly what bunking does to each subject.
Here, skipping all 5 classes keeps everything above the line.

<img src="docs/screenshots/plan-a-skip.jpg" width="320" alt="Plan a skip">

### Class schedule
Your day laid out with rooms and timings, each class labelled Can Skip before you even get out of bed.

<img src="docs/screenshots/class-schedule.jpg" width="320" alt="Class schedule">

### Attendance history
Every change logged with a timestamp, so you can see exactly when a count moved.

<img src="docs/screenshots/attendance-history.jpg" width="320" alt="Attendance history">

### Settings
Daily reminder, semester end date for skip projections, haptics, and your batch —
plus the overall attended / missed / percentage summary.

<img src="docs/screenshots/settings.jpg" width="320" alt="Settings">

## What it does

- Scan your timetable with OCR and get your classes filled in automatically, or add them by hand
- Subject-wise attendance with attended/total, target %, and a safe / on-the-edge / danger status
- Safe-bunk calculation per subject, plus a "what if I skip N more?" slider
- Recovery math when you drop below target
- Weekly timetable per subject, with a Today view for marking classes quickly
- Present / Bunked / Cancelled marking (cancelled classes don't count against you)
- History log with undo, in case you tap the wrong button half asleep
- Search and sort by most-at-risk, so the subject that's about to kill you is always on top
- Everything stored in local storage — no account, no sign-up, works offline once loaded
- Export/import a JSON backup when you switch phones or start a new semester

## Running it locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Stack

React + TypeScript + Vite + Tailwind CSS. No backend — your data never leaves your browser.

Built by Aatif Ahmed Shaikh, mostly because I kept miscalculating my own bunks.
