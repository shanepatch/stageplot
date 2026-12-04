import { describe, expect, it } from 'vitest';
import template from '../templates/the-get-go.stageplot.json';
import { newProject, parseProject, serializeProject, validateProject } from '../src/model/project';
import { conditionsMet, defaultPicks, visibleInputs, visibleItems, visibleMonitors } from '../src/model/resolve';
import type { Picks, Project } from '../src/model/types';

function getGo(picks: Partial<Picks> = {}, groups: Partial<Project['show']['groups']> = {}): Project {
  const result = validateProject(structuredClone(template));
  if (!result.ok) throw new Error(result.errors.join('\n'));
  const p = result.project;
  p.show.picks = { ...p.show.picks, ...picks } as Picks;
  p.show.groups = { ...p.show.groups, ...groups };
  return p;
}

const sources = (p: Project) => visibleInputs(p).map((r) => r.patchName ?? r.source);

describe('Get Go template', () => {
  it('is a valid project', () => {
    expect(validateProject(structuredClone(template))).toMatchObject({ ok: true });
  });

  it('has no mixer channel numbers in it', () => {
    expect(JSON.stringify(template)).not.toMatch(/"ch"\s*:/);
  });
});

describe('show options', () => {
  it('electric kit: DRUMS L/R in, acoustic mics out', () => {
    const s = sources(getGo({ kit: 'electric' }));
    expect(s).toContain('DRUMS L');
    expect(s).toContain('DRUMS R');
    expect(s).not.toContain('KICK');
  });

  it('acoustic kit: 4 mics in, electric out', () => {
    const s = sources(getGo({ kit: 'acoustic' }));
    expect(s).toEqual(expect.arrayContaining(['KICK', 'SNARE', 'OH L', 'OH R']));
    expect(s).not.toContain('DRUMS L');
    expect(s).not.toContain('Tom 1');
  });

  it('extra drum mics only add rows with the acoustic kit', () => {
    expect(sources(getGo({ kit: 'acoustic', extraDrumMics: true }))).toEqual(
      expect.arrayContaining(['Tom 1', 'Floor tom', 'Hi-hat']),
    );
    expect(sources(getGo({ kit: 'electric', extraDrumMics: true }))).not.toContain('Tom 1');
  });

  it('backline switches guitar and bass between amp and pedal-board DI', () => {
    const amps = visibleInputs(getGo({ backline: 'amps' })).filter((r) => r.patchName === 'GTR JOSH');
    const di = visibleInputs(getGo({ backline: 'di' })).filter((r) => r.patchName === 'GTR JOSH');
    expect(amps.map((r) => r.micOrDi)).toEqual(['Mic on amp']);
    expect(visibleInputs(getGo()).find((r) => r.patchName === 'GTR JOSH')?.micOrDi).toBe('DI from pedal board');
    expect(di.map((r) => r.micOrDi)).toEqual(['DI from pedal board']);
    expect(visibleItems(getGo({ backline: 'di' })).some((i) => i.type === 'guitar-amp')).toBe(false);
  });

  it('Ali toggles her mic, input row and monitor mix together', () => {
    const off = getGo({ ali: false });
    const on = getGo({ ali: true });
    expect(sources(off)).not.toContain('ALI');
    expect(sources(on)).toContain('ALI');
    expect(visibleItems(on).some((i) => i.id === 'mic-ali')).toBe(true);
    expect(visibleMonitors(off).some((m) => m.person === 'Ali')).toBe(false);
    expect(visibleMonitors(on).some((m) => m.person === 'Ali')).toBe(true);
  });

  it('numbers the venue list 1..n with no gaps', () => {
    const lines = visibleInputs(getGo({ kit: 'acoustic', ali: true })).map((r) => r.line);
    expect(lines).toEqual(lines.map((_, i) => i + 1));
  });

  it('clicks are flagged monitors only', () => {
    const clicks = visibleInputs(getGo()).filter((r) => r.output === 'DO 1' || r.output === 'DO 2');
    expect(clicks).toHaveLength(2);
    expect(clicks.every((r) => r.monitorsOnly)).toBe(true);
  });
});

