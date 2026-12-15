import { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { logEvent, savePlan, setLogContext } from './eventlog';
import { diffEvents } from './events';
import { activeIds, applyExperimentWeek, retireLegacyExperiments } from './experiments';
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
  const prev = useRef<AppState | null>(null);

  useEffect(() => {
    loadState()
      .then((s) => {
        const now = new Date();
        prev.current = s;
        setState(retireLegacyExperiments(applyExperimentWeek(applyWeekly(prune(s, now), now), now), now));
      })
      .catch(() => setState(defaultState()))
      .finally(() => setReady(true));
  }, []);

  // Persistir y reprogramar notificaciones después de cada cambio (agrupado).
  useEffect(() => {
    if (!ready) return;
    // Lo que cambió entre el estado anterior y este va al log.
    if (prev.current) for (const e of diffEvents(prev.current, state)) logEvent(e.tipo, e.datos);
    prev.current = state;
    setLogContext(activeIds(state));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      saveState(state).catch(() => {});
      rescheduleAll(state)
        .then((points) => {
          if (savePlan(points)) {
            const avisos = points.filter((p) => p.avisado).length;
            logEvent('reprogramacion', { puntos: points.length, avisos, sinAvisoExperimento: points.filter((p) => p.motivo === 'sin_aviso_experimento').length });
          }
        })
        .catch((e: unknown) => logEvent('sistema', { error: 'reprogramar', detalle: String(e) }));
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
