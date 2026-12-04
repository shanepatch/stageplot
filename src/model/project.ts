// Creating, checking and (de)serialising project files.
// Validation is hand-written and deliberately shallow: it catches files that
// are not Stageplot projects or are badly damaged, with readable messages.

import { isItemType } from '../icons/registry';
import { SCHEMA_VERSION, type GroupId, type Project } from './types';

export const ALL_GROUPS_ON: Record<GroupId, boolean> = {
  instruments: true,
  mics: true,
  mixer: true,
  outputs: true,
  connectors: true,
};

export function newId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function newProject(name = 'New stage plot'): Project {
  return {
    schemaVersion: SCHEMA_VERSION,
    id: newId('proj'),
    name,
    band: '',
    contact: '',
    updatedAt: new Date().toISOString(),
    // Default size for a typical pub stage (SPEC §9, OPEN).
    stage: { widthM: 6, depthM: 4 },
    options: [],
    show: { picks: {}, groups: { ...ALL_GROUPS_ON }, monitors: true },
    items: [],
    inputs: [],
    monitors: [],
  };
}

export type ParseResult = { ok: true; project: Project } | { ok: false; errors: string[] };

/** Parse file text into a Project, or explain what is wrong with it. */
export function parseProject(text: string): ParseResult {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, errors: ['This file is not valid JSON.'] };
  }
  return validateProject(migrate(data));
}

/** Upgrade older files to the current schema. Only version 1 exists so far. */
function migrate(data: unknown): unknown {
  return data;
}

export function validateProject(data: unknown): ParseResult {
  const errors: string[] = [];
  if (!isObject(data)) return { ok: false, errors: ['This file is not a Stageplot project.'] };

  if (data.schemaVersion !== SCHEMA_VERSION) {
    errors.push(`Unsupported file version: ${String(data.schemaVersion)} (expected ${SCHEMA_VERSION}).`);
  }
  for (const key of ['id', 'name', 'band', 'contact', 'updatedAt'] as const) {
    if (typeof data[key] !== 'string') errors.push(`"${key}" should be text.`);
  }
  if (!isObject(data.stage) || !isPositive(data.stage.widthM) || !isPositive(data.stage.depthM)) {
    errors.push('"stage" needs a positive widthM and depthM.');
  }
  if (!isObject(data.show) || !isObject(data.show.picks) || !isObject(data.show.groups)) {
    errors.push('"show" needs picks and groups.');
  }
  for (const key of ['options', 'items', 'inputs', 'monitors'] as const) {
    if (!Array.isArray(data[key])) errors.push(`"${key}" should be a list.`);
  }
  if (errors.length) return { ok: false, errors };

  const items = data.items as unknown[];
  const inputs = data.inputs as unknown[];
  const ids = new Set<string>();
  const checkId = (where: string, id: unknown) => {
    if (typeof id !== 'string' || !id) errors.push(`${where}: missing id.`);
    else if (ids.has(id)) errors.push(`${where}: duplicate id "${id}".`);
    else ids.add(id);
  };

  items.forEach((item, i) => {
    const where = `Item ${i + 1}`;
    if (!isObject(item)) return errors.push(`${where} is not an object.`);
    checkId(where, item.id);
    if (!isItemType(item.type)) errors.push(`${where}: unknown type "${String(item.type)}".`);
    for (const key of ['x', 'y', 'rotation', 'w', 'h'] as const) {
      if (typeof item[key] !== 'number') errors.push(`${where}: "${key}" should be a number.`);
    }
  });

  const itemIds = new Set(items.filter(isObject).map((i) => i.id));
  inputs.forEach((row, i) => {
    const where = `Input row ${i + 1}`;
    if (!isObject(row)) return errors.push(`${where} is not an object.`);
    checkId(where, row.id);
    if (typeof row.source !== 'string') errors.push(`${where}: "source" should be text.`);
    if (typeof row.order !== 'number') errors.push(`${where}: "order" should be a number.`);
    if (row.itemId !== undefined && !itemIds.has(row.itemId)) {
      errors.push(`${where}: linked to missing item "${String(row.itemId)}".`);
    }
  });

  const inputIds = new Set(inputs.filter(isObject).map((r) => r.id));
  (data.monitors as unknown[]).forEach((mix, i) => {
    const where = `Monitor mix ${i + 1}`;
    if (!isObject(mix)) return errors.push(`${where} is not an object.`);
    checkId(where, mix.id);
    if (!Array.isArray(mix.sources)) return errors.push(`${where}: "sources" should be a list.`);
    for (const src of mix.sources) {
      if (!inputIds.has(src)) errors.push(`${where}: unknown input "${String(src)}".`);
    }
  });

  return errors.length ? { ok: false, errors } : { ok: true, project: data as unknown as Project };
}

/** Pretty-printed so files diff nicely in git. */
export function serializeProject(project: Project): string {
  return JSON.stringify({ ...project, updatedAt: new Date().toISOString() }, null, 2) + '\n';
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isPositive(v: unknown): boolean {
  return typeof v === 'number' && v > 0;
}
