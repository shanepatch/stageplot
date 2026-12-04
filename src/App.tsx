// Milestone 1 shell: file handling, show options and plain tables that prove
// the model works. The stage canvas replaces the items table in milestone 2.

import { useEffect, useState } from 'react';
import template from '../templates/the-get-go.stageplot.json';
import { newProject, validateProject } from './model/project';
import { visibleInputs, visibleItems, visibleMonitors } from './model/resolve';
import type { GroupId, Project } from './model/types';
import { ITEM_TYPES } from './icons/registry';
import { forgetCurrentFile, openProjectFile, saveProjectFile } from './io/files';
import { loadAutosave, writeAutosave } from './io/autosave';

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
  ['connectors', 'Connectors'],
];

export function App() {
  const [project, setProject] = useState<Project>(() => loadAutosave() ?? loadTemplate());
  const [message, setMessage] = useState('');

  useEffect(() => writeAutosave(project), [project]);

  const replaceProject = (p: Project) => {
    forgetCurrentFile();
    setProject(p);
  };

  async function handleOpen() {
    const result = await openProjectFile();
    if (result.ok) {
      setProject(result.project);
      setMessage(`Opened "${result.project.name}".`);
    } else if (!('cancelled' in result)) {
      setMessage('Could not open that file: ' + result.errors.join(' '));
    }
  }

  async function handleSave(saveAs: boolean) {
    if (await saveProjectFile(project, saveAs)) setMessage('Saved.');
  }

  const setPick = (option: string, value: string | boolean) =>
    setProject((p) => ({ ...p, show: { ...p.show, picks: { ...p.show.picks, [option]: value } } }));
  const setGroup = (group: GroupId, on: boolean) =>
    setProject((p) => ({ ...p, show: { ...p.show, groups: { ...p.show.groups, [group]: on } } }));

  const items = visibleItems(project);
  const inputs = visibleInputs(project);
  const monitors = visibleMonitors(project);
  const sourceName = new Map(inputs.map((r) => [r.id, r.source]));

  return (
    <div className="app">
      <header className="toolbar">
        <strong>{project.name}</strong>
        <button onClick={() => replaceProject(newProject())}>New</button>
        <button onClick={() => replaceProject(loadTemplate())}>New from Get Go</button>
        <button onClick={handleOpen}>Open…</button>
        <button onClick={() => handleSave(false)}>Save</button>
        <button onClick={() => handleSave(true)}>Save as…</button>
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
            onChange={(e) => setProject((p) => ({ ...p, show: { ...p.show, monitors: e.target.checked } }))}
          />{' '}
          Monitors
        </label>
      </section>

      <main className="tables">
        <section>
          <h2>On stage ({items.length})</h2>
          <table>
            <thead>
              <tr><th>Item</th><th>Type</th><th>Person</th></tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id}><td>{i.label}</td><td>{ITEM_TYPES[i.type].name}</td><td>{i.person}</td></tr>
              ))}
            </tbody>
          </table>
        </section>

        <section>
          <h2>Input list ({inputs.length})</h2>
          <table>
            <thead>
              <tr><th>#</th><th>Source</th><th>Output</th><th>Mic/DI</th><th>Stand</th><th>48V</th><th>Notes</th></tr>
            </thead>
            <tbody>
              {inputs.map((r) => (
                <tr key={r.id}>
                  <td>{r.line}</td>
                  <td>{r.source}</td>
                  <td>{r.output}</td>
                  <td>{r.micOrDi}</td>
                  <td>{r.stand}</td>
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
