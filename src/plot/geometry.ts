// Small geometry helpers for the stage canvas. All values in metres/degrees.

import type { PlotItem } from '../model/types';

const rad = (deg: number) => (deg * Math.PI) / 180;

/** Half the item's height on screen once rotated (used to place its label below it). */
export function halfExtentY(item: PlotItem): number {
  const r = rad(item.rotation);
  return Math.abs((item.w / 2) * Math.sin(r)) + Math.abs((item.h / 2) * Math.cos(r));
}

/** A stage point in the item's own (unrotated) frame, relative to its centre. */
export function toLocal(item: PlotItem, x: number, y: number): { x: number; y: number } {
  const r = rad(item.rotation);
  const dx = x - item.x;
  const dy = y - item.y;
  return { x: dx * Math.cos(r) + dy * Math.sin(r), y: -dx * Math.sin(r) + dy * Math.cos(r) };
}

/** Angle (degrees clockwise from "up") from the item's centre to a point. */
export function angleTo(item: PlotItem, x: number, y: number): number {
  return (Math.atan2(y - item.y, x - item.x) * 180) / Math.PI + 90;
}
