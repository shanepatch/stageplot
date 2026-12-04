import { describe, expect, it } from 'vitest';
import template from '../templates/the-get-go.stageplot.json';
import { addItem, deleteItem, moveItem, normaliseRotation, resizeItem, rotateItem, setStageSize, snap } from '../src/model/edit';
import { validateProject } from '../src/model/project';
import type { Project } from '../src/model/types';
import { angleTo, halfExtentY, toLocal } from '../src/plot/geometry';

function getGo(): Project {
  const r = validateProject(structuredClone(template));
  if (!r.ok) throw new Error(r.errors.join('\n'));
  return r.project;
}
const find = (p: Project, id: string) => p.items.find((i) => i.id === id)!;

describe('edits', () => {
  it('snaps without float noise', () => {
    expect(snap(0.31)).toBe(0.3);
    expect(snap(1.234)).toBe(1.25);
  });

  it('moves, snapped and kept on the stage', () => {
    const p = getGo();
    expect(find(moveItem(p, 'spd', 2.02, 1.01), 'spd')).toMatchObject({ x: 2, y: 1 });
    expect(find(moveItem(p, 'spd', -3, 99), 'spd')).toMatchObject({ x: 0, y: p.stage.depthM });
  });

  it('rotates in 15° steps unless free; keeps 0..359', () => {
    const p = getGo();
    expect(find(rotateItem(p, 'spd', 50), 'spd').rotation).toBe(45);
    expect(find(rotateItem(p, 'spd', 50, true), 'spd').rotation).toBe(50);
    expect(find(rotateItem(p, 'spd', -90), 'spd').rotation).toBe(270);
    expect(normaliseRotation(720)).toBe(0);
  });

  it('resizes with a minimum size', () => {
    expect(find(resizeItem(getGo(), 'spd', 0.01, 0.62), 'spd')).toMatchObject({ w: 0.1, h: 0.6 });
  });

  it('adds an item at stage centre with registry defaults', () => {
    const { project, id } = addItem(getGo(), 'wedge', 'wedge-1');
    expect(id).toBe('wedge-1');
    expect(find(project, 'wedge-1')).toMatchObject({ type: 'wedge', label: 'Wedge', x: 3, y: 2, w: 0.6, h: 0.45 });
    expect(validateProject(project).ok).toBe(true);
  });

  it('deleting an item removes its input rows and their monitor references', () => {
    const p = deleteItem(getGo(), 'spd');
    expect(p.items.some((i) => i.id === 'spd')).toBe(false);
    expect(p.inputs.some((r) => r.itemId === 'spd')).toBe(false);
    expect(p.monitors.flatMap((m) => m.sources).some((s) => s.startsWith('in-backing') || s.startsWith('in-click'))).toBe(false);
    expect(validateProject(p).ok).toBe(true);
  });

  it('stage is at least 1 m each way', () => {
    expect(setStageSize(getGo(), 0, 8).stage).toEqual({ widthM: 1, depthM: 8 });
  });
});

describe('geometry', () => {
  const item = { id: 'a', type: 'wedge' as const, label: '', x: 2, y: 2, rotation: 90, w: 1, h: 0.4 };

  it('rotated half height swaps width and depth', () => {
    expect(halfExtentY({ ...item, rotation: 0 })).toBeCloseTo(0.2);
    expect(halfExtentY(item)).toBeCloseTo(0.5);
  });

  it('converts to the item frame', () => {
    const l = toLocal(item, 2, 3); // 1 m below centre, item turned 90°
    expect(l.x).toBeCloseTo(1);
    expect(l.y).toBeCloseTo(0);
  });

  it('angle is clockwise from up', () => {
    expect(angleTo(item, 2, 1)).toBeCloseTo(0);
    expect(angleTo(item, 3, 2)).toBeCloseTo(90);
  });
});

describe('adding from the palette', () => {
  it('switches a hidden group back on', () => {
    const p = getGo();
    p.show.groups.outputs = false;
    expect(addItem(p, 'wedge').project.show.groups.outputs).toBe(true);
    p.show.groups.instruments = false;
    p.show.groups.mics = false;
    const g = addItem(p, 'vocal-mic').project.show.groups;
    expect(g.instruments && g.mics).toBe(true);
  });
});
