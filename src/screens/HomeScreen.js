import { useNavigation } from '@react-navigation/native';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import TransactionCard from '../components/TransactionCard';
import { useLedger } from '../context/LedgerContext';
import { formatMoney, totals } from '../logic/insights';
import { colors, radius, spacing } from '../theme';

export default function HomeScreen() {
  const navigation = useNavigation();
  const { transactions, removeTransaction } = useLedger();
  const { income, expense, balance } = totals(transactions);
  const negative = balance < 0;

  const confirmDelete = (txn) => {
    Alert.alert('Delete transaction?', `"${txn.name}" will be removed from your ledger.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeTransaction(txn.id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.brand}>FINSIGHT ✦ AI LEDGER</Text>
        <Text style={styles.balanceLabel}>Current balance</Text>
        <Text style={[styles.balance, negative && { color: colors.red }]}>
          {negative ? '−' : ''}
          {formatMoney(balance)}
        </Text>
        <View style={styles.pillRow}>
          <View style={[styles.pill, { backgroundColor: colors.tealSoft }]}>
            <Text style={[styles.pillText, { color: colors.teal }]}>↑ In {formatMoney(income)}</Text>
          </View>
          <View style={[styles.pill, { backgroundColor: colors.redSoft }]}>
            <Text style={[styles.pillText, { color: colors.red }]}>↓ Out {formatMoney(expense)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.sectionTitle}>Transactions</Text>
        <Text style={styles.count}>{transactions.length}</Text>
      </View>

      <FlatList
        data={transactions}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TransactionCard
            txn={item}
            onPress={() => navigation.navigate('AddTransaction', { id: item.id })}
            onLongPress={() => confirmDelete(item)}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🫙</Text>
            <Text style={styles.emptyTitle}>Your ledger is empty</Text>
            <Text style={styles.emptyBody}>
              Add your first transaction and the AI will start finding patterns.
            </Text>
          </View>
        }
      />

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.secondaryBtn}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('AddTransaction')}
        >
          <Text style={styles.secondaryBtnText}>+ Add transaction</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.primaryBtn}
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Insights')}
        >
          <Text style={styles.primaryBtnText}>✦ Generate AI insights</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  brand: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2.5,
    marginBottom: spacing.lg,
  },
  balanceLabel: { color: colors.dim, fontSize: 13, marginBottom: 4 },
  balance: {
    color: colors.text,
    fontSize: 44,
    fontWeight: '800',
    letterSpacing: -1,
    fontVariant: ['tabular-nums'],
  },
  pillRow: { flexDirection: 'row', marginTop: spacing.md, gap: spacing.sm },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  pillText: { fontSize: 12, fontWeight: '700' },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  count: {
    color: colors.dim,
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
  empty: { alignItems: 'center', paddingTop: spacing.xl * 2 },
  emptyEmoji: { fontSize: 44, marginBottom: spacing.md },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '800' },
  emptyBody: {
    color: colors.dim,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: spacing.xl,
    lineHeight: 19,
  },
  footer: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    gap: spacing.sm + 2,
  },
  secondaryBtn: {
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: 15,
    alignItems: 'center',
  },
  secondaryBtnText: { color: colors.text, fontSize: 15, fontWeight: '700' },
  primaryBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: colors.accent,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  primaryBtnText: { color: '#1A1304', fontSize: 15, fontWeight: '800' },
});
