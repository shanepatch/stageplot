// Works out what is in the current show: which items, input rows and
// monitor mixes the show's picks and group toggles leave visible.
//
// Two different questions, on purpose:
//  - "Is it in this show?" depends only on `when` conditions (Kit, Backline, ...).
//  - "Is it drawn?" also depends on group visibility.
// Input rows follow the first question only. Hiding the Mics group must not
// remove the vocal channels from the venue's input list.

import { groupOf } from '../icons/registry';
import type { Condition, GroupId, InputRow, MonitorMix, Picks, PlotItem, Project, ShowSettings } from './types';

export function conditionsMet(when: Condition[] | undefined, picks: Picks): boolean {
  if (!when) return true;
  return when.every((c) => picks[c.option] === c.is);
}

/** In this show, ignoring group visibility. */
export function itemInShow(item: PlotItem, show: ShowSettings): boolean {
  return conditionsMet(item.when, show.picks);
}

export function groupShown(group: GroupId, show: ShowSettings): boolean {
  // Mics is a sub-toggle of Instruments.
  if (group === 'mics') return show.groups.instruments && show.groups.mics;
  return show.groups[group];
}

export function groupVisible(item: PlotItem, show: ShowSettings): boolean {
  return groupShown(groupOf(item.type), show);
}

/** Items to draw on the plot for this show. */
export function visibleItems(project: Project): PlotItem[] {
  return project.items.filter((i) => itemInShow(i, project.show) && groupVisible(i, project.show));
}

export interface NumberedInput extends InputRow {
  /** Running number for this show's venue list (1, 2, 3, ...). Not a mixer channel. */
  line: number;
}

/** Input rows in this show, in order, with running line numbers. */
export function visibleInputs(project: Project): NumberedInput[] {
  const itemsInShow = new Set(project.items.filter((i) => itemInShow(i, project.show)).map((i) => i.id));
  return project.inputs
    .filter((row) => conditionsMet(row.when, project.show.picks))
    // A row linked to an item that is not in this show drops out with it.
    .filter((row) => !row.itemId || itemsInShow.has(row.itemId))
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((row, index) => ({ ...row, line: index + 1 }));
}

/** Monitor mixes for this show; sources not in the show are dropped. */
export function visibleMonitors(project: Project): MonitorMix[] {
  if (!project.show.monitors) return [];
  const inputIds = new Set(visibleInputs(project).map((r) => r.id));
  return project.monitors
    .filter((m) => conditionsMet(m.when, project.show.picks))
    .map((m) => ({ ...m, sources: m.sources.filter((id) => inputIds.has(id)) }));
}

/** Default picks: first choice of each choice option, toggles off. */
export function defaultPicks(project: Pick<Project, 'options'>): Picks {
  const picks: Picks = {};
  for (const opt of project.options) {
    picks[opt.id] = opt.kind === 'choice' ? (opt.choices?.[0]?.id ?? '') : false;
  }
  return picks;
}
