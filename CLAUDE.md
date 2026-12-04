# Stageplot — project guide for Claude Code

## What this is
A small, free tool for one band (The Get Go) to make a **stage plot, input list and monitor plan** and hand them to venue sound techs. It also records the band's own rig for gigs where we bring our own PA.

- Not a commercial product. No accounts, payments or multi-tenant features.
- Built and maintained by one person (Shane), so keep it simple. Pick the boring option and use few dependencies.
- Reference product for the UX: **Load-In** (goforshow.io). Take ideas from it, but don't copy its code or assets.

See `SPEC.md` for the features, the data model and the build phases.

## Working rules
- **Build in the phase order in SPEC.md.** Phase 3 (pushing to the Ui24R) is parked: don't build it unless Shane revives it.
- **Plan before coding** anything that touches more than a couple of files. Propose a structure and wait for a go-ahead.
- **Keep the data model the single source of truth.** The stage plot, input list, monitor plan and PDF export all read from the same project file. Never keep a second copy of channel data.
- **No Ui24R channel numbers in project files or on venue output.** Input rows point at the shared channel map YAML by `patchName`.
- **Store projects as plain JSON files** (`*.stageplot.json`) the user can save, copy and version. No database.
- **It should work offline.** Gigs happen in pubs with bad reception.
- Write small, readable modules. Add a short comment where intent isn't obvious. No clever abstractions.
- When something in SPEC.md is marked **OPEN**, ask instead of guessing.

## Tech stack (confirmed Dec 2026)
- TypeScript, React and Vite, as a static web app installable as a PWA (`vite-plugin-pwa`)
- The stage canvas as plain SVG with pointer events (no canvas library)
- PDF export in the browser: jsPDF + svg2pdf.js (the canvas SVG goes in as vectors)
- Tests: Vitest
- Phase 2 only: `yaml` for the channel map import

## Layout
- `src/model/`: types, project create/validate, `resolve.ts` (show options → what is visible). Only this folder knows the file format.
- `src/io/`: open/save files, browser autosave
- `src/plot/`, `src/icons/`, `src/inputs/`, `src/options/`, `src/export/`: UI and export
- `templates/`: starting rigs (The Get Go)
- The channel map lives outside this repo, in `Drumming/Get Go Shared/thegetgo-channel-map.yaml`, shared with the Pi fader project.

## Domain notes
- A **stage plot** is a top-down drawing of the stage: musicians, instruments, mics, DIs, FOH speakers and subs, with the audience edge marked. Personal IEM gear is not drawn.
- An **input list** is a numbered table: source, mic/DI, phantom power, notes (no stands). Sound techs read this first. The number is a running number for that show, not our mixer channel.
- A **monitor plan** says who hears what: per person, IEM/wedge/headphone amp, mono/stereo, and the sources in their mix. When the venue runs sound, they mix our IEMs, so clicks are inputs marked "IEM only, not to FOH".
- **Show options** replace variants: Kit (Electric kit L/R, or Acoustic: kick, snare, OH L, OH R), Backline (DI only by default / Amps), Extra drum mics, Guest vocal: Ali.
- Icons are all drawn top-down, one line weight, no fill. Groups: Instruments (incl. amps; Mics sub-toggle), Mixer, Outputs, Connectors & hardware (riser, stage boxes, cables).

## Commands
- `npm install`: install dependencies
- `npm run dev`: start the dev server
- `npm run build`: type-check and build to `dist/`
- `npm test`: run the Vitest suite once
- `npm run lint`: type-check only (`tsc --noEmit`)
