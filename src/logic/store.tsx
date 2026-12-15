import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { rescheduleAll } from './notifications';
import { applyWeekly, defaultState, prune } from './plan';
import { loadState, saveState } from './storage';
import type { AppState } from './types';

interface Store {
  state: AppState;
  ready: boolean;
  update: (fn: (s: AppState) => AppState) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    loadState()
      .then((s) => {
        const now = new Date();
        setState(applyWeekly(prune(s, now), now));
      })
      .catch(() => setState(defaultState()))
      .finally(() => setReady(true));
  }, []);

  // Persistir y reprogramar notificaciones después de cada cambio (agrupado).
  useEffect(() => {
    if (!ready) return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      saveState(state).catch(() => {});
      rescheduleAll(state).catch(() => {});
    }, 400);
  }, [state, ready]);

  const update = useCallback((fn: (s: AppState) => AppState) => setState((s) => fn(s)), []);

  return <Ctx.Provider value={{ state, ready, update }}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fuera de StoreProvider');
  return s;
}
