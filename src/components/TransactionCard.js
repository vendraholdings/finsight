import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { categoryEmoji } from '../data/categories';
import { dateLabel, formatMoney } from '../logic/insights';
import { colors, radius, spacing } from '../theme';

export default function TransactionCard({ txn, onPress, onLongPress }) {
  const isIncome = txn.type === 'income';
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.7}
    >
      <View style={styles.emojiBox}>
        <Text style={styles.emoji}>{categoryEmoji(txn.category)}</Text>
      </View>
      <View style={styles.middle}>
        <Text style={styles.name} numberOfLines={1}>
          {txn.name}
        </Text>
        <Text style={styles.meta}>
          {txn.category} · {dateLabel(txn.timestamp)}
        </Text>
      </View>
      <Text style={[styles.amount, { color: isIncome ? colors.teal : colors.red }]}>
        {isIncome ? '+' : '−'}
        {formatMoney(txn.amount)}
      </Text>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    paddingVertical: 12,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.sm + 2,
  },
  emojiBox: {
    width: 42,
    height: 42,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md - 4,
  },
  emoji: { fontSize: 20 },
  middle: { flex: 1, marginRight: spacing.sm },
  name: { color: colors.text, fontSize: 15, fontWeight: '700' },
  meta: { color: colors.dim, fontSize: 12, marginTop: 2 },
  amount: { fontSize: 15, fontWeight: '800', fontVariant: ['tabular-nums'] },
  chevron: { color: colors.faint, fontSize: 22, marginLeft: spacing.sm, marginTop: -2 },
});
