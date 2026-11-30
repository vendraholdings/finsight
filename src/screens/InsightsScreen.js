import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLedger } from '../context/LedgerContext';
import { cpfBreakdown } from '../logic/cpf';
import {
  categoryBreakdown,
  formatMoney,
  generateInsights,
  healthScore,
  last7Days,
  monthlyIncome,
  spendForecast,
  totals,
} from '../logic/insights';
import { cardShadow, colors, fonts, radius, spacing } from '../theme';

const TONE_COLORS = {
  good: colors.green,
  warn: colors.orange,
  bad: colors.red,
  info: colors.dim,
};

const TONE_SOFT = {
  good: 'rgba(91,127,92,0.14)',
  warn: 'rgba(176,122,42,0.14)',
  bad: 'rgba(139,44,58,0.12)',
  info: 'rgba(26,22,14,0.08)',
};

const BAR_PALETTE = [
  colors.black,
  colors.purple, // bronze
  colors.green,
  colors.orange,
  colors.red,
  colors.blue,
  colors.faint,
];

/** Fade+slide a card in after `delay` ms — gives the staggered "AI generating" feel. */
function Reveal({ delay = 0, children }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 420, delay, useNativeDriver: true }).start();
  }, [anim, delay]);
  return (
    <Animated.View
      style={{
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

/** Animated 0→n score counter. */
function CountUp({ value, style }) {
  const anim = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const id = anim.addListener(({ value: v }) => setDisplay(Math.round(v)));
    Animated.timing(anim, { toValue: value, duration: 900, useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [anim, value]);
  return <Text style={style}>{display}</Text>;
}

/** Horizontal bar that grows to its share on mount. */
function GrowBar({ pct, color }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 700, useNativeDriver: false }).start();
  }, [anim]);
  return (
    <Animated.View
      style={[
        styles.fill,
        {
          backgroundColor: color,
          width: anim.interpolate({
            inputRange: [0, 1],
            outputRange: ['0%', `${Math.max(3, pct)}%`],
          }),
        },
      ]}
    />
  );
}

/** Vertical chart bar that grows to its height on mount. */
function GrowCol({ h, color, faded }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: h, duration: 700, useNativeDriver: false }).start();
  }, [anim, h]);
  return (
    <Animated.View
      style={[styles.chartBar, { height: anim, backgroundColor: color, opacity: faded ? 0.15 : 1 }]}
    />
  );
}

function AnalyzingState() {
  return (
    <View style={styles.analyzing}>
      <ActivityIndicator size="small" color={colors.text} />
      <Text style={styles.analyzingText}>Running analysis</Text>
      <Text style={styles.analyzingSub}>Computed locally on this device</Text>
    </View>
  );
}

