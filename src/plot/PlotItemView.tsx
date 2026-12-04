// One item on the stage. Until the outline icons land (milestone 3) an item is
// drawn as its footprint rectangle. The label and person stay upright below it
// whatever the rotation, so they are always readable.

import type { PlotItem } from '../model/types';
import { halfExtentY } from './geometry';

const HANDLE = 0.09; // handle size in metres
const ROTATE_OFFSET = 0.25; // how far the rotate handle sits above the item

interface Props {
  item: PlotItem;
  selected: boolean;
  onBodyDown: (e: React.PointerEvent) => void;
  onRotateDown: (e: React.PointerEvent) => void;
  onResizeDown: (e: React.PointerEvent) => void;
}

export function PlotItemView({ item, selected, onBodyDown, onRotateDown, onResizeDown }: Props) {
  const { x, y, w, h, rotation } = item;
  const labelY = y + halfExtentY(item) + 0.15;

  return (
    <g className={selected ? 'item selected' : 'item'}>
      <g transform={`translate(${x} ${y}) rotate(${rotation})`}>
        <rect className="item-body" x={-w / 2} y={-h / 2} width={w} height={h} onPointerDown={onBodyDown} />
        {/* Small tick on the item's "front" edge, so rotation is visible. */}
        <line className="item-front" x1={-w / 4} y1={h / 2} x2={w / 4} y2={h / 2} />
        {selected && (
          <>
            <rect className="selection" x={-w / 2 - 0.04} y={-h / 2 - 0.04} width={w + 0.08} height={h + 0.08} />
            <line className="handle-stem" x1={0} y1={-h / 2 - 0.04} x2={0} y2={-h / 2 - ROTATE_OFFSET} />
            <circle className="handle" cx={0} cy={-h / 2 - ROTATE_OFFSET} r={HANDLE / 1.6} onPointerDown={onRotateDown} />
            <rect
              className="handle"
              x={w / 2 + 0.04 - HANDLE / 2}
              y={h / 2 + 0.04 - HANDLE / 2}
              width={HANDLE}
              height={HANDLE}
              onPointerDown={onResizeDown}
            />
          </>
        )}
      </g>
      <text className="item-label" x={x} y={labelY} textAnchor="middle" onPointerDown={onBodyDown}>
        {item.label}
      </text>
      {item.person && (
        <text className="item-person" x={x} y={labelY + 0.14} textAnchor="middle" onPointerDown={onBodyDown}>
          {item.person}
        </text>
      )}
    </g>
  );
}
