import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { categoryEmoji } from '../data/categories';
import { dateLabel, formatMoney } from '../logic/insights';
import { colors, radius } from '../theme';

export default function TransactionCard({ txn, onPress, onLongPress, isFirst, isLast }) {
  const isIncome = txn.type === 'income';
  return (
    <TouchableOpacity
      style={[
        styles.row,
        isFirst && styles.first,
        isLast && styles.last,
        !isLast && styles.separated,
      ]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.6}
    >
      <View style={styles.emojiCircle}>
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
      <Text style={[styles.amount, { color: isIncome ? colors.green : colors.text }]}>
        {isIncome ? '+' : '−'}
        {formatMoney(txn.amount)}
      </Text>
      <Text style={styles.chevron}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  first: {
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  last: {
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  separated: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.separator,
  },
  emojiCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  emoji: { fontSize: 18 },
  middle: { flex: 1, marginRight: 8 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.dim, fontSize: 13, marginTop: 1 },
  amount: { fontSize: 16, fontWeight: '600', fontVariant: ['tabular-nums'] },
  chevron: { color: colors.chevron, fontSize: 20, marginLeft: 8, marginTop: -2 },
});
