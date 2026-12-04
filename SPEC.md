# Stageplot — specification

Status: v0.2 (4 Dec 2026). Based on the planning chat "Stageplot software for band gigs" and the Phase 1 planning thread, where Shane answered the open questions.
Anything still undecided is marked **OPEN**.

## 1. Goal
Make it quick and free to give a venue a clear stage plot, input list and monitor plan, and avoid the clunky or subscription tools (StagePlotPro, StagePlot Guru, BandHelper, etc.).

The same file is also the band's internal record of its rig: what we bring, and how it is cabled when we run our own PA.

## 2. Users
- **Shane** (drummer, maintainer): creates and edits the plot.
- **Venue sound tech**: only receives the output (a PDF, later also a static HTML page). They never install anything.

## 3. Features by phase

### Phase 1 — Plot, input list and monitor plan (MVP)
1. Create, open and save a project as a JSON file (`*.stageplot.json`). Autosave to the browser so a closed tab loses nothing.
2. A stage canvas (top-down SVG) with:
   - a stage outline, a 0.5 m grid and an "AUDIENCE" edge
   - an item palette in four **groups** (see §5)
   - drag, rotate, resize and label each item
   - a person label on each position (e.g. "SCOTT – lead vox")
3. An input list table, edited alongside the canvas:
   - columns: #, Source, Output (for multi-output gear), Mic/DI, 48V, Notes (no stands: they add little)
   - `#` is a running number for this show only. **Our Ui24R channel numbers never appear on venue output** (see §6).
   - one item can own several rows (SPD-SX: Main L/R, DO 1, DO 2; an amp: DI and/or mic)
   - reorder rows; mark a row **monitors only** (printed "IEM only, not to FOH"), e.g. clicks
4. A monitor plan table: per person, output type (IEM / wedge / headphone amp), mono or stereo, and which input rows go in their mix. The venue picks its own aux numbers.
5. **Show options** (replaces the old "variants"): one master rig per project, plus per-show switches. See §4.
6. **Group visibility:** each group can be shown or hidden on screen and in export; Mics is a sub-toggle of Instruments.
   - Venue supplies the sound → usually Instruments only.
   - Own-PA gig → all groups.
