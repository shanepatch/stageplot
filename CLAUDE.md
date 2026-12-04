# Stageplot — project guide for Claude Code

## What this is
A small, free tool for one band (The Get Go) to make a **stage plot plus input list** and hand it to venue sound techs. Later it may also push channel names to the band's **Soundcraft Ui24R** mixer.

- Not a commercial product. No accounts, payments or multi-tenant features.
- Built and maintained by one person (Shane), so keep it simple. Pick the boring option and use few dependencies.
- Reference product for the UX: **Load-In** (goforshow.io). Take ideas from it, but don't copy its code or assets.

See `SPEC.md` for the features, the data model and the build phases.

## Working rules
- **Build in the phase order in SPEC.md.** Don't start Phase 3 (mixer integration) until Phases 1–2 are done and Shane says to.
- **Plan before coding** anything that touches more than a couple of files. Propose a structure and wait for a go-ahead.
- **Keep the data model the single source of truth.** The stage plot, input list, PDF export and (later) the mixer push all read from the same project file. Never keep a second copy of channel data.
- **Store projects as plain JSON files** the user can save, copy and version. No database.
- **It should work offline.** Gigs happen in pubs with bad reception.
- Write small, readable modules. Add a short comment where intent isn't obvious. No clever abstractions.
- When something in SPEC.md is marked **OPEN**, ask instead of guessing.

## Tech stack
**OPEN — confirm with Shane before scaffolding.** Proposed default:
- TypeScript, React and Vite, running as a static web app (can be installed as a PWA)
- The stage canvas as SVG (crisp PDF export, simple hit-testing)
- PDF export done in the browser
- Mixer link (Phase 3 only): `soundcraft-ui-connection` (MIT, TypeScript)

The alternative is a desktop wrapper in the same style as Shane's SHOLEX app. Only consider it if a browser can't reach the mixer.

## Domain notes
- A **stage plot** is a top-down drawing of the stage: musicians, instruments, mics, DIs, wedges/IEMs and power drops, with the audience edge marked.
- An **input list** is a numbered table: channel, source, mic/DI, stand, phantom power, notes. Sound techs read this first.
- **Two drum setups** share one project:
  - **Electric:** kit stereo L/R on channels 6–7
  - **Acoustic:** 4 mics on 13–16 (kick, snare, OH L, OH R)

  One project needs to handle both. See "Variants" in SPEC.md.
- Monitor (aux) assignments are part of the plot too: who gets which aux, and whether it's mono or stereo.

## Commands
(Fill in once the project is scaffolded: dev, build, test, lint.)
