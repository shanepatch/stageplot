// Grouped item palette. Tap an item to drop it in the middle of the stage.
// (addItem switches a hidden group back on, so the new item doesn't vanish.)

import { ITEM_TYPES } from '../icons/registry';
import { IconPreview } from '../icons/shapes';
import { groupShown } from '../model/resolve';
import type { GroupId, ItemType, ShowSettings } from '../model/types';

const GROUPS: { id: GroupId; label: string }[] = [
  { id: 'instruments', label: 'Instruments' },
  { id: 'mics', label: 'Mics' },
  { id: 'mixer', label: 'Mixer' },
  { id: 'outputs', label: 'Outputs' },
  { id: 'connectors', label: 'Connectors & hardware' },
];

interface Props {
  show: ShowSettings;
  onAdd: (type: ItemType) => void;
}

export function Palette({ show, onAdd }: Props) {
  const types = Object.entries(ITEM_TYPES) as [ItemType, (typeof ITEM_TYPES)[ItemType]][];
  return (
    <div className="palette">
      {GROUPS.map((g) => (
        <section key={g.id}>
          <h3>
            {g.label}
            {!groupShown(g.id, show) && <span className="hidden-note"> · hidden in this show</span>}
          </h3>
          <div className="palette-grid">
            {types
              .filter(([, info]) => info.group === g.id)
              .map(([type, info]) => (
                <button key={type} onClick={() => onAdd(type)} title={`Add ${info.name}`}>
                  <IconPreview type={type} w={info.w} h={info.h} />
                  {info.name}
                </button>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
