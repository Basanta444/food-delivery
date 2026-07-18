import { Star } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '@/lib/theme';

type Props = {
  rating: number;
  size?: number;
  showValue?: boolean;
  color?: string;
};

export function StarRating({ rating, size = 14, showValue = true, color }: Props) {
  const filled = color ?? colors.accent[400];
  return (
    <View style={styles.row}>
      <Star size={size} color={filled} fill={filled} strokeWidth={0} />
      {showValue && (
        <Text style={[styles.value, { fontSize: size - 2, color: color ?? colors.neutral[700] }]}>
          {rating.toFixed(1)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  value: { ...typography.caption },
});
