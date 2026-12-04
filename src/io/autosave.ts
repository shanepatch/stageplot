// Keeps the project you're working on in the browser, so a closed tab or a
// flat iPad battery loses nothing. This is a safety net, not the real save:
// the .stageplot.json file is still the thing you keep and share.

import { parseProject, serializeProject } from '../model/project';
import type { Project } from '../model/types';

const KEY = 'stageplot.autosave.v1';

export function loadAutosave(): Project | null {
  try {
    const text = localStorage.getItem(KEY);
    if (!text) return null;
    const result = parseProject(text);
    return result.ok ? result.project : null;
  } catch {
    // Storage blocked (private mode etc.): just start fresh.
    return null;
  }
}

export function writeAutosave(project: Project): void {
  try {
    localStorage.setItem(KEY, serializeProject(project));
  } catch {
    // Storage full or blocked: nothing useful to do here.
  }
}
