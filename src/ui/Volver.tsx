import { Pressable, Text } from 'react-native';

/** Botón "‹ Volver" igual en todas las pantallas de la 2.0 (el del prototipo: pastilla blanca). */
export function Volver({ onPress, etiqueta = 'Volver' }: { onPress: () => void; etiqueta?: string }) {
  return (
    <Pressable onPress={onPress} accessibilityLabel={etiqueta} style={{ alignSelf: 'flex-start', backgroundColor: '#ffffff', borderRadius: 12, paddingVertical: 8, paddingHorizontal: 14 }}>
      <Text style={{ fontSize: 15, fontWeight: '600', color: '#1d1d1b' }}>‹ Volver</Text>
    </Pressable>
  );
}
