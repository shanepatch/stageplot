// Pure edits on a Project. Every UI change goes through one of these, so the
// rules (snapping, minimum sizes, cleaning up linked rows) live in one place.

import { ITEM_TYPES } from '../icons/registry';
import { newId } from './project';
import type { ItemType, PlotItem, Project } from './types';

export const GRID_M = 0.5;
export const SNAP_M = 0.05;
export const ROTATE_SNAP_DEG = 15;
export const MIN_SIZE_M = 0.1;

export function snap(value: number, step = SNAP_M): number {
  // toFixed avoids float noise like 0.30000000000000004 in saved files.
  return Number((Math.round(value / step) * step).toFixed(3));
}

/** Keep rotation in 0..359. */
export function normaliseRotation(deg: number): number {
  return ((Math.round(deg) % 360) + 360) % 360;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

export function updateItem(project: Project, id: string, changes: Partial<Omit<PlotItem, 'id'>>): Project {
  return { ...project, items: project.items.map((i) => (i.id === id ? { ...i, ...changes } : i)) };
}

/** Move an item's centre, snapped and kept on the stage. */
export function moveItem(project: Project, id: string, x: number, y: number): Project {
  const { widthM, depthM } = project.stage;
  return updateItem(project, id, { x: clamp(snap(x), 0, widthM), y: clamp(snap(y), 0, depthM) });
}

export function rotateItem(project: Project, id: string, deg: number, free = false): Project {
  const r = free ? deg : Math.round(deg / ROTATE_SNAP_DEG) * ROTATE_SNAP_DEG;
  return updateItem(project, id, { rotation: normaliseRotation(r) });
}

export function resizeItem(project: Project, id: string, w: number, h: number): Project {
  return updateItem(project, id, { w: Math.max(MIN_SIZE_M, snap(w)), h: Math.max(MIN_SIZE_M, snap(h)) });
}

/** Add a new item of `type` at the centre of the stage. Returns the project and the new id. */
export function addItem(project: Project, type: ItemType, id = newId(type)): { project: Project; id: string } {
  const info = ITEM_TYPES[type];
  const item: PlotItem = {
    id,
    type,
    label: info.name,
    x: snap(project.stage.widthM / 2),
    y: snap(project.stage.depthM / 2),
    rotation: 0,
    w: info.w,
    h: info.h,
  };
  // Make sure the new item is visible: switch its group (and Instruments, for Mics) on.
  const groups = { ...project.show.groups, [info.group]: true };
  if (info.group === 'mics') groups.instruments = true;
  return { project: { ...project, show: { ...project.show, groups }, items: [...project.items, item] }, id: item.id };
}

/** Delete an item, its linked input rows, and those rows in any monitor mix. */
export function deleteItem(project: Project, id: string): Project {
  const goneRows = new Set(project.inputs.filter((r) => r.itemId === id).map((r) => r.id));
  return {
    ...project,
    items: project.items.filter((i) => i.id !== id),
    inputs: project.inputs.filter((r) => !goneRows.has(r.id)),
    monitors: project.monitors.map((m) => ({ ...m, sources: m.sources.filter((s) => !goneRows.has(s)) })),
  };
}

export function setStageSize(project: Project, widthM: number, depthM: number): Project {
  return { ...project, stage: { widthM: Math.max(1, widthM), depthM: Math.max(1, depthM) } };
}
