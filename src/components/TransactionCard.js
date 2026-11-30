import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { categoryIcon } from '../data/categories';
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
      <View style={styles.iconCircle}>
        <Ionicons
          name={categoryIcon(txn.category)}
          size={17}
          color={isIncome ? colors.green : colors.dim}
        />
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
      <Ionicons name="chevron-forward" size={16} color={colors.chevron} style={styles.chevron} />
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
  iconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  middle: { flex: 1, marginRight: 8 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600' },
  meta: { color: colors.dim, fontSize: 13, marginTop: 1 },
  amount: { fontSize: 16, fontWeight: '600', fontVariant: ['tabular-nums'] },
  chevron: { marginLeft: 8 },
});