7. Export to PDF (A4, prints cleanly in black and white):
   - page 1: the stage plot
   - page 2: the input list (on its own page, which sound techs prefer)
   - page 3: the monitor plan (only when the show's Monitors option is on)
   - header: band name, contact, date and the show's options
8. Works fully offline as an installable PWA; usable on an iPad at the venue.

### Phase 2 — Channel map, sharing and polish
1. Import the channel map YAML (§6) and show an **internal view** with our Ui24R channel numbers.
2. **Mixer tape label** printed from the channel map on the Brother QL-720NW: a PDF strip at true size on 62 mm continuous DK tape. Socket spacing taken from a Ui24R CAD drawing.
3. A read-only static HTML export (no hosting).
4. Templates: start a new project from The Get Go's standard rig.
5. Export the input list as CSV.

### Phase 3 — Soundcraft Ui24R push — PARKED
Shane prefers to set up the Ui24R by hand: simpler and more robust. Don't build unless Shane revives it.
(Notes kept for reference: `soundcraft-ui-connection` can read channel names; writing and browser-direct connection were never verified.)

Out of scope: the per-musician MIDI controller / Pi Zero W monitor fader project. It is separate, but shares the channel map YAML (§6).

## 4. Data model (v2)

One file holds the whole rig. Anything that only appears in some shows carries a `when` condition. The current show's picks decide what is drawn and exported. Hiding never deletes.

```ts
Project {
  schemaVersion: 1
  id, name, band, contact, updatedAt
  stage: { widthM, depthM }
  options: OptionDef[]          // the per-show switches this rig offers
  show: ShowSettings            // what is picked right now
  items: PlotItem[]
  inputs: InputRow[]
  monitors: MonitorMix[]
}

OptionDef   { id, label, kind: "choice" | "toggle", choices?: { id, label }[] }
Condition   { option: string, is: string | boolean }   // all conditions must hold

ShowSettings {
  picks: Record<optionId, string | boolean>
  groups: { instruments, mics, mixer, outputs, connectors: boolean }
  monitors: boolean             // include the monitor plan page
}

PlotItem   { id, type, label, person?, x, y, rotation, w, h, when?: Condition[] }
           // group is derived from type (icon registry); x/y/w/h in metres, rotation in degrees

InputRow   { id, order, itemId?, source, output?, micOrDi, phantom: boolean,
             notes?, monitorsOnly?: boolean, patchName?: string, when?: Condition[] }
           // patchName is the key into the channel map YAML, e.g. "KICK"

MonitorMix { id, person, output: "IEM" | "wedge" | "headphone amp", mode: "mono" | "stereo",
             sources: inputId[], notes?, when?: Condition[] }
```

Rules:
- **No channel numbers in the project.** Rows reference the channel map by `patchName`, so moving an input to another Ui24R channel is a YAML-only change.
- **Positions are shared** across shows. If a show needs an item elsewhere, add a second item with its own `when`.
- A row linked to a hidden item is hidden too.

Get Go options (seed):
| Option | Kind | Values |
|---|---|---|
| Kit | choice | Electric / Acoustic |
| Backline | choice | DI only (default: pedal-board DI) / Amps (optional) |
| Extra drum mics | toggle | 2 toms + hi-hat (big venues) |
| Guest vocal: Ali | toggle | Ali's mic, input row and monitor mix |

## 5. Item groups and icons
All icons are drawn in-house as simple **top-down** outlines: one line weight, no fill, no shading. No mixing of front views, symbols or skeuomorphic art.

| Group | Items |
|---|---|
| Instruments | drum kit, SPD-SX / sample pad, guitar, bass, guitar amp, bass amp, pedal board, keyboard |
| Instruments › Mics | vocal mic, instrument mic, DI box, wireless mic receiver (line-level output) |
| Mixer | mixer (Ui24R), laptop/tablet |
| Outputs | wedge, PA speaker, sub, IEM transmitter, headphone amp |
| Connectors & hardware (internal) | riser, stage box, cable run, converter (power and the rest of this group to be discussed later, **OPEN**) |

## 6. Channel map (Ui24R patch)
- The master patch is `thegetgo-channel-map.yaml`, kept in a shared folder (`Drumming/Get Go Shared/`) and versioned. It is used by Stageplot and the Pi fader project. **OPEN:** Shane to save the file there.
- Channel numbers are band-internal: they match the physical tape on the mixer. Today one fixed list covers both kits, so the tape never changes.
- Possible future patch: repurpose ch 6–7 (electric kit) and ch 20 (RTA) for 2 toms + hi-hat. The RTA mic may not need a dedicated channel: the Ui24R can patch any input to any channel, and the room EQ lives on the master GEQ (save it as a GEQ preset per venue). To verify on the desk.

Current patch (from the planning chat; the YAML wins if they disagree):

| Ch | Name | Source | When |
|---|---|---|---|
| 1 | SCOTT | Lead vocal | always |
| 2 | SIMMO | Vocal (BV) | always |
| 3 | HENDO | Vocal (BV) | always |
| 4 | GTR CLICK | SPD-SX DO 2 | always |
| 5 | DRUM CLICK | SPD-SX DO 1 | always |
| 6 | DRUMS L | Electric kit | Kit = Electric |
| 7 | DRUMS R | Electric kit | Kit = Electric |
| 8 | GTR JOSH | Guitar (Hendo) | always |
| 9 | BACKING L | SPD-SX Main L | always |
| 10 | BACKING R | SPD-SX Main R | always |
| 11 | BASS | Bass (Simmo) | always |
| 12 | SHANE | Vocal (drummer, BV) | always |
| 13 | KICK | Acoustic kit | Kit = Acoustic |
| 14 | SNARE | Acoustic kit | Kit = Acoustic |
| 15 | OH L | Acoustic kit | Kit = Acoustic |
| 16 | OH R | Acoustic kit | Kit = Acoustic |
| 17 | ALI | Lead vocal (guest) | Guest vocal: Ali |
| 18 | ROOM L | Crowd mic | always (internal) |
| 19 | ROOM R | Crowd mic | always (internal) |
| 20 | RTA MIC | Measurement | soundcheck (internal) |
| LI | LINE IN L/R | Playback | internal |
| PL | PLAYER L/R | USB player | internal |

Ui24R auxes (internal; the venue picks its own):

| Person | Aux | Mode |
|---|---|---|
| Simmo | 1/2 | stereo |
| Hendo | 3 | mono (L only) |
| Scott | 5 | mono (L only) |
| Shane | 7/8 | stereo (stereo cable into a headphone amp) |
| Ali | 9/10 | stereo IEM |

## 7. Band
Get Go defaults: Scott and Ali sing on **wireless mics** (the receivers give line level, no 48V); guitar and bass go **DI from pedal boards**, with amps optional; the kick mic needs **48V**. Personal monitoring gear (IEM packs, Shane's headphone amp) is not drawn on the plot; FOH L/R speakers and subs are (Outputs group). Everyone's monitor mix gets the backing tracks (FOH too); only Shane (drum click) and Hendo and Simmo (guitar click) get clicks.

- **The Get Go** (no hyphen) · contact: thegetgo.band24@gmail.com
- Scott Clarke: lead vocals
- Simon Camponella ("Simmo"): bass, backing vocals
- Josh Henderson ("Hendo"): guitar, backing vocals
- Shane Patch: drums (electric or acoustic), backing vocals, SPD-SX (backing tracks and clicks)
- Ali Mileson: guest lead/backing vocals, not a band member

## 8. Non-functional
- Opens and saves locally. No login, no database, no hosting.
- The PDF must print cleanly in black and white on A4.
- Readable and usable on an iPad at the venue. (Safari can't write back to an open file, so on the iPad Save downloads a fresh copy to Files.)

## 9. Open questions
1. **Channel map YAML:** Shane to save `thegetgo-channel-map.yaml` into `Drumming/Get Go Shared/`.
2. **Default stage size** for new projects: assumed 6 m wide × 4 m deep.
3. **Extra drum mic channels:** assumed 2 toms + hi-hat on ch 6–7 and 20 once that patch exists.