export default function InsightsScreen() {
  const navigation = useNavigation();
  const { transactions } = useLedger();
  const [ready, setReady] = useState(false);

  const data = useMemo(() => {
    const now = Date.now();
    const income30 = monthlyIncome(transactions, now);
    return {
      totals: totals(transactions),
      score: healthScore(transactions, now),
      insights: generateInsights(transactions, now),
      cats: categoryBreakdown(transactions),
      week: last7Days(transactions, now),
      forecast: spendForecast(transactions, now),
      income30,
      cpf: cpfBreakdown(income30),
    };
  }, [transactions]);

  useEffect(() => {
    const t = setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setReady(true);
    }, 1400);
    return () => clearTimeout(t);
  }, []);

  const maxWeek = Math.max(1, ...data.week.map((d) => d.amount));
  const scoreColor = TONE_COLORS[data.score.tone];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="close" size={18} color={colors.dim} />
        </TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.title}>Analysis</Text>
          <Text style={styles.subtitle}>Computed on-device</Text>
        </View>
        <View style={styles.backBtn} />
      </View>

      {!ready ? (
        <AnalyzingState />
      ) : (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Reveal delay={0}>
            <View style={[styles.scoreCard, cardShadow]}>
              <View style={{ flex: 1 }}>
                <Text style={styles.scoreLabel}>FINANCIAL HEALTH</Text>
                <View style={styles.scoreRow}>
                  {data.score.score === null ? (
                    <Text style={[styles.scoreValue, { color: scoreColor }]}>–</Text>
                  ) : (
                    <CountUp value={data.score.score} style={[styles.scoreValue, { color: scoreColor }]} />
                  )}
                  <Text style={styles.scoreOutOf}>/100</Text>
                </View>
              </View>
              <View style={[styles.gradeChip, { backgroundColor: TONE_SOFT[data.score.tone] }]}>
                <Text style={[styles.gradeText, { color: scoreColor }]}>{data.score.label}</Text>
              </View>
            </View>
          </Reveal>

          {data.insights.map((ins, i) => (
            <Reveal key={ins.title} delay={150 + i * 140}>
              <View style={styles.insightCard}>
                <View style={[styles.insightIcon, { backgroundColor: TONE_SOFT[ins.tone] }]}>
                  <Ionicons name={ins.icon} size={17} color={TONE_COLORS[ins.tone]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.insightTitle}>{ins.title}</Text>
                  <Text style={styles.insightBody}>{ins.body}</Text>
                </View>
              </View>
            </Reveal>
          ))}

          {data.cpf.wage > 0 && (
            <Reveal delay={150 + data.insights.length * 140}>
              <Text style={styles.sectionTitle}>CPF Projection</Text>
              <View style={styles.panel}>
                <View style={styles.cpfRow}>
                  <Text style={styles.cpfLabel}>Monthly income rate</Text>
                  <Text style={styles.cpfValue}>{formatMoney(data.income30)}</Text>
                </View>
                {data.income30 > data.cpf.wage && (
                  <View style={styles.cpfRow}>
                    <Text style={styles.cpfLabel}>CPF wage (capped at $8,000)</Text>
                    <Text style={styles.cpfValue}>{formatMoney(data.cpf.wage)}</Text>
                  </View>
                )}
                <View style={styles.cpfRow}>
                  <Text style={styles.cpfLabel}>Employee contribution (20%)</Text>
                  <Text style={[styles.cpfValue, { color: colors.red }]}>
                    −{formatMoney(data.cpf.employee)}
                  </Text>
                </View>
                <View style={styles.cpfRow}>
                  <Text style={styles.cpfLabel}>Employer contribution (17%)</Text>
                  <Text style={[styles.cpfValue, { color: colors.green }]}>
                    +{formatMoney(data.cpf.employer)}
                  </Text>
                </View>
                <View style={styles.cpfRow}>
                  <Text style={styles.cpfLabel}>Take-home</Text>
                  <Text style={styles.cpfValue}>{formatMoney(data.cpf.takeHome)}</Text>
                </View>
                <View style={styles.cpfDivider} />
                <View style={styles.cpfBar}>
                  <View style={{ flex: 0.6217, backgroundColor: colors.purple }} />
                  <View style={{ flex: 0.1621, backgroundColor: colors.blue }} />
                  <View style={{ flex: 0.2162, backgroundColor: colors.green }} />
                </View>
                <View style={styles.cpfRow}>
                  <View style={[styles.dot, { backgroundColor: colors.purple }]} />
                  <Text style={styles.cpfLabel}>Ordinary Account</Text>
                  <Text style={styles.cpfValue}>{formatMoney(data.cpf.oa)}</Text>
                </View>
                <View style={styles.cpfRow}>
                  <View style={[styles.dot, { backgroundColor: colors.blue }]} />
                  <Text style={styles.cpfLabel}>Special Account</Text>
                  <Text style={styles.cpfValue}>{formatMoney(data.cpf.sa)}</Text>
                </View>
                <View style={styles.cpfRow}>
                  <View style={[styles.dot, { backgroundColor: colors.green }]} />
                  <Text style={styles.cpfLabel}>MediSave Account</Text>
                  <Text style={styles.cpfValue}>{formatMoney(data.cpf.ma)}</Text>
                </View>
                <Text style={styles.chartCaption}>
                  Assumes age 35 or below, Ordinary Wages, 2026 rates ($8,000 monthly ceiling).
                  Logged income treated as gross.
                </Text>
              </View>
            </Reveal>
          )}

          {data.cats.length > 0 && (
            <Reveal delay={300 + data.insights.length * 140}>
              <Text style={styles.sectionTitle}>Allocation</Text>
              <View style={styles.panel}>
                {data.cats.map((c, i) => (
                  <View key={c.category} style={styles.catRow}>
                    <View style={styles.catTop}>
                      <Text style={styles.catName}>{c.category}</Text>
                      <Text style={styles.catAmount}>
                        {formatMoney(c.amount)} · {Math.round(c.share * 100)}%
                      </Text>
                    </View>
                    <View style={styles.track}>
                      <GrowBar pct={c.share * 100} color={BAR_PALETTE[i % BAR_PALETTE.length]} />
                    </View>
                  </View>
                ))}
              </View>
            </Reveal>
          )}

          <Reveal delay={450 + data.insights.length * 140}>
            <Text style={styles.sectionTitle}>Last 7 Days</Text>
            <View style={styles.panel}>
              <View style={styles.chartRow}>
                {data.week.map((d, i) => (
                  <View key={`${d.label}-${i}`} style={styles.chartCol}>
                    <View style={styles.chartBarArea}>
                      <GrowCol
                        h={d.amount > 0 ? Math.max(6, (d.amount / maxWeek) * 80) : 3}
                        color={i === 6 ? colors.purple : colors.black}
                        faded={d.amount <= 0}
                      />
                    </View>
                    <Text style={[styles.chartLabel, i === 6 && { color: colors.purple }]}>
                      {d.label}
                    </Text>
                  </View>
                ))}
              </View>
              <Text style={styles.chartCaption}>
                Daily spending. The trend drives the 30-day projection.
              </Text>
            </View>
          </Reveal>

          <Reveal delay={600 + data.insights.length * 140}>
            <Text style={styles.footnote}>
              Rule-based analysis with least-squares regression, computed on-device. Not financial
              advice.
            </Text>
          </Reveal>
        </ScrollView>
      )}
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
  subtitle: { color: colors.faint, fontSize: 11, marginTop: 1 },
  analyzing: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 80 },
  analyzingText: { color: colors.text, fontSize: 17, fontWeight: '600', marginTop: spacing.md },
  analyzingSub: { color: colors.faint, fontSize: 12, marginTop: spacing.sm },
  content: { paddingHorizontal: spacing.md + 4, paddingBottom: spacing.xl },
  scoreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.md,
  },
  scoreLabel: { color: colors.dim, fontSize: 11, fontWeight: '600', letterSpacing: 1.5 },
  scoreRow: { flexDirection: 'row', alignItems: 'flex-end', marginTop: 4 },
  scoreValue: { fontSize: 48, fontWeight: '700', letterSpacing: -1, lineHeight: 52 },
  scoreOutOf: { color: colors.faint, fontSize: 16, fontWeight: '600', marginBottom: 8, marginLeft: 4 },
  gradeChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill },
  gradeText: { fontSize: 14, fontWeight: '700' },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: 10,
  },
  insightIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  insightTitle: { color: colors.text, fontSize: 15, fontWeight: '600' },
  insightBody: { color: colors.dim, fontSize: 13, lineHeight: 19, marginTop: 2 },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    fontFamily: fonts.display,
    marginTop: spacing.md,
    marginBottom: spacing.sm + 2,
  },
  panel: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  cpfRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cpfLabel: { color: colors.dim, fontSize: 13, flex: 1 },
  cpfValue: { color: colors.text, fontSize: 13, fontWeight: '600', fontVariant: ['tabular-nums'] },
  cpfDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.separator,
    marginVertical: 10,
  },
  cpfBar: {
    flexDirection: 'row',
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
    marginBottom: 12,
  },
  dot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  catRow: { marginBottom: spacing.md - 2 },
  catTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  catName: { color: colors.text, fontSize: 14, fontWeight: '600' },
  catAmount: { color: colors.dim, fontSize: 13, fontVariant: ['tabular-nums'] },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.pill },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 104,
  },
  chartCol: { flex: 1, alignItems: 'center' },
  chartBarArea: { height: 84, justifyContent: 'flex-end' },
  chartBar: { width: 16, borderRadius: 6 },
  chartLabel: { color: colors.faint, fontSize: 10, marginTop: 6, fontWeight: '600' },
  chartCaption: {
    color: colors.faint,
    fontSize: 11,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  footnote: {
    color: colors.faint,
    fontSize: 11,
    lineHeight: 16,
    textAlign: 'center',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
  },
});
