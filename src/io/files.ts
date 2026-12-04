// Opening and saving .stageplot.json files.
//
// Chrome/Edge on the Mac support the File System Access API, so Save can write
// straight back to the file you opened. Safari (incl. iPad) does not, so there
// Save downloads a fresh copy (to Files on the iPad).

import { parseProject, serializeProject, type ParseResult } from '../model/project';
import type { Project } from '../model/types';

const EXTENSION = '.stageplot.json';

// Minimal typing for the parts of the File System Access API we use.
interface WritableFileHandle {
  name: string;
  getFile(): Promise<File>;
  createWritable(): Promise<{ write(data: string): Promise<void>; close(): Promise<void> }>;
}
type PickerWindow = Window & {
  showOpenFilePicker?: (opts: object) => Promise<WritableFileHandle[]>;
  showSaveFilePicker?: (opts: object) => Promise<WritableFileHandle>;
};

const pickerTypes = [
  { description: 'Stageplot project', accept: { 'application/json': [EXTENSION, '.json'] } },
];

/** The file the current project was opened from or last saved to, when the browser allows it. */
let currentHandle: WritableFileHandle | null = null;

export function forgetCurrentFile(): void {
  currentHandle = null;
}

export type OpenResult = ParseResult | { ok: false; cancelled: true; errors: [] };

export async function openProjectFile(): Promise<OpenResult> {
  const w = window as PickerWindow;
  try {
    if (w.showOpenFilePicker) {
      const [handle] = await w.showOpenFilePicker({ types: pickerTypes });
      const result = parseProject(await (await handle.getFile()).text());
      if (result.ok) currentHandle = handle;
      return result;
    }
    const file = await pickFileWithInput();
    if (!file) return { ok: false, cancelled: true, errors: [] };
    currentHandle = null;
    return parseProject(await file.text());
  } catch (err) {
    if (isAbort(err)) return { ok: false, cancelled: true, errors: [] };
    throw err;
  }
}

/** Save; returns false if the user cancelled the save dialog. */
export async function saveProjectFile(project: Project, saveAs = false): Promise<boolean> {
  const text = serializeProject(project);
  const w = window as PickerWindow;
  try {
    if (w.showSaveFilePicker) {
      if (!currentHandle || saveAs) {
        currentHandle = await w.showSaveFilePicker({ suggestedName: fileNameFor(project), types: pickerTypes });
      }
      const writable = await currentHandle.createWritable();
      await writable.write(text);
      await writable.close();
      return true;
    }
    download(text, fileNameFor(project));
    return true;
  } catch (err) {
    if (isAbort(err)) return false;
    throw err;
  }
}

export function fileNameFor(project: Project): string {
  const slug = project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'stageplot';
  return slug + EXTENSION;
}

function download(text: string, fileName: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function pickFileWithInput(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = `${EXTENSION},.json,application/json`;
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = () => resolve(null);
    input.click();
  });
}

function isAbort(err: unknown): boolean {
  return err instanceof DOMException && err.name === 'AbortError';
}
