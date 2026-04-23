import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { colors } from '../../core/theme/colors';
import { PostSetSummary } from './types';
import { computeViolationBreakdown, formatTempo } from './violationSummary';
import { fetchImprovementTip } from './aiImprovementTip';
import { ScoreRing } from './components/ScoreRing';
import { StatCard } from './components/StatCard';
import { ViolationRow } from './components/ViolationRow';
import { KeyImprovementCard } from './components/KeyImprovementCard';

interface Props {
  summary: PostSetSummary;
  onClose: () => void;
  onNextSet: () => void;
}

export function PostSetScreen({ summary, onClose, onNextSet }: Props) {
  const insets = useSafeAreaInsets();
  const [tip, setTip] = useState<string | null>(null);

  const breakdown = useMemo(
    () => computeViolationBreakdown(summary.allViolations, summary.repCount),
    [summary.allViolations, summary.repCount],
  );

  const tempoStr = useMemo(() => formatTempo(summary.repTimings), [summary.repTimings]);

  // Pin values into refs so the async effect closure is stable
  const breakdownRef = useRef(breakdown);
  const scoreRef = useRef(summary.formScore);

  useEffect(() => {
    let cancelled = false;
    fetchImprovementTip(breakdownRef.current, scoreRef.current)
      .then((t) => { if (!cancelled) setTip(t); })
      .catch(() => { if (!cancelled) setTip(null); });
    return () => { cancelled = true; };
  }, []); // breakdown and score are stable via refs

  const depthStr = summary.avgDepthDeg !== null
    ? `${Math.round(summary.avgDepthDeg)}°`
    : '—';
  const depthSub = summary.avgDepthDeg !== null && summary.avgDepthDeg < 90
    ? 'below parallel'
    : summary.avgDepthDeg !== null
    ? 'above parallel'
    : 'no data';

  const setTag = [
    `SET ${summary.setNumber}`,
    summary.exerciseLabel.toUpperCase(),
    summary.weightLbs !== null ? `${summary.weightLbs} LB` : null,
  ]
    .filter((x): x is string => x !== null)
    .join(' · ');

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      <StatusBar style="light" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn} hitSlop={12}>
          <Text style={styles.closeX}>✕</Text>
          <Text style={styles.closeLabel}>CLOSE</Text>
        </TouchableOpacity>
        <View style={styles.setTag}>
          <Text style={styles.setTagText}>{setTag}</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Set complete label + headline */}
        <Text style={styles.eyebrow}>SET COMPLETE</Text>
        <Text style={styles.headline}>{summary.headline}</Text>

        {/* Score ring */}
        <View style={styles.ringWrap}>
          <ScoreRing score={summary.formScore} />
        </View>

        {/* Stats row */}
        <View style={styles.statsRow}>
          <StatCard
            label="REPS"
            value={String(summary.repCount)}
            sub={summary.formScore >= 75 ? 'clean' : 'recorded'}
          />
          <View style={styles.statGap} />
          <StatCard
            label="TEMPO"
            value={tempoStr}
            sub="±0.2s"
          />
          <View style={styles.statGap} />
          <StatCard
            label="AVG DEPTH"
            value={depthStr}
            sub={depthSub}
          />
        </View>

        {/* Violation breakdown */}
        {breakdown.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>BREAKDOWN</Text>
            <View style={styles.breakdownCard}>
              {breakdown.map((item, idx) => (
                <ViolationRow
                  key={item.kind}
                  item={item}
                  isLast={idx === breakdown.length - 1}
                />
              ))}
            </View>
          </View>
        )}

        {/* AI improvement tip */}
        <KeyImprovementCard tip={tip} />
      </ScrollView>

      {/* Bottom action */}
      <View style={[styles.actions, { paddingBottom: insets.bottom + 12 }]}>
        <TouchableOpacity style={styles.nextSetBtn} onPress={onNextSet} activeOpacity={0.85}>
          <Text style={styles.nextSetLabel}>NEXT SET</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  closeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 6,
  },
  closeX: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  closeLabel: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  setTag: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  setTagText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  eyebrow: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
    textAlign: 'center',
    marginBottom: 8,
  },
  headline: {
    color: colors.text,
    fontSize: 34,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  ringWrap: {
    alignItems: 'center',
    marginVertical: 20,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 28,
  },
  statGap: {
    width: 10,
  },
  section: {
    marginBottom: 8,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginBottom: 10,
  },
  breakdownCard: {
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    paddingHorizontal: 18,
    paddingVertical: 4,
  },
  actions: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.08)',
  },
  nextSetBtn: {
    backgroundColor: colors.accent,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
  },
  nextSetLabel: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
});
