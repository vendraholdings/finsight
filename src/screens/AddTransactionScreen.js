import { useNavigation, useRoute } from '@react-navigation/native';
import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLedger } from '../context/LedgerContext';
import { DATE_CHOICES, EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/categories';
import { colors, radius, spacing } from '../theme';

const DAY = 864e5;

export default function AddTransactionScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { transactions, addTransaction, updateTransaction, removeTransaction } = useLedger();

  const editing = transactions.find((t) => t.id === route.params?.id);

  const [type, setType] = useState(editing ? editing.type : 'expense');
  const [name, setName] = useState(editing ? editing.name : '');
  const [amount, setAmount] = useState(editing ? String(editing.amount) : '');
  const [category, setCategory] = useState(editing ? editing.category : 'Food');
  // null = keep the transaction's original time (edit mode default)
  const [daysAgo, setDaysAgo] = useState(editing ? null : 0);

  const cats = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const switchType = (next) => {
    if (next === type) return;
    setType(next);
    const list = next === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!list.some((c) => c.name === category)) setCategory(list[0].name);
  };

  const save = () => {
    const value = parseFloat(amount.replace(',', '.'));
    if (!name.trim()) {
      Alert.alert('Missing name', 'Give this transaction a name.');
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      Alert.alert('Invalid amount', 'Enter an amount greater than 0.');
      return;
    }
    const payload = {
      type,
      name: name.trim(),
      amount: Math.round(value * 100) / 100,
      category,
    };
    if (editing) {
      updateTransaction(
        editing.id,
        daysAgo === null ? payload : { ...payload, timestamp: Date.now() - daysAgo * DAY }
      );
    } else {
      addTransaction({ ...payload, timestamp: Date.now() - daysAgo * DAY });
    }
    navigation.goBack();
  };

  const confirmDelete = () => {
    Alert.alert('Delete transaction?', `"${editing.name}" will be removed from your ledger.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          removeTransaction(editing.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{editing ? 'Edit transaction' : 'Add transaction'}</Text>
          <View style={styles.backBtn} />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.segment}>
            {['expense', 'income'].map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.segmentBtn, type === t && styles.segmentBtnActive]}
                onPress={() => switchType(t)}
              >
                <Text style={[styles.segmentText, type === t && styles.segmentTextActive]}>
                  {t === 'expense' ? '− Expense' : '+ Income'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.amountRow}>
            <Text style={styles.currency}>$</Text>
            <TextInput
              style={styles.amountInput}
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              placeholderTextColor={colors.faint}
              keyboardType="decimal-pad"
              maxLength={9}
            />
          </View>

          <Text style={styles.label}>Name</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder={type === 'expense' ? 'e.g. Chicken rice' : 'e.g. Part-time pay'}
            placeholderTextColor={colors.faint}
            maxLength={40}
          />

          <Text style={styles.label}>Category</Text>
          <View style={styles.chipWrap}>
            {cats.map((c) => {
              const active = category === c.name;
              return (
                <TouchableOpacity
                  key={c.name}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setCategory(c.name)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {c.emoji} {c.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>When</Text>
          <View style={styles.chipWrap}>
            {editing && (
              <TouchableOpacity
                style={[styles.chip, daysAgo === null && styles.chipActive]}
                onPress={() => setDaysAgo(null)}
              >
                <Text style={[styles.chipText, daysAgo === null && styles.chipTextActive]}>
                  🕰️ Keep time
                </Text>
              </TouchableOpacity>
            )}
            {DATE_CHOICES.map((d) => {
              const active = daysAgo === d.daysAgo;
              return (
                <TouchableOpacity
                  key={d.label}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setDaysAgo(d.daysAgo)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{d.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.saveBtn} activeOpacity={0.8} onPress={save}>
            <Text style={styles.saveText}>{editing ? 'Save changes' : 'Add to ledger'}</Text>
          </TouchableOpacity>

          {editing && (
            <TouchableOpacity style={styles.deleteBtn} activeOpacity={0.8} onPress={confirmDelete}>
              <Text style={styles.deleteText}>Delete transaction</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { color: colors.text, fontSize: 22 },
  title: { color: colors.text, fontSize: 17, fontWeight: '800' },
  content: { paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 4,
    marginTop: spacing.sm,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.md - 4,
    alignItems: 'center',
  },
  segmentBtnActive: { backgroundColor: colors.accent },
  segmentText: { color: colors.dim, fontSize: 14, fontWeight: '700' },
  segmentTextActive: { color: '#1A1304' },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  currency: { color: colors.dim, fontSize: 30, fontWeight: '700', marginRight: 6 },
  amountInput: {
    color: colors.text,
    fontSize: 44,
    fontWeight: '800',
    minWidth: 120,
    textAlign: 'center',
    paddingVertical: 4,
  },
  label: {
    color: colors.dim,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.md,
    color: colors.text,
    fontSize: 15,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: colors.accentSoft, borderColor: colors.accent },
  chipText: { color: colors.dim, fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: colors.accent },
  saveBtn: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  saveText: { color: '#1A1304', fontSize: 15, fontWeight: '800' },
  deleteBtn: {
    borderWidth: 1.5,
    borderColor: colors.red,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: spacing.sm + 2,
  },
  deleteText: { color: colors.red, fontSize: 15, fontWeight: '700' },
});
