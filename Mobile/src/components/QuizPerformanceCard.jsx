import React, { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { TrendingUp, Trophy } from "lucide-react-native";
import api from "../api/axios";
import { COLORS, FONTS, RADIUS, SHADOWS, fs } from "../constants/theme";

// 1-to-1 match of Frontend/src/Components/dashboard/student/QuizPerformanceCard.jsx
export default function QuizPerformanceCard({ refreshTrigger = 0 }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api
      .get("/api/quiz/stats")
      .then((res) => {
        if (active) setStats(res.data?.stats || null);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [refreshTrigger]);

  const total = stats?.totalQuizzes || 0;
  const completed = stats?.completedQuizzes || 0;
  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.titleWrap}>
          <View style={styles.iconCircle}>
            <Trophy size={16} color={COLORS.violet} />
          </View>
          <Text style={styles.title}>Quiz Performance</Text>
        </View>
        {!loading && total > 0 ? (
          <View style={styles.pctBadge}>
            <Text style={styles.pctText}>{completionPct}% completed</Text>
          </View>
        ) : null}
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.violet} style={{ marginVertical: 18 }} />
      ) : total === 0 ? (
        <Text style={styles.emptyText}>
          Take your first AI quiz to unlock your performance stats!
        </Text>
      ) : (
        <>
          <View style={styles.progressSection}>
            <View style={styles.progressLabels}>
              <Text style={styles.progressLabel}>Completion Rate</Text>
              <Text style={styles.progressCount}>
                {completed} / {total} quizzes
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${completionPct}%` }]} />
            </View>
          </View>

          <View style={styles.miniGrid}>
            <View style={styles.miniCard}>
              <Text style={[styles.miniLabel, { color: COLORS.mint }]} numberOfLines={1}>
                Completed
              </Text>
              <Text style={styles.miniValue}>{completed}</Text>
            </View>

            <View style={styles.miniCard}>
              <View style={styles.miniLabelRow}>
                <TrendingUp size={13} color={COLORS.violet} />
                <Text style={[styles.miniLabel, { color: COLORS.violet }]} numberOfLines={1}>
                  Avg Score
                </Text>
              </View>
              <Text style={styles.miniValue}>{stats?.averageScore ?? 0}</Text>
            </View>

            <View style={styles.miniCard}>
              <View style={styles.miniLabelRow}>
                <Trophy size={13} color={COLORS.coral} />
                <Text style={[styles.miniLabel, { color: COLORS.coral }]} numberOfLines={1}>
                  Best
                </Text>
              </View>
              <Text style={styles.miniValue}>{stats?.highestScore ?? 0}</Text>
            </View>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginTop: 18,
    ...SHADOWS.xs,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 16,
  },
  titleWrap: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  iconCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontFamily: FONTS.display, fontSize: fs(16), color: COLORS.ink, flexShrink: 1 },
  pctBadge: {
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  pctText: { fontFamily: FONTS.sansSemi, fontSize: fs(11.5), color: COLORS.violet },
  emptyText: { fontFamily: FONTS.sans, fontSize: fs(13), color: COLORS.inkSoft, paddingVertical: 8 },
  progressSection: { marginBottom: 14 },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  progressLabel: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft },
  progressCount: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.ink },
  progressTrack: {
    width: "100%",
    height: 8,
    backgroundColor: COLORS.paper,
    borderRadius: RADIUS.full,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.violet,
    borderRadius: RADIUS.full,
  },
  miniGrid: { flexDirection: "row", gap: 8 },
  miniCard: {
    flex: 1,
    backgroundColor: "rgba(241, 238, 251, 0.7)",
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  miniLabelRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  miniLabel: { fontFamily: FONTS.sansSemi, fontSize: fs(11.5) },
  miniValue: { fontFamily: FONTS.display, fontSize: fs(19), color: COLORS.ink, marginTop: 4 },
});
