// The project file format. Only src/model/ should depend on these details.
// See SPEC.md §4 for the reasoning behind each field.

export const SCHEMA_VERSION = 1;

export type GroupId = 'instruments' | 'mics' | 'mixer' | 'outputs' | 'connectors';

export type ItemType =
  // Instruments
  | 'drum-kit'
  | 'sample-pad'
  | 'guitar'
  | 'bass'
  | 'guitar-amp'
  | 'bass-amp'
  | 'pedal-board'
  | 'keyboard'
  // Instruments › Mics
  | 'vocal-mic'
  | 'instrument-mic'
  | 'di-box'
  | 'wireless-receiver'
  // Mixer
  | 'mixer'
  | 'laptop'
  // Outputs
  | 'wedge'
  | 'pa-speaker'
  | 'sub'
  | 'iem-transmitter'
  | 'headphone-amp'
  // Connectors & hardware (internal)
  | 'riser'
  | 'stage-box'
  | 'cable-run'
  | 'converter'
  | 'power-drop';

/** A per-show switch, e.g. Kit (choice) or Guest vocal: Ali (toggle). */
export interface OptionDef {
  id: string;
  label: string;
  kind: 'choice' | 'toggle';
  /** Only for kind "choice". The first choice is the default. */
  choices?: { id: string; label: string }[];
}

/** Holds when the show's pick for `option` equals `is`. */
export interface Condition {
  option: string;
  is: string | boolean;
}

export type Picks = Record<string, string | boolean>;

export interface ShowSettings {
  picks: Picks;
  groups: Record<GroupId, boolean>;
  /** Include the monitor plan (page 3 of the PDF). */
  monitors: boolean;
}

/**
 * Something on the stage. Coordinates are in metres, measured from the
 * back-left corner of the stage as seen from the audience (x to the right,
 * y towards the audience). x/y is the item's centre. Rotation is degrees clockwise.
 */
export interface PlotItem {
  id: string;
  type: ItemType;
  label: string;
  person?: string;
  x: number;
  y: number;
  rotation: number;
  w: number;
  h: number;
  /** All conditions must hold for the item to be in this show. */
  when?: Condition[];
}

/** One line of the input list. No mixer channel numbers here, see patchName. */
export interface InputRow {
  id: string;
  /** Sort key; the running number on the venue list comes from this order. */
  order: number;
  itemId?: string;
  source: string;
  /** Which output of multi-output gear, e.g. "DO 1" or "Main L". */
  output?: string;
  micOrDi: string;
  phantom: boolean;
  notes?: string;
  /** Printed as "IEM only, not to FOH" (e.g. clicks). */
  monitorsOnly?: boolean;
  /** Key into the shared channel map YAML, e.g. "KICK". */
  patchName?: string;
  when?: Condition[];
}

export interface MonitorMix {
  id: string;
  person: string;
  output: 'IEM' | 'wedge' | 'headphone amp';
  mode: 'mono' | 'stereo';
  /** InputRow ids that go into this person's mix. */
  sources: string[];
  notes?: string;
  when?: Condition[];
}

export interface Project {
  schemaVersion: number;
  id: string;
  name: string;
  band: string;
  contact: string;
  /** ISO 8601 timestamp. */
  updatedAt: string;
  stage: { widthM: number; depthM: number };
  options: OptionDef[];
  show: ShowSettings;
  items: PlotItem[];
  inputs: InputRow[];
  monitors: MonitorMix[];
}
