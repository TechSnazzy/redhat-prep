# STATUS

## What this is
Local RHCSA/RHCE exam prep app (Vite + React + Tailwind, localStorage persistence, no backend).
App shell, theming (light/dark toggle), and the step-by-step lesson pattern are done and approved.
Now filling in lesson content, one category at a time, sourced from the live official EX200/EX294
objectives pages (see `src/data/rhcsa.js` / `rhce.js` header comments for source URLs).

## How to resume this work
1. Read this file.
2. Check "Next up" below — that's the next category to write.
3. Content pattern to follow: see any completed lesson in `src/data/rhcsa.js` (e.g. `essential-tools-permissions`)
   for the exact shape (explanation, commandReference, simDrill, labTask, quiz).
4. After finishing a category's lessons, flip it from a stub (`lessons: []`) to populated in
   `src/data/rhcsa.js` or `rhce.js`, update the checklist below, and move to the next category.
5. Run `npm run build` after each category to confirm no syntax errors.

## RHCSA track (src/data/rhcsa.js) — target RHEL 10, source: EX200 official objectives
- [x] Essential Tools — 1 example lesson (permissions) — DONE (scaffold)
- [x] Users & Groups — 1 example lesson (local accounts) — DONE (scaffold)
- [x] Local Storage — 1 example lesson (LVM) — DONE (scaffold)
- [x] Manage Software (dnf/rpm/flatpak) — DONE
- [x] Create Simple Shell Scripts — DONE
- [x] Operate Running Systems (boot targets, processes, tuned, journald) — DONE (this lesson doesn't
      cover "start/stop/check network services" or "securely transfer files between systems" —
      those 2 sub-objectives are thin; note for a later content pass, not blocking)
- [x] Create and Configure File Systems (VFAT/ext4/XFS, NFS, autofs) — DONE
- [x] Deploy, Configure & Maintain (at/cron/systemd timers, service boot config, chronyd, grub2) — DONE
- [x] Manage Basic Networking (nmcli IPv4/IPv6, hostnamectl, firewalld) — DONE
- [x] Manage Security (SELinux modes/contexts/booleans/ports, key-based SSH) — DONE

**RHCSA TRACK CONTENT COMPLETE** — all 10 categories have a populated lesson, all verified with
`npm run build`.

Decision (2026-08-05): 1 lesson per category, covering the category's sub-objectives broadly within
that single lesson (explanation/cheat sheet/quiz touch all the sub-skills, not just one). Chosen over
splitting into multiple lessons per category to keep total generation scope manageable. Don't
re-litigate — this was an explicit choice, not a shortcut.

## RHCE track (src/data/rhce.js) — Ansible, source: EX294 official objectives
- [x] Ansible Core Components & Setup — DONE
- [x] Inventories & Configuration — DONE
- [x] Playbooks, Variables & Facts — DONE
- [x] Templates & Content Management — DONE
- [x] Roles & Collections — DONE
- [x] Automating Linux Administration Tasks — DONE
- [x] Ansible Vault & Security — DONE

**RHCE TRACK CONTENT COMPLETE** — all 7 categories have a populated lesson, all verified with
`npm run build`. Also fixed a real bug found while writing RHCE content: multi-line YAML/config
snippets in commandReference weren't rendering line breaks (CommandReference.jsx had
`whitespace-nowrap`) — changed to `whitespace-pre-line` and confirmed visually in-browser.

**BOTH TRACKS' CURRICULUM CONTENT ARE NOW COMPLETE.** 17 lessons total (10 RHCSA + 7 RHCE), each
with explanation/cheat sheet/sim drill/lab task/quiz, all sourced from the official EX200/EX294
objectives pages fetched 2026-08-05.

## Next up
Nothing required — content pass is done. Possible future work (not started, not requested yet):
- Expand categories currently covering only 1 sub-objective into their full breadth (see the
  "Decision" note below — this was an explicit scope choice, revisit only if Sean asks).
- Operate Running Systems (RHCSA) is thin on "network services start/stop" and "secure file
  transfer" sub-objectives specifically (see earlier note in this file, now folded into the
  git history / this line since the category is done).
- Confirm the exact RHCE target product version (rhelVersion field in rhce.js currently says
  "confirm current pin against docs.redhat.com" — flagged as unverified, not blocking).

## Decisions already made (don't re-litigate)
- No em dashes... actually em dashes ARE used in this app's copy, that's fine here (different project
  than TechSnazzy/blog — this file's convention doesn't apply cross-project).
- Visual design: light/dark toggle, colorful/playful (violet-fuchsia gradient accents), big rounded
  buttons, step-by-step lesson flow (not one long scrolling page). Approved by Sean — don't revert.
- Terminal drill component intentionally stays dark/monospace in both themes (it's simulating a real
  terminal) while everything else around it is light/colorful.
- Each lesson = explanation, command reference, sim terminal drill (regex-matched), real VM lab task
  (regex-matched paste verification), quiz (MCQ auto-graded + short-answer self-graded).