describe('group visibility', () => {
  it('hiding Mics hides mic icons but keeps vocal rows on the input list', () => {
    const p = getGo({}, { mics: false });
    expect(visibleItems(p).some((i) => i.type === 'vocal-mic')).toBe(false);
    expect(sources(p)).toContain('SCOTT');
  });

  it('Mics is a sub-toggle of Instruments', () => {
    const p = getGo({}, { instruments: false, mics: true });
    expect(visibleItems(p).some((i) => i.type === 'vocal-mic')).toBe(false);
  });

  it('Mixer group shows the Ui24R only when on', () => {
    expect(visibleItems(getGo({}, { mixer: false })).some((i) => i.type === 'mixer')).toBe(false);
    expect(visibleItems(getGo({}, { mixer: true })).some((i) => i.type === 'mixer')).toBe(true);
  });

  it('monitor plan is empty when Monitors is off, and drops sources not in the show', () => {
    const p = getGo({ kit: 'electric' });
    p.show.monitors = false;
    expect(visibleMonitors(p)).toEqual([]);
    p.show.monitors = true;
    p.monitors[0].sources = ['in-kick']; // acoustic-only row
    expect(visibleMonitors(p)[0].sources).toEqual([]);
  });
});

describe('conditions and defaults', () => {
  it('all conditions must hold', () => {
    const when = [{ option: 'kit', is: 'acoustic' }, { option: 'extraDrumMics', is: true }];
    expect(conditionsMet(when, { kit: 'acoustic', extraDrumMics: true })).toBe(true);
    expect(conditionsMet(when, { kit: 'acoustic', extraDrumMics: false })).toBe(false);
    expect(conditionsMet(undefined, {})).toBe(true);
  });

  it('default picks: first choice, toggles off', () => {
    expect(defaultPicks(getGo())).toEqual({ kit: 'electric', backline: 'di', extraDrumMics: false, ali: false });
  });
});

describe('files', () => {
  it('round-trips through save and open', () => {
    const p = getGo({ kit: 'acoustic' });
    const back = parseProject(serializeProject(p));
    expect(back.ok).toBe(true);
    if (back.ok) expect({ ...back.project, updatedAt: '' }).toEqual({ ...p, updatedAt: '' });
  });

  it('a new blank project is valid', () => {
    expect(validateProject(newProject())).toMatchObject({ ok: true });
  });

  it('rejects junk with readable errors', () => {
    expect(parseProject('not json')).toEqual({ ok: false, errors: ['This file is not valid JSON.'] });
    const bad = getGo();
    bad.inputs[0].itemId = 'nope';
    const result = validateProject(bad);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.errors[0]).toMatch(/missing item "nope"/);
  });
});

describe('Get Go defaults (Shane, 4 Dec 2026)', () => {
  it('no amps by default; riser is not an instrument', () => {
    const items = visibleItems(getGo());
    expect(items.some((i) => i.type === 'guitar-amp' || i.type === 'bass-amp')).toBe(false);
    expect(items.some((i) => i.type === 'riser')).toBe(false);
  });

  it('Scott and Ali are wireless, line level', () => {
    const rows = visibleInputs(getGo({ ali: true })).filter((r) => r.patchName === 'SCOTT' || r.patchName === 'ALI');
    expect(rows).toHaveLength(2);
    expect(rows.every((r) => /line level/.test(r.micOrDi) && !r.phantom)).toBe(true);
  });

  it('kick mic gets 48V', () => {
    expect(visibleInputs(getGo({ kit: 'acoustic' })).find((r) => r.patchName === 'KICK')?.phantom).toBe(true);
  });

  it('everyone gets backing tracks; only some get clicks', () => {
    const mixes = visibleMonitors(getGo({ ali: true }));
    expect(mixes).toHaveLength(5);
    for (const m of mixes) expect(m.sources).toEqual(expect.arrayContaining(['in-backing-l', 'in-backing-r']));
    const clicks = (who: string) => mixes.find((m) => m.person === who)!.sources.filter((s) => s.startsWith('in-click'));
    expect(clicks('Shane')).toEqual(['in-click-drum']);
    expect(clicks('Hendo')).toEqual(['in-click-gtr']);
    expect(clicks('Simmo')).toEqual(['in-click-gtr']);
    expect(clicks('Scott')).toEqual([]);
    expect(mixes.find((m) => m.person === 'Ali')).toMatchObject({ output: 'IEM', mode: 'stereo' });
  });
});

describe('Outputs on the plot (Shane, 4 Dec 2026)', () => {
  it('FOH L/R and subs show with Outputs on; no personal monitor gear or power drops', () => {
    const types = visibleItems(getGo({}, { outputs: true, connectors: true })).map((i) => i.type);
    expect(types.filter((t) => t === 'pa-speaker')).toHaveLength(2);
    expect(types.filter((t) => t === 'sub')).toHaveLength(2);
    expect(types).not.toContain('headphone-amp');
    expect(types).not.toContain('iem-transmitter');
    expect(visibleItems(getGo({}, { outputs: false })).some((i) => i.type === 'pa-speaker')).toBe(false);
  });
});
