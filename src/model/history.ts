// Undo/redo for the project.
//
// `commit` records a step. A drag would record dozens of steps, so gestures use
// `begin` (remember where we started), any number of `preview` calls (update
// the screen without recording), then `end` (record the whole drag as one step).

import { useCallback, useRef, useState } from 'react';
import type { Project } from './types';

const LIMIT = 100;

interface State {
  past: Project[];
  present: Project;
  future: Project[];
}

export function useProjectHistory(initial: () => Project) {
  const [state, setState] = useState<State>(() => ({ past: [], present: initial(), future: [] }));
  const gestureStart = useRef<Project | null>(null);

  const commit = useCallback((update: (p: Project) => Project) => {
    setState((s) => {
      const next = update(s.present);
      if (next === s.present) return s;
      return { past: [...s.past, s.present].slice(-LIMIT), present: next, future: [] };
    });
  }, []);

  /** Replace everything, e.g. after opening a file. Clears history. */
  const reset = useCallback((p: Project) => setState({ past: [], present: p, future: [] }), []);

  // Mirror of the current project, so begin/end can read it outside a state updater
  // (updaters must stay pure: React may call them twice in development).
  const presentRef = useRef(state.present);
  presentRef.current = state.present;

  const begin = useCallback(() => {
    gestureStart.current = presentRef.current;
  }, []);

  const preview = useCallback((update: (p: Project) => Project) => {
    setState((s) => ({ ...s, present: update(s.present) }));
  }, []);

  const end = useCallback(() => {
    const start = gestureStart.current;
    gestureStart.current = null;
    if (!start) return;
    setState((s) =>
      start === s.present ? s : { past: [...s.past, start].slice(-LIMIT), present: s.present, future: [] },
    );
  }, []);

  const undo = useCallback(() => {
    setState((s) =>
      s.past.length ? { past: s.past.slice(0, -1), present: s.past[s.past.length - 1], future: [s.present, ...s.future] } : s,
    );
  }, []);

  const redo = useCallback(() => {
    setState((s) => (s.future.length ? { past: [...s.past, s.present], present: s.future[0], future: s.future.slice(1) } : s));
  }, []);

  return {
    project: state.present,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    commit,
    reset,
    begin,
    preview,
    end,
    undo,
    redo,
  };
}
