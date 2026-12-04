// Side panel: edit the selected item, or (with nothing selected) the stage
// size and adding new items. Text and number edits use begin/preview/end, so
// typing a label is one undo step, not one per keystroke.

import { useState } from 'react';
import { addItem, deleteItem, moveItem, normaliseRotation, resizeItem, setStageSize, updateItem } from '../model/edit';
import { newId } from '../model/project';
import type { ItemType, Project } from '../model/types';
import { ITEM_TYPES } from '../icons/registry';

interface Props {
  project: Project;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  commit: (update: (p: Project) => Project) => void;
  begin: () => void;
  preview: (update: (p: Project) => Project) => void;
  end: () => void;
}

export function ItemPanel({ project, selectedId, onSelect, commit, begin, preview, end }: Props) {
  const item = project.items.find((i) => i.id === selectedId);
  const [newType, setNewType] = useState<ItemType>('vocal-mic');

  // Props for an input edited as one undo step.
  const editing = { onFocus: begin, onBlur: end };

  if (!item) {
    const { widthM, depthM } = project.stage;
    return (
      <aside className="panel">
        <h2>Stage</h2>
        <div className="row">
          <label>
            Width (m)
            <input type="number" min={1} step={0.5} value={widthM} {...editing}
              onChange={(e) => preview((p) => setStageSize(p, Number(e.target.value), depthM))} />
          </label>
          <label>
            Depth (m)
            <input type="number" min={1} step={0.5} value={depthM} {...editing}
              onChange={(e) => preview((p) => setStageSize(p, widthM, Number(e.target.value)))} />
          </label>
        </div>

        <h2>Add an item</h2>
        <div className="row">
          <select value={newType} onChange={(e) => setNewType(e.target.value as ItemType)}>
            {Object.entries(ITEM_TYPES).map(([type, info]) => (
              <option key={type} value={type}>
                {info.name}
              </option>
            ))}
          </select>
          <button
            onClick={() => {
              const id = newId(newType);
              commit((p) => addItem(p, newType, id).project);
              onSelect(id);
            }}
          >
            Add
          </button>
        </div>
        <p className="hint">Tap an item to edit it. Drag to move, use the round handle to rotate and the square one to resize.</p>
      </aside>
    );
  }

  const linkedRows = project.inputs.filter((r) => r.itemId === item.id);
  const when = item.when?.map((c) => {
    const opt = project.options.find((o) => o.id === c.option);
    const value = typeof c.is === 'boolean' ? (c.is ? 'on' : 'off') : (opt?.choices?.find((ch) => ch.id === c.is)?.label ?? c.is);
    return `${opt?.label ?? c.option}: ${value}`;
  });

  return (
    <aside className="panel">
      <h2>{ITEM_TYPES[item.type].name}</h2>
      <label>
        Label
        <input value={item.label} {...editing} onChange={(e) => preview((p) => updateItem(p, item.id, { label: e.target.value }))} />
      </label>
      <label>
        Person
        <input
          value={item.person ?? ''}
          placeholder="e.g. SCOTT – lead vox"
          {...editing}
          onChange={(e) => preview((p) => updateItem(p, item.id, { person: e.target.value || undefined }))}
        />
      </label>
      <div className="row">
        <label>
          X (m)
          <input type="number" step={0.05} value={round(item.x)} {...editing}
            onChange={(e) => preview((p) => moveItem(p, item.id, Number(e.target.value), item.y))} />
        </label>
        <label>
          Y (m)
          <input type="number" step={0.05} value={round(item.y)} {...editing}
            onChange={(e) => preview((p) => moveItem(p, item.id, item.x, Number(e.target.value)))} />
        </label>
      </div>
      <div className="row">
        <label>
          Width (m)
          <input type="number" step={0.05} min={0.1} value={round(item.w)} {...editing}
            onChange={(e) => preview((p) => resizeItem(p, item.id, Number(e.target.value), item.h))} />
        </label>
        <label>
          Depth (m)
          <input type="number" step={0.05} min={0.1} value={round(item.h)} {...editing}
            onChange={(e) => preview((p) => resizeItem(p, item.id, item.w, Number(e.target.value)))} />
        </label>
        <label>
          Rotation (°)
          <input type="number" step={15} value={item.rotation} {...editing}
            onChange={(e) => preview((p) => updateItem(p, item.id, { rotation: normaliseRotation(Number(e.target.value)) }))} />
        </label>
      </div>

      <p className="hint">
        {when?.length ? `Only when ${when.join(' and ')}.` : 'In every show.'}{' '}
        {linkedRows.length ? `Feeds ${linkedRows.length} input row${linkedRows.length > 1 ? 's' : ''}.` : ''}
      </p>

      <div className="row">
        <button onClick={() => onSelect(null)}>Done</button>
        <button
          className="danger"
          onClick={() => {
            commit((p) => deleteItem(p, item.id));
            onSelect(null);
          }}
        >
          Delete{linkedRows.length ? ` (and ${linkedRows.length} input row${linkedRows.length > 1 ? 's' : ''})` : ''}
        </button>
      </div>
    </aside>
  );
}

function round(v: number): number {
  return Math.round(v * 100) / 100;
}
