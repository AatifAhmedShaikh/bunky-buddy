# BUNKMATE — Attendance Tracker

**Live demo:** https://bunky-buddy.lovable.app/

College attendance, without the mental maths before every 9am lecture.

Add your subjects, mark yourself present or bunked, and BUNKMATE tells you the only two things that actually matter:

- how many more classes you can skip and still stay above your target (75% by default), and
- if you're already below it, how many classes in a row you need to attend to climb back.

## What it does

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
