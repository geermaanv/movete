/** Exportar archivos (log, tablas, estado) con el menú de compartir de Android (Drive, mail, etc.). */
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { dayKey } from './dates';

export async function shareFile(base: string, ext: 'jsonl' | 'csv' | 'json' | 'txt', content: string): Promise<void> {
  const file = new File(Paths.cache, `movete-${base}-${dayKey(new Date())}.${ext}`);
  file.create({ overwrite: true });
  await file.write(content);
  const mimeType = ext === 'csv' ? 'text/csv' : ext === 'txt' ? 'text/plain' : 'application/json';
  await Sharing.shareAsync(file.uri, { mimeType, dialogTitle: `Exportar ${base}` });
}
