// The top-down stage: outline, 0.5 m grid, audience edge and the items.
// Drawn in metres (the SVG viewBox is in metres), so the same SVG can later go
// into the PDF as vectors.
//
// Gestures: drag an item to move it, drag the round handle to rotate (snaps to
// 15°, hold Shift for free), drag the square handle to resize.

import { useRef } from 'react';
import { GRID_M, moveItem, resizeItem, rotateItem } from '../model/edit';
import type { PlotItem, Project } from '../model/types';
import { angleTo, toLocal } from './geometry';
import { PlotItemView } from './PlotItemView';

const MARGIN = 0.6;
const FRONT_SPACE = 0.7; // room below the stage for the audience label

type Gesture =
  | { kind: 'move'; id: string; dx: number; dy: number }
  | { kind: 'rotate'; id: string }
  | { kind: 'resize'; id: string };

interface Props {
  project: Project;
  items: PlotItem[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  begin: () => void;
  preview: (update: (p: Project) => Project) => void;
  end: () => void;
}

export function StageCanvas({ project, items, selectedId, onSelect, begin, preview, end }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const { widthM: W, depthM: D } = project.stage;

  /** Pointer position in stage metres. */
  function stagePoint(e: React.PointerEvent): { x: number; y: number } {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    return { x: p.x, y: p.y };
  }

  function startGesture(e: React.PointerEvent, g: Gesture) {
    e.stopPropagation();
    svgRef.current!.setPointerCapture(e.pointerId);
    gesture.current = g;
    onSelect(g.id);
    begin();
  }

  function onItemDown(e: React.PointerEvent, item: PlotItem) {
    const p = stagePoint(e);
    startGesture(e, { kind: 'move', id: item.id, dx: item.x - p.x, dy: item.y - p.y });
  }

  function onPointerMove(e: React.PointerEvent) {
    const g = gesture.current;
    if (!g) return;
    const p = stagePoint(e);
    if (g.kind === 'move') {
      preview((proj) => moveItem(proj, g.id, p.x + g.dx, p.y + g.dy));
      return;
    }
    preview((proj) => {
      const item = proj.items.find((i) => i.id === g.id);
      if (!item) return proj;
      if (g.kind === 'rotate') return rotateItem(proj, g.id, angleTo(item, p.x, p.y), e.shiftKey);
      const local = toLocal(item, p.x, p.y);
      // Resizes symmetrically around the centre, so the item stays where it is.
      return resizeItem(proj, g.id, Math.abs(local.x) * 2, Math.abs(local.y) * 2);
    });
  }

  function onPointerUp() {
    if (!gesture.current) return;
    gesture.current = null;
    end();
  }

  const gridLines = [];
  for (let x = GRID_M; x < W - 1e-6; x += GRID_M) gridLines.push(<line key={`x${x}`} x1={x} y1={0} x2={x} y2={D} />);
  for (let y = GRID_M; y < D - 1e-6; y += GRID_M) gridLines.push(<line key={`y${y}`} x1={0} y1={y} x2={W} y2={y} />);

  return (
    <svg
      ref={svgRef}
      className="stage"
      viewBox={`${-MARGIN} ${-MARGIN} ${W + MARGIN * 2} ${D + MARGIN + FRONT_SPACE}`}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onPointerDown={() => onSelect(null)}
      role="img"
      aria-label="Stage plot"
    >
      <rect className="stage-floor" x={0} y={0} width={W} height={D} />
      <g className="stage-grid">{gridLines}</g>
      <rect className="stage-outline" x={0} y={0} width={W} height={D} />

      <line className="audience-edge" x1={0} y1={D} x2={W} y2={D} />
      <text className="audience-label" x={W / 2} y={D + 0.45} textAnchor="middle">
        AUDIENCE
      </text>
      {/* Stage left/right are from the performers' point of view, facing the audience. */}
      <text className="side-label" x={0} y={D + 0.3}>
        STAGE RIGHT
      </text>
      <text className="side-label" x={W} y={D + 0.3} textAnchor="end">
        STAGE LEFT
      </text>
      <text className="dims-label" x={W} y={-0.15} textAnchor="end">
        {W} m × {D} m
      </text>

      {items.map((item) => (
        <PlotItemView
          key={item.id}
          item={item}
          selected={item.id === selectedId}
          onBodyDown={(e) => onItemDown(e, item)}
          onRotateDown={(e) => startGesture(e, { kind: 'rotate', id: item.id })}
          onResizeDown={(e) => startGesture(e, { kind: 'resize', id: item.id })}
        />
      ))}
    </svg>
  );
}
