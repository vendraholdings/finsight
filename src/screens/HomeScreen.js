import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Alert, Animated, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import FadeIn from '../components/FadeIn';
import TransactionCard from '../components/TransactionCard';
import { useLedger } from '../context/LedgerContext';
import { formatMoney, totals } from '../logic/insights';
import { cardShadow, colors, fonts, radius, spacing } from '../theme';

function dateHeading() {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const d = new Date();
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
}

/** Animated count-up money figure. */
function CountUpMoney({ value, style }) {
  const anim = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const id = anim.addListener(({ value: v }) => setDisplay(v));
    Animated.timing(anim, { toValue: value, duration: 900, useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [anim, value]);
  return (
    <Text style={style}>
      {value < 0 ? '−' : ''}
      {formatMoney(display)}
    </Text>
  );
}

export default function HomeScreen() {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { transactions, removeTransaction } = useLedger();
  const { income, expense, balance } = totals(transactions);
  const negative = balance < 0;

  const confirmDelete = (txn) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    Alert.alert('Delete Transaction?', `"${txn.name}" will be removed from your ledger.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => removeTransaction(txn.id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={transactions}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={[styles.listContent, { paddingBottom: 170 + insets.bottom }]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <FadeIn delay={0}>
              <View style={styles.header}>
                <Text style={styles.date}>VENDRA HOLDINGS · {dateHeading().toUpperCase()}</Text>
                <Text style={styles.titleBig}>FinSight</Text>
              </View>
            </FadeIn>

            <FadeIn delay={80}>
              <LinearGradient
                colors={['#2C3E50', '#101418']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[styles.balanceCard, cardShadow]}
              >
                <LinearGradient
                  colors={['rgba(176,141,87,0.38)', 'rgba(176,141,87,0.08)', 'rgba(139,44,58,0.20)']}
                  start={{ x: 0, y: 1 }}
                  end={{ x: 1, y: 0 }}
                  style={[StyleSheet.absoluteFill, { borderRadius: radius.xl }]}
                />
                <View style={styles.cardTopRow}>
                  <Text style={styles.cardBrand}>VH · FinSight</Text>
                  <Text style={styles.cardTag}>PERSONAL LEDGER</Text>
                </View>
                <Text style={styles.cardLabel}>Balance</Text>
                <CountUpMoney
                  value={balance}
                  style={[styles.cardBalance, negative && { color: '#E8B4BC' }]}
                />
                <View style={styles.cardBottomRow}>
                  <Text style={styles.cardIn}>↑ {formatMoney(income)} in</Text>
                  <Text style={styles.cardOut}>↓ {formatMoney(expense)} out</Text>
                </View>
              </LinearGradient>
            </FadeIn>

            <FadeIn delay={140}>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>Activity</Text>
                <Text style={styles.count}>{transactions.length}</Text>
              </View>
            </FadeIn>
          </>
        }
        renderItem={({ item, index }) => (
          <FadeIn delay={index < 8 ? 180 + index * 50 : 0}>
            <TransactionCard
              txn={item}
              isFirst={index === 0}
              isLast={index === transactions.length - 1}
              onPress={() => navigation.navigate('AddTransaction', { id: item.id })}
              onLongPress={() => confirmDelete(item)}
            />
          </FadeIn>
        )}
        ListEmptyComponent={
          <FadeIn delay={180}>
            <View style={styles.empty}>
              <Ionicons name="file-tray-outline" size={36} color={colors.faint} />
              <Text style={styles.emptyTitle}>No activity</Text>
              <Text style={styles.emptyBody}>Transactions you add will appear here.</Text>
            </View>
          </FadeIn>
        }
      />

      <BlurView
        intensity={55}
        tint="light"
        style={[styles.glassBar, { bottom: insets.bottom + 16 }]}
      >
        <TouchableOpacity
          style={styles.grayBtn}
          activeOpacity={0.7}
          onPress={() => {
            Haptics.selectionAsync();
            navigation.navigate('AddTransaction');
          }}
        >
          <Text style={styles.grayBtnText}>New Transaction</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.blackBtn}
          activeOpacity={0.8}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            navigation.navigate('Insights');
          }}
        >
          <Text style={styles.blackBtnText}>Run Analysis</Text>
        </TouchableOpacity>
      </BlurView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  listContent: { paddingHorizontal: spacing.md + 4 },
  header: { paddingTop: spacing.sm, paddingBottom: spacing.md },
  date: { color: colors.faint, fontSize: 11, fontWeight: '600', letterSpacing: 1.4 },
  titleBig: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '700',
    fontFamily: fonts.display,
    letterSpacing: 0.2,
    marginTop: 4,
  },
  balanceCard: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  cardBrand: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  cardTag: { color: '#DCC9A6', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  cardLabel: { color: 'rgba(255,255,255,0.6)', fontSize: 13, fontWeight: '500' },
  cardBalance: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  cardBottomRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  cardIn: { color: '#A9C9AA', fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
  cardOut: { color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm + 2,
  },
  sectionTitle: { color: colors.text, fontSize: 20, fontWeight: '700', fontFamily: fonts.display },
  count: {
    color: colors.dim,
    fontSize: 13,
    fontWeight: '600',
    backgroundColor: colors.grayFill,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  empty: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    alignItems: 'center',
    paddingVertical: spacing.xl + 8,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: '600', marginTop: spacing.md },
  emptyBody: {
    color: colors.dim,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  glassBar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    borderRadius: radius.xl - 4,
    overflow: 'hidden',
    padding: 10,
    gap: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(26,22,14,0.18)',
    backgroundColor: 'rgba(251,246,238,0.55)',
  },
  grayBtn: {
    backgroundColor: 'rgba(234,225,209,0.9)',
    borderRadius: radius.md,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grayBtnText: { color: colors.text, fontSize: 17, fontWeight: '600' },
  blackBtn: {
    backgroundColor: colors.black,
    borderRadius: radius.md,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  blackBtnText: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
});
