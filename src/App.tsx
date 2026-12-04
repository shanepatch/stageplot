// App layout: toolbar, show options, then the stage canvas with its side panel,
// then the input list and monitor plan (proper editors arrive in milestone 4,
// the proper show panel in milestone 5).

import { useEffect, useState } from 'react';
import template from '../templates/the-get-go.stageplot.json';
import { newProject, validateProject } from './model/project';
import { deleteItem, moveItem } from './model/edit';
import { useProjectHistory } from './model/history';
import { visibleInputs, visibleItems, visibleMonitors } from './model/resolve';
import type { GroupId, Project } from './model/types';
import { forgetCurrentFile, openProjectFile, saveProjectFile } from './io/files';
import { loadAutosave, writeAutosave } from './io/autosave';
import { StageCanvas } from './plot/StageCanvas';
import { ItemPanel } from './plot/ItemPanel';

function loadTemplate(): Project {
  const result = validateProject(structuredClone(template));
  if (!result.ok) throw new Error('Built-in template is broken: ' + result.errors.join(' '));
  return result.project;
}

const GROUP_LABELS: [GroupId, string][] = [
  ['instruments', 'Instruments'],
  ['mics', 'Mics'],
  ['mixer', 'Mixer'],
  ['outputs', 'Outputs'],
  ['connectors', 'Connectors & hardware'],
];

const NUDGE_M = 0.05;

export function App() {
  const history = useProjectHistory(() => loadAutosave() ?? loadTemplate());
  const { project, commit, reset, begin, preview, end, undo, redo } = history;
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => writeAutosave(project), [project]);

  const items = visibleItems(project);
  const inputs = visibleInputs(project);
  const monitors = visibleMonitors(project);
  const sourceName = new Map(inputs.map((r) => [r.id, r.source]));

  // Drop the selection if the item is hidden by a show option or deleted.
  useEffect(() => {
    if (selectedId && !items.some((i) => i.id === selectedId)) setSelectedId(null);
  }, [items, selectedId]);

  // Keyboard: Delete, arrow nudges, undo/redo, Escape. Ignored while typing in a field.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const t = e.target as HTMLElement;
      if (t.closest('input, select, textarea')) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if (!selectedId) return;
      if (e.key === 'Escape') setSelectedId(null);
      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        commit((p) => deleteItem(p, selectedId));
        setSelectedId(null);
      }
      const step = e.shiftKey ? 0.5 : NUDGE_M;
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
      const move = moves[e.key];
      if (move) {
        e.preventDefault();
        commit((p) => {
          const item = p.items.find((i) => i.id === selectedId);
          return item ? moveItem(p, item.id, item.x + move[0], item.y + move[1]) : p;
        });
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, commit, undo, redo]);

  const replaceProject = (p: Project) => {
    forgetCurrentFile();
    setSelectedId(null);
    reset(p);
  };

  async function handleOpen() {
    const result = await openProjectFile();
    if (result.ok) {
      setSelectedId(null);
      reset(result.project);
      setMessage(`Opened "${result.project.name}".`);
    } else if (!('cancelled' in result)) {
      setMessage('Could not open that file: ' + result.errors.join(' '));
    }
  }

  async function handleSave(saveAs: boolean) {
    if (await saveProjectFile(project, saveAs)) setMessage('Saved.');
  }

  const setPick = (option: string, value: string | boolean) =>
    commit((p) => ({ ...p, show: { ...p.show, picks: { ...p.show.picks, [option]: value } } }));
  const setGroup = (group: GroupId, on: boolean) =>
    commit((p) => ({ ...p, show: { ...p.show, groups: { ...p.show.groups, [group]: on } } }));

  return (
    <div className="app">
      <header className="toolbar">
        <strong>{project.name}</strong>
        <button onClick={() => replaceProject(newProject())}>New</button>
        <button onClick={() => replaceProject(loadTemplate())}>New from Get Go</button>
        <button onClick={handleOpen}>Open…</button>
        <button onClick={() => handleSave(false)}>Save</button>
        <button onClick={() => handleSave(true)}>Save as…</button>
        <span className="divider" />
        <button onClick={undo} disabled={!history.canUndo} title="Undo (Ctrl/Cmd+Z)">Undo</button>
        <button onClick={redo} disabled={!history.canRedo} title="Redo (Shift+Ctrl/Cmd+Z)">Redo</button>
        <span className="message">{message}</span>
      </header>

      <section className="show">
        {project.options.map((opt) =>
          opt.kind === 'choice' ? (
            <label key={opt.id}>
              {opt.label}{' '}
              <select value={String(project.show.picks[opt.id] ?? '')} onChange={(e) => setPick(opt.id, e.target.value)}>
                {opt.choices?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label key={opt.id}>
              <input type="checkbox" checked={project.show.picks[opt.id] === true} onChange={(e) => setPick(opt.id, e.target.checked)} />{' '}
              {opt.label}
            </label>
          ),
        )}
        <span className="divider" />
        {GROUP_LABELS.map(([g, label]) => (
          <label key={g}>
            <input type="checkbox" checked={project.show.groups[g]} onChange={(e) => setGroup(g, e.target.checked)} /> {label}
          </label>
        ))}
        <label>
          <input
            type="checkbox"
            checked={project.show.monitors}
            onChange={(e) => commit((p) => ({ ...p, show: { ...p.show, monitors: e.target.checked } }))}
          />{' '}
          Monitors
        </label>
      </section>

      <div className="workspace">
        <StageCanvas
          project={project}
          items={items}
          selectedId={selectedId}
          onSelect={setSelectedId}
          begin={begin}
          preview={preview}
          end={end}
        />
        <ItemPanel
          project={project}
          selectedId={selectedId}
          onSelect={setSelectedId}
          commit={commit}
          begin={begin}
          preview={preview}
          end={end}
        />
      </div>

      <main className="tables">
        <section>
          <h2>Input list ({inputs.length})</h2>
          <table>
            <thead>
              <tr><th>#</th><th>Source</th><th>Output</th><th>Mic/DI</th><th>48V</th><th>Notes</th></tr>
            </thead>
            <tbody>
              {inputs.map((r) => (
                <tr key={r.id} className={r.itemId && r.itemId === selectedId ? 'linked' : undefined}>
                  <td>{r.line}</td>
                  <td>{r.source}</td>
                  <td>{r.output}</td>
                  <td>{r.micOrDi}</td>
                  <td>{r.phantom ? '48V' : ''}</td>
                  <td>{[r.monitorsOnly ? 'IEM only, not to FOH' : '', r.notes].filter(Boolean).join('. ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        {project.show.monitors && (
          <section>
            <h2>Monitor plan</h2>
            <table>
              <thead>
                <tr><th>Person</th><th>Output</th><th>Mode</th><th>In their mix</th><th>Notes</th></tr>
              </thead>
              <tbody>
                {monitors.map((m) => (
                  <tr key={m.id}>
                    <td>{m.person}</td><td>{m.output}</td><td>{m.mode}</td>
                    <td>{m.sources.map((s) => sourceName.get(s)).join(', ')}</td><td>{m.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </main>
    </div>
  );
}
