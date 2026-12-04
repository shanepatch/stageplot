// Per item type: which group it belongs to, its palette name and its default
// footprint in metres. The outline icons themselves arrive in milestone 3.

import type { GroupId, ItemType } from '../model/types';

export interface ItemTypeInfo {
  name: string;
  group: GroupId;
  w: number;
  h: number;
}

export const ITEM_TYPES: Record<ItemType, ItemTypeInfo> = {
  'drum-kit': { name: 'Drum kit', group: 'instruments', w: 1.6, h: 1.4 },
  'sample-pad': { name: 'Sample pad (SPD-SX)', group: 'instruments', w: 0.4, h: 0.3 },
  guitar: { name: 'Guitar', group: 'instruments', w: 0.4, h: 1.0 },
  bass: { name: 'Bass', group: 'instruments', w: 0.4, h: 1.2 },
  'guitar-amp': { name: 'Guitar amp', group: 'instruments', w: 0.7, h: 0.3 },
  'bass-amp': { name: 'Bass amp', group: 'instruments', w: 0.6, h: 0.5 },
  'pedal-board': { name: 'Pedal board', group: 'instruments', w: 0.7, h: 0.35 },
  keyboard: { name: 'Keyboard', group: 'instruments', w: 1.3, h: 0.4 },

  'vocal-mic': { name: 'Vocal mic', group: 'mics', w: 0.3, h: 0.3 },
  'instrument-mic': { name: 'Instrument mic', group: 'mics', w: 0.25, h: 0.25 },
  'di-box': { name: 'DI box', group: 'mics', w: 0.2, h: 0.15 },
  // Line-level output, so its input row says so.
  'wireless-receiver': { name: 'Wireless mic receiver', group: 'mics', w: 0.45, h: 0.25 },

  mixer: { name: 'Mixer (Ui24R)', group: 'mixer', w: 0.6, h: 0.4 },
  laptop: { name: 'Laptop / tablet', group: 'mixer', w: 0.35, h: 0.25 },

  wedge: { name: 'Wedge', group: 'outputs', w: 0.6, h: 0.45 },
  'pa-speaker': { name: 'PA speaker', group: 'outputs', w: 0.5, h: 0.45 },
  sub: { name: 'Sub', group: 'outputs', w: 0.6, h: 0.7 },
  'iem-transmitter': { name: 'IEM transmitter', group: 'outputs', w: 0.25, h: 0.2 },
  'headphone-amp': { name: 'Headphone amp', group: 'outputs', w: 0.15, h: 0.1 },

  riser: { name: 'Riser', group: 'connectors', w: 2.4, h: 2.0 },
  'stage-box': { name: 'Stage box', group: 'connectors', w: 0.4, h: 0.3 },
  'cable-run': { name: 'Cable run', group: 'connectors', w: 1.0, h: 0.05 },
  converter: { name: 'Converter', group: 'connectors', w: 0.15, h: 0.1 },
  'power-drop': { name: 'Power drop', group: 'connectors', w: 0.2, h: 0.2 },
};

export function groupOf(type: ItemType): GroupId {
  return ITEM_TYPES[type].group;
}

export function isItemType(value: unknown): value is ItemType {
  return typeof value === 'string' && value in ITEM_TYPES;
}
