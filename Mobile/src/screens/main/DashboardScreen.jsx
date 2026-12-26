import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BookOpen, CheckCircle2, Clock } from "lucide-react-native";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { COLORS, RADIUS, SPACING } from "../../constants/theme";

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [stats, setStats] = useState({ totalTasks: 0, completedTask: 0, upComingTask: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [subRes, statRes] = await Promise.allSettled([
        api.get("/api/subject/getSubject?dashboard=true"),
        api.get("/api/task/stats"),
      ]);

      if (subRes.status === "fulfilled") {
        setSubjects(subRes.value.data?.subject || []);
      }
      if (statRes.status === "fulfilled" && statRes.value.data?.taskStats) {
        setStats(statRes.value.data.taskStats);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              loadData();
            }}
            tintColor={COLORS.violet}
          />
        }
      >
        <Text style={styles.greeting}>Welcome back,</Text>
        <Text style={styles.name}>{user?.name || "Learner"}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{(user?.role || "student").toUpperCase()}</Text>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <CheckCircle2 size={20} color={COLORS.mint} />
            <Text style={styles.statNum}>{stats.completedTask || 0}</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Clock size={20} color={COLORS.coral} />
            <Text style={styles.statNum}>{stats.upComingTask || 0}</Text>
            <Text style={styles.statLabel}>Upcoming</Text>
          </View>
          <View style={styles.statCard}>
            <BookOpen size={20} color={COLORS.violet} />
            <Text style={styles.statNum}>{subjects.length}</Text>
            <Text style={styles.statLabel}>Recent</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Subjects</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Subjects")}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={COLORS.violet} style={{ marginTop: 24 }} />
        ) : subjects.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No subjects yet</Text>
            <Text style={styles.emptySub}>Create your first subject from the Subjects tab.</Text>
          </View>
        ) : (
          subjects.map((sub) => (
            <View key={sub._id} style={styles.subjectCard}>
              <View style={styles.subjectIcon}>
                <BookOpen size={18} color={COLORS.violet} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.subjectTitle}>{sub.title}</Text>
                <Text style={styles.subjectMeta}>
                  {sub.type === "joined" ? "Class Subject" : "Personal Subject"}
                </Text>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { padding: SPACING.lg, paddingBottom: 32 },
  greeting: { fontSize: 14, color: COLORS.inkSoft },
  name: { fontSize: 26, fontWeight: "800", color: COLORS.ink, marginTop: 2 },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.violetLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginTop: 8,
    marginBottom: SPACING.lg,
  },
  badgeText: { color: COLORS.violet, fontSize: 11, fontWeight: "800" },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: SPACING.lg },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
  },
  statNum: { fontSize: 20, fontWeight: "800", color: COLORS.ink, marginTop: 6 },
  statLabel: { fontSize: 12, color: COLORS.inkSoft, marginTop: 2 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 17, fontWeight: "800", color: COLORS.ink },
  seeAll: { fontSize: 13, fontWeight: "700", color: COLORS.violet },
  emptyCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
  },
  emptyTitle: { fontSize: 15, fontWeight: "700", color: COLORS.ink },
  emptySub: { fontSize: 13, color: COLORS.inkSoft, marginTop: 4, textAlign: "center" },
  subjectCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 10,
    gap: 12,
  },
  subjectIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.violetLight,
    alignItems: "center",
    justifyContent: "center",
  },
  subjectTitle: { fontSize: 15, fontWeight: "700", color: COLORS.ink },
  subjectMeta: { fontSize: 12, color: COLORS.inkSoft, marginTop: 2 },
});
