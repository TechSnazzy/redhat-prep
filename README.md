# RHCSA / RHCE Exam Prep

A self-contained, local-first study app for the Red Hat RHCSA (EX200) and RHCE (EX294) certification exams. It presents a progressive curriculum, both tracks broken into categories and lessons, each lesson following the same loop: explanation, cheat sheet, a simulated terminal drill, a real hands-on lab task for your own VM, and a quick quiz. Categories unlock in order, and the RHCE track unlocks only after RHCSA is complete.

## Why this exists

I built this for myself while studying for the RHCSA and RHCE certifications, as a way to turn the official exam objectives into something more interactive than reading through documentation. It was intended purely for my own personal study, not as a polished product for others. That said, if you stumble across it and want to give it a try yourself, you're welcome to. Just know it comes with no guarantees: the content was researched and written in good faith, but it has not been reviewed by a certified instructor, and it may contain mistakes, gaps, or outdated details. Treat it as a study aid, not an authoritative source, and always cross-check against the official Red Hat documentation before relying on anything here for the real exam.

## Status

Curriculum content is complete: all 10 RHCSA categories and all 7 RHCE categories have a lesson, sourced from the official Red Hat exam objectives pages (linked at the bottom of each lesson). See `STATUS.md` for the detailed build log and any open notes.

## Running it locally

```bash
npm install
npm run dev
```

Then open the printed local URL (usually `http://localhost:5173`) in your browser.

## Tech

Vite, React 19, and Tailwind CSS. No backend and no database. Progress is saved to your browser's `localStorage`, so it's private to whichever browser and device you use it in. A Backup/Restore feature on the dashboard lets you export your progress to a JSON file and restore it later, useful before clearing browser data or reinstalling a browser.

## Deploying to GitHub Pages

Since this is a static app with no server, GitHub Pages works fine for hosting it. A couple of things to set up first:

1. Add a `base` path to `vite.config.js` matching your repo name, for example:
   ```js
   export default defineConfig({
     base: '/redhat-prep/',
     plugins: [react(), tailwindcss()],
   })
   ```
   (Skip this step if you're publishing to a custom domain or a `username.github.io` root repo instead of a project repo.)
2. Build the production bundle: `npm run build`. This outputs static files to `dist/`.
3. Publish the `dist/` folder to GitHub Pages, either by pushing it to a `gh-pages` branch (a tool like `gh-pages` npm package automates this) or by setting up a GitHub Actions workflow that runs the build and deploys automatically on push.

Because it's a purely static site with no backend, no accounts, and no way for one visitor's data to reach another visitor, there's no meaningful security or privacy risk in publishing it publicly. Each visitor's progress lives only in their own browser.

## Content accuracy

Lesson content is sourced from Red Hat's official public exam objectives pages, linked at the bottom of every lesson, and reflects a good faith research pass rather than a certified instructor's review. Treat any command or detail that seems off as worth double checking against `man` pages or docs.redhat.com before relying on it for the actual exam.

## Adding or editing content

Curriculum content lives in `src/data/rhcsa.js` and `src/data/rhce.js` as plain JavaScript objects, structured as tracks, then categories, then lessons. Adding a new lesson or category is a matter of editing those files in the existing shape, not changing app logic.
