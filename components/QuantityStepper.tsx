import { Minus, Plus } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, typography } from '@/lib/theme';

type Props = {
  quantity: number;
  onIncrement: () => void;
  onDecrement: () => void;
  size?: 'sm' | 'md';
};

export function QuantityStepper({ quantity, onIncrement, onDecrement, size = 'md' }: Props) {
  const dim = size === 'sm' ? 26 : 32;

  if (quantity === 0) {
    return (
      <Pressable
        style={({ pressed }) => [styles.addButton, { width: dim, height: dim, borderRadius: dim / 2 }, pressed && styles.pressed]}
        onPress={onIncrement}
      >
        <Plus size={18} color={colors.neutral[0]} strokeWidth={2.5} />
      </Pressable>
    );
  }

  return (
    <View style={[styles.stepper, { height: dim, borderRadius: dim / 2 }]}>
      <Pressable
        style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}
        onPress={onDecrement}
      >
        <Minus size={16} color={colors.neutral[0]} strokeWidth={2.5} />
      </Pressable>
      <Text style={styles.count}>{quantity}</Text>
      <Pressable
        style={({ pressed }) => [styles.stepButton, pressed && styles.pressed]}
        onPress={onIncrement}
      >
        <Plus size={16} color={colors.neutral[0]} strokeWidth={2.5} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  addButton: {
    backgroundColor: colors.primary[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.primary[500],
    paddingHorizontal: 4,
  },
  stepButton: {
    width: 28,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  count: {
    ...typography.label,
    color: colors.neutral[0],
    minWidth: 18,
    textAlign: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
