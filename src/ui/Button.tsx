import { Pressable, Text, ViewStyle } from 'react-native';
import { s } from './theme';

export function Button(props: { title: string; onPress: () => void; primary?: boolean; style?: ViewStyle; selected?: boolean }) {
  const primary = props.primary || props.selected;
  return (
    <Pressable
      onPress={props.onPress}
      style={({ pressed }) => [s.btn, primary && s.btnPrimary, props.style, pressed && { opacity: 0.7 }]}
    >
      <Text style={[s.btnText, primary && s.btnTextPrimary]}>{props.title}</Text>
    </Pressable>
  );
}
