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
import { Award, BookOpen, FileText, Users } from "lucide-react-native";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { COLORS, FONTS, RADIUS, SPACING } from "../../constants/theme";

export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher";
  const [subjects, setSubjects] = useState([]);
  const [stats, setStats] = useState({
    subjects: 0,
    classes: 0,
    files: 0,
    quizzes: 0,
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const classEndpoint = isTeacher ? "/api/class/getMyClass" : "/api/class/getJoinedClass";
      const [dashRes, subRes, classRes, matRes, quizRes] = await Promise.allSettled([
        api.get("/api/subject/getSubject?dashboard=true"),
        api.get("/api/subject/getSubject"),
        api.get(classEndpoint),
        api.get("/api/material/materials"),
        api.get("/api/quiz/history"),
      ]);

      if (dashRes.status === "fulfilled") {
        setSubjects(dashRes.value.data?.subject || []);
      }

      setStats({
        subjects:
          subRes.status === "fulfilled"
            ? (subRes.value.data?.totalSubject ?? subRes.value.data?.subject?.length ?? 0)
            : 0,
        classes:
          classRes.status === "fulfilled"
            ? (classRes.value.data?.data?.length ??
              classRes.value.data?.classes?.length ??
              classRes.value.data?.count ??
              0)
            : 0,
        files:
          matRes.status === "fulfilled"
            ? (matRes.value.data?.totalMaterial ?? matRes.value.data?.materials?.length ?? 0)
            : 0,
        quizzes:
          quizRes.status === "fulfilled"
            ? (quizRes.value.data?.totalQuiz ?? quizRes.value.data?.quizzes?.length ?? 0)
            : 0,
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [isTeacher]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const statCards = [
    {
      label: "My Subjects",
      value: stats.subjects,
      icon: BookOpen,
      color: COLORS.violet,
      bg: COLORS.violetLight,
    },
    {
      label: isTeacher ? "My Classes" : "Joined Classes",
      value: stats.classes,
      icon: Users,
      color: COLORS.sky,
      bg: COLORS.skyLight,
    },
    {
      label: "Files Uploaded",
      value: stats.files,
      icon: FileText,
      color: COLORS.amber,
      bg: COLORS.amberLight,
    },
    {
      label: "Quizzes Taken",
      value: stats.quizzes,
      icon: Award,
      color: COLORS.emerald,
      bg: COLORS.emeraldLight,
    },
  ];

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
        <View style={styles.welcomeCard}>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.name}>{user?.name || "Learner"}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{(user?.role || "student").toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <View key={card.label} style={styles.statCard}>
                <View style={[styles.statIconBox, { backgroundColor: card.bg }]}>
                  <Icon size={20} color={card.color} />
                </View>
                <Text style={styles.statNum}>{loading ? "—" : card.value}</Text>
                <Text style={styles.statLabel}>{card.label}</Text>
              </View>
            );
          })}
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
            <TouchableOpacity
              key={sub._id}
              style={styles.subjectCard}
              onPress={() =>
                navigation.navigate("Subjects", {
                  screen: "SubjectDetail",
                  params: {
                    subjectId: sub._id,
                    subjectTitle: sub.title,
                    isClassSubject: Boolean(sub.classId),
                  },
                })
              }
            >
              <View style={styles.subjectIcon}>
                <BookOpen size={18} color={COLORS.violet} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.subjectTitle}>{sub.title}</Text>
                <Text style={styles.subjectMeta}>
                  {sub.type === "joined" ? "Class Subject" : "Personal Subject"}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { padding: SPACING.lg, paddingBottom: 32 },
  welcomeCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: SPACING.md,
  },
  greeting: { fontFamily: FONTS.sansMedium, fontSize: 13, color: COLORS.inkSoft },
  name: { fontFamily: FONTS.display, fontSize: 26, color: COLORS.ink, marginTop: 2 },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.violetLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginTop: 10,
  },
  badgeText: { fontFamily: FONTS.sansBold, color: COLORS.violet, fontSize: 11 },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: SPACING.lg,
  },
  statCard: {
    width: "48%",
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  statIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  statNum: { fontFamily: FONTS.displayBold, fontSize: 24, color: COLORS.ink },
  statLabel: { fontFamily: FONTS.sansMedium, fontSize: 13, color: COLORS.inkSoft, marginTop: 2 },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontFamily: FONTS.display, fontSize: 19, color: COLORS.ink },
  seeAll: { fontFamily: FONTS.sansBold, fontSize: 13, color: COLORS.violet },
  emptyCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
  },
  emptyTitle: { fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.ink },
  emptySub: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.inkSoft, marginTop: 4, textAlign: "center" },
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
  subjectTitle: { fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.ink },
  subjectMeta: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSoft, marginTop: 2 },
});
