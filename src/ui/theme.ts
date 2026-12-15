import { StyleSheet } from 'react-native';

export const C = {
  bg: '#f6f5f1',
  card: '#ffffff',
  fg: '#1d1d1b',
  muted: '#6b6a66',
  line: '#e3e1da',
  accent: '#2f7d5b',
  accentFg: '#ffffff',
  warn: '#b4452f',
};

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  scroll: { padding: 16, paddingBottom: 40 },
  h1: { fontSize: 22, fontWeight: '700', color: C.fg, marginBottom: 4 },
  h2: { fontSize: 16, fontWeight: '600', color: C.fg, marginTop: 20, marginBottom: 8 },
  text: { fontSize: 15, color: C.fg },
  muted: { fontSize: 13, color: C.muted },
  card: { backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  btn: { borderWidth: 1, borderColor: C.line, backgroundColor: C.card, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10, alignItems: 'center' },
  btnPrimary: { backgroundColor: C.accent, borderColor: C.accent },
  btnText: { fontSize: 15, color: C.fg, fontWeight: '500' },
  btnTextPrimary: { color: C.accentFg },
  big: { fontSize: 44, fontWeight: '700', color: C.fg, fontVariant: ['tabular-nums'] },
});
