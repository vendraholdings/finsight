import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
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
    Haptics.selectionAsync();
    setType(next);
    const list = next === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!list.some((c) => c.name === category)) setCategory(list[0].name);
  };

  const save = () => {
    const value = parseFloat(amount.replace(',', '.'));
    if (!name.trim()) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Missing Name', 'Give this transaction a name.');
      return;
    }
    if (!Number.isFinite(value) || value <= 0) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert('Invalid Amount', 'Enter an amount greater than 0.');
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
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    navigation.goBack();
  };

  const confirmDelete = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert('Delete Transaction?', `"${editing.name}" will be removed from your ledger.`, [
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

  const selectChip = (setter, value) => {
    Haptics.selectionAsync();
    setter(value);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Ionicons name="close" size={18} color={colors.dim} />
          </TouchableOpacity>
          <Text style={styles.title}>{editing ? 'Edit Transaction' : 'Add Transaction'}</Text>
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
                activeOpacity={0.8}
              >
                <Text style={[styles.segmentText, type === t && styles.segmentTextActive]}>
                  {t === 'expense' ? 'Expense' : 'Income'}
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
              placeholderTextColor={colors.chevron}
              keyboardType="decimal-pad"
              maxLength={9}
            />
          </View>

          <Text style={styles.label}>NAME</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder={type === 'expense' ? 'e.g. Chicken rice' : 'e.g. Part-time pay'}
            placeholderTextColor={colors.chevron}
            maxLength={40}
          />

          <Text style={styles.label}>CATEGORY</Text>
          <View style={styles.chipWrap}>
            {cats.map((c) => {
              const active = category === c.name;
              return (
                <TouchableOpacity
                  key={c.name}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => selectChip(setCategory, c.name)}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name={c.icon}
                    size={14}
                    color={active ? colors.card : colors.dim}
                  />
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>WHEN</Text>
          <View style={styles.chipWrap}>
            {editing && (
              <TouchableOpacity
                style={[styles.chip, daysAgo === null && styles.chipActive]}
                onPress={() => selectChip(setDaysAgo, null)}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipText, daysAgo === null && styles.chipTextActive]}>
                  Original date
                </Text>
              </TouchableOpacity>
            )}
            {DATE_CHOICES.map((d) => {
              const active = daysAgo === d.daysAgo;
              return (
                <TouchableOpacity
                  key={d.label}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => selectChip(setDaysAgo, d.daysAgo)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{d.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity style={styles.saveBtn} activeOpacity={0.8} onPress={save}>
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>

          {editing && (
            <TouchableOpacity style={styles.deleteBtn} activeOpacity={0.7} onPress={confirmDelete}>
              <Text style={styles.deleteText}>Delete Transaction</Text>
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
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.grayFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: { color: colors.dim, fontSize: 15, fontWeight: '700' },
  title: { color: colors.text, fontSize: 17, fontWeight: '600' },
  content: { paddingHorizontal: spacing.md + 4, paddingBottom: spacing.xl },
  segment: {
    flexDirection: 'row',
    backgroundColor: colors.grayFill,
    borderRadius: radius.sm,
    padding: 2,
    marginTop: spacing.sm,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: radius.sm - 2,
    alignItems: 'center',
  },
  segmentBtnActive: {
    backgroundColor: colors.card,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  segmentText: { color: colors.dim, fontSize: 14, fontWeight: '600' },
  segmentTextActive: { color: colors.text },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  currency: { color: colors.dim, fontSize: 30, fontWeight: '600', marginRight: 6 },
  amountInput: {
    color: colors.text,
    fontSize: 44,
    fontWeight: '700',
    minWidth: 120,
    textAlign: 'center',
    paddingVertical: 4,
    fontVariant: ['tabular-nums'],
  },
  label: {
    color: colors.dim,
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.4,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
    marginLeft: 2,
  },
  input: {
    backgroundColor: colors.card,
    borderRadius: radius.md - 2,
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: 13,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.separator,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  chipActive: { backgroundColor: colors.black, borderColor: colors.black },
  chipText: { color: colors.text, fontSize: 14, fontWeight: '500' },
  chipTextActive: { color: '#FFFFFF', fontWeight: '600' },
  saveBtn: {
    backgroundColor: colors.black,
    borderRadius: radius.md,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  saveText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
  deleteBtn: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  deleteText: { color: colors.red, fontSize: 17, fontWeight: '600' },
});
