import Svg, { Circle, Path, Rect } from 'react-native-svg';
import type { Block } from '../data/exercises';
import type { SnackLog } from '../logic/types';
import { C } from './theme';

export const BLOCK_COLOR: Record<Block | 'minimo', string> = {
  postura: '#3d6fb4',
  piernas: '#2f7d5b',
  superior: '#b4742f',
  malasana: '#8a4fb0',
  minimo: '#6b6a66',
};

function arc(cx: number, cy: number, r: number, a0: number, a1: number): string {
  const p = (a: number) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1} ${y1}`;
}

/**
 * Pieza generada con los datos del día: cada snack es un arco ubicado según su hora
 * (reloj de 24 h), con grosor según la cantidad y color según el bloque.
 * Días cumplidos solo en Loop (sin detalle) se dibujan como un anillo simple.
 */
export function Tile({ logs, fromLoop, revealed, recovered, size = 44 }: { logs: SnackLog[]; fromLoop: boolean; revealed: boolean; recovered?: boolean; size?: number }) {
  const c = size / 2;
  if (!revealed) {
    return (
      <Svg width={size} height={size}>
        <Rect x={1} y={1} width={size - 2} height={size - 2} rx={8} fill={C.line} />
        <Circle cx={c} cy={c} r={3} fill={C.muted} />
      </Svg>
    );
  }
  return (
    <Svg width={size} height={size}>
      <Rect x={1} y={1} width={size - 2} height={size - 2} rx={8} fill={recovered ? '#efe9dc' : '#fbfaf6'} stroke={C.line} />
      {logs.length === 0 && (fromLoop || recovered) ? <Circle cx={c} cy={c} r={size * 0.28} stroke={C.accent} strokeWidth={3} fill="none" strokeDasharray={recovered ? '3 3' : undefined} /> : null}
      {logs.map((l, i) => {
        const d = new Date(l.ts);
        const h = d.getHours() + d.getMinutes() / 60;
        const a = (h / 24) * 2 * Math.PI - Math.PI / 2;
        const amount = l.sets.reduce((s, x) => s + x.amount, 0);
        const r = size * (0.18 + 0.06 * (i % 3));
        const w = Math.min(7, 2 + amount / 8);
        return <Path key={l.id} d={arc(c, c, r, a - 0.45, a + 0.45)} stroke={BLOCK_COLOR[l.block]} strokeWidth={w} strokeLinecap="round" fill="none" />;
      })}
    </Svg>
  );
}
