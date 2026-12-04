# Stageplot — specification

Status: draft v0.1 (Dec 2026), based on the planning chat "Stageplot software for band gigs".
Items marked **OPEN** need a decision from Shane.

## 1. Goal
Make it quick and free to give a venue a clear stage plot and input list, and avoid the clunky or subscription tools (StagePlotPro, StagePlot Guru, BandHelper, etc.).

The bonus goal is to set up the band's own Soundcraft Ui24R from the same data.

## 2. Users
- **Shane** (drummer, maintainer): creates and edits the plot.
- **Venue sound tech**: only receives the output (a PDF or a share link). They never install anything.

## 3. Features by phase

### Phase 1 — Plot and input list (MVP)
1. Create, open and save a project as a JSON file.
2. A stage canvas (top-down) with:
   - a stage outline and an "AUDIENCE" edge
   - an item palette: drum kit, vocal mic, guitar amp, bass amp, DI box, keyboard, wedge, IEM pack, power drop, laptop/backing-track rig, riser
   - drag, rotate, resize and label each item
   - a person label on each position (e.g. "SCOTT – lead vox")
3. An input list table, edited alongside the canvas:
   - columns: Ch, Name, Source, Mic/DI, Stand, 48V, Notes
   - items that need inputs (e.g. vocal mic) can create linked rows; a row knows which plot item it belongs to
   - reorder and renumber channels
4. **Variants:** a project can hold variants (e.g. *Electric* / *Acoustic*) that swap a subset of items and input rows. Everything else is shared.
5. Export to PDF:
   - page 1: the stage plot
   - page 2: the input list (kept on a separate page, which sound techs prefer)
   - optional page 3: the monitor/aux list
   - band name, contact details and date in the header
6. Works fully offline.

### Phase 2 — Sharing and polish
1. Monitor/aux list: each person's aux number(s), mono or stereo, and IEM or wedge.
2. A read-only share page (a static HTML export, or a hosted link). **OPEN:** decide whether hosting is wanted at all, or if PDF plus HTML export is enough.
3. Templates: start a new project from The Get Go's standard setup.
4. Export the input list as CSV.

### Phase 3 — Soundcraft Ui24R link (bonus)
1. Connect to the mixer on the local network (IP address set in the app).
2. Push the channel names (and colours if supported) from the input list to the desk.
3. Read the current names back and show the differences before writing anything.
4. **To verify first:** can `soundcraft-ui-connection` write channel names (reading is confirmed)? Can a browser connect directly, or does it need a small local helper?

Out of scope for now: the per-musician MIDImix monitor fader boxes. That is a separate project, but it shares the channel map (see §6).

## 4. Data model (draft)

```ts
Project {
  id, name, band, contact, updatedAt
  stage: { widthM, depthM }
  items: PlotItem[]          // shared across variants unless variantOnly is set
  inputs: InputRow[]
  auxes: AuxAssignment[]
  variants: Variant[]        // e.g. electric, acoustic
  activeVariant: string
}
PlotItem   { id, type, label, person?, x, y, rotation, w, h, variantOnly?: string[] }
InputRow   { id, ch, name, source, micOrDi, stand?, phantom: boolean, notes?, itemId?, variantOnly?: string[] }
AuxAssignment { person, aux: number[], mode: "mono" | "stereo", output: "IEM" | "wedge" | "headphone" }
Variant    { id, name }
```

## 5. Non-functional
- Opens and saves locally. No login.
- The PDF must print cleanly in black and white on A4.
- Readable on an iPad at the venue.

## 6. Seed data — The Get Go (Ui24R)

| Ch | Name | Source | Variant |
|---|---|---|---|
| 1 | SCOTT | Lead vocal | both |
| 2 | SIMMO | Vocal | both |
| 3 | HENDO | Vocal | both |
| 4 | GTR CLICK | Click (band) | both |
| 5 | DRUM CLICK | Click (drummer) | both |
| 6 | DRUMS L | Electric kit | electric |
| 7 | DRUMS R | Electric kit | electric |
| 8 | GTR JOSH | Guitar (Hendo) | both |
| 9 | BACKING L | Backing tracks | both |
| 10 | BACKING R | Backing tracks | both |
| 11 | BASS | Bass | both |
| 12 | SHANE | Vocal (drummer) | both |
| 13 | KICK | Acoustic kit | acoustic |
| 14 | SNARE | Acoustic kit | acoustic |
| 15 | OH L | Acoustic kit | acoustic |
| 16 | OH R | Acoustic kit | acoustic |
| 17 | ALI | Lead vocal | both |
| 18 | ROOM L | Crowd mic | both |
| 19 | ROOM R | Crowd mic | both |
| 20 | RTA MIC | Measurement | both |
| LI | LINE IN L/R | Playback | both |
| PL | PLAYER L/R | USB player | both |

Auxes:

| Person | Aux | Mode |
|---|---|---|
| Simmo | 1/2 | stereo |
| Hendo | 3 | mono (L only) |
| Scott | 5 | mono (L only) |
| Shane | 7/8 | stereo |
| Ali | 9/10 | stereo (headphone jack) |

Note: Josh and Hendo are the same person (guitar). The full channel map also exists as `thegetgo-channel-map.yaml` from the monitor-fader work. Treat that file as the source if the two disagree.

## 7. Open questions
1. **Tech stack:** web app/PWA (proposed) or a desktop app?
2. **Sharing:** PDF only, or also a hosted read-only link?
3. **Who plays what:** confirm instruments per person for the plot (e.g. who is on bass).
4. **Item artwork:** simple outline icons drawn in-house (proposed), or an icon set?
5. **Phase 3:** go or no-go once Phases 1–2 are in use.
