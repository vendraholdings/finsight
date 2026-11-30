import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLedger } from '../context/LedgerContext';
import {
  categoryBreakdown,
  formatMoney,
  generateInsights,
  healthScore,
  last7Days,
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

function AnalyzingState() {
  const pulse = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.3, duration: 650, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return (
    <View style={styles.analyzing}>
      <Animated.Text style={[styles.analyzingEmoji, { opacity: pulse }]}>✦</Animated.Text>
      <Animated.Text style={[styles.analyzingText, { opacity: pulse }]}>
        Analyzing your ledger…
      </Animated.Text>
      <Text style={styles.analyzingSub}>insight engine · regression forecaster · health scoring</Text>
    </View>
  );
}

export default function InsightsScreen() {
  const navigation = useNavigation();
  const { transactions } = useLedger();
  const [ready, setReady] = useState(false);

  const data = useMemo(() => {
    const now = Date.now();
    return {
      totals: totals(transactions),
      score: healthScore(transactions, now),
      insights: generateInsights(transactions, now),
      cats: categoryBreakdown(transactions),
      week: last7Days(transactions, now),
      forecast: spendForecast(transactions, now),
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
          <Text style={styles.backText}>✕</Text>
        </TouchableOpacity>
        <View style={{ alignItems: 'center' }}>
          <Text style={styles.title}>AI Insights</Text>
          <Text style={styles.subtitle}>generated on-device · private</Text>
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
                  <Text style={[styles.scoreValue, { color: scoreColor }]}>
                    {data.score.score ?? '–'}
                  </Text>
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
                  <Text style={styles.insightEmoji}>{ins.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.insightTitle}>{ins.title}</Text>
                  <Text style={styles.insightBody}>{ins.body}</Text>
                </View>
              </View>
            </Reveal>
          ))}

          {data.cats.length > 0 && (
            <Reveal delay={150 + data.insights.length * 140}>
              <Text style={styles.sectionTitle}>Where It Goes</Text>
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
                      <View
                        style={[
                          styles.fill,
                          {
                            width: `${Math.max(3, c.share * 100)}%`,
                            backgroundColor: BAR_PALETTE[i % BAR_PALETTE.length],
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </Reveal>
          )}

          <Reveal delay={300 + data.insights.length * 140}>
            <Text style={styles.sectionTitle}>Last 7 Days</Text>
            <View style={styles.panel}>
              <View style={styles.chartRow}>
                {data.week.map((d, i) => (
                  <View key={`${d.label}-${i}`} style={styles.chartCol}>
                    <View style={styles.chartBarArea}>
                      <View
                        style={[
                          styles.chartBar,
                          {
                            height: d.amount > 0 ? Math.max(6, (d.amount / maxWeek) * 80) : 3,
                            backgroundColor: i === 6 ? colors.purple : colors.black,
                            opacity: d.amount > 0 ? 1 : 0.15,
                          },
                        ]}
                      />
                    </View>
                    <Text style={[styles.chartLabel, i === 6 && { color: colors.purple }]}>
                      {d.label}
                    </Text>
                  </View>
                ))}
              </View>
              <Text style={styles.chartCaption}>
                Daily spend · trend feeds the {formatMoney(data.forecast.next30)} 30-day forecast
              </Text>
            </View>
          </Reveal>

          <Reveal delay={450 + data.insights.length * 140}>
            <Text style={styles.footnote}>
              Insight engine: rule-based templates + least-squares regression, computed fully
              on-device. Educational prototype, not financial advice.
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
  analyzingEmoji: { color: colors.purple, fontSize: 40, marginBottom: spacing.md },
  analyzingText: { color: colors.text, fontSize: 17, fontWeight: '600' },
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
  insightEmoji: { fontSize: 18 },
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
