import React, { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  FileText,
  Folder,
  Plus,
  Search,
  Users,
  X,
  Zap,
} from "lucide-react-native";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import TopBar from "../../components/TopBar";
import FadeInView from "../../components/FadeInView";
import QuizGeneratorCard from "../../components/QuizGeneratorCard";
import QuizPerformanceCard from "../../components/QuizPerformanceCard";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

// 1-to-1 match of Frontend Student.jsx + Welcome.jsx + StatsCard.jsx + MainBento.jsx
export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const { horizontalPadding, maxContentWidth, isTablet, width } = useResponsive();
  const [refreshTick, setRefreshTick] = useState(0);
  const isTeacher = user?.role === "teacher";
  const roleLabel = user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : "Student";

  const [subjects, setSubjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ subjects: 0, classes: 0, files: 0, quizzes: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Live debounced search (exact match of Welcome.jsx)
  const [query, setQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchResults, setSearchResults] = useState({ subject: [], chapter: [], material: [] });

  const loadData = useCallback(async () => {
    try {
      const classEndpoint = isTeacher ? "/api/class/getMyClass" : "/api/class/getJoinedClass";
      const [dashRes, subRes, classRes, matRes, quizRes, taskRes] = await Promise.allSettled([
        api.get("/api/subject/getSubject?dashboard=true"),
        api.get("/api/subject/getSubject"),
        api.get(classEndpoint),
        api.get("/api/material/materials"),
        api.get("/api/quiz/history"),
        api.get("/api/task/get"),
      ]);

      if (dashRes.status === "fulfilled") {
        setSubjects(dashRes.value.data?.subject || []);
      }
      if (taskRes.status === "fulfilled") {
        setTasks(taskRes.value.data?.task || []);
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

  // Reload dashboard subjects, stats, tasks & quiz stats every time Dashboard gains focus
  useFocusEffect(
    useCallback(() => {
      loadData();
      setRefreshTick((t) => t + 1);
    }, [loadData])
  );

  useEffect(() => {
    if (!query.trim()) {
      setSearchResults({ subject: [], chapter: [], material: [] });
      setSearchLoading(false);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setSearchLoading(true);
        const res = await api.get(`/api/search/?category=all&keyword=${encodeURIComponent(query.trim())}`);
        const data = res.data?.allData || {};
        setSearchResults({
          subject: data.subject || [],
          chapter: data.chapter || [],
          material: data.material || data.files || [],
        });
      } catch (_) {
        // ignore search error
      } finally {
        setSearchLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  const statCards = [
    { label: "My Subject", value: stats.subjects, icon: BookOpen, color: COLORS.violet, bg: COLORS.violetTint },
    {
      label: isTeacher ? "My Classes" : "Joined Classes",
      value: stats.classes,
      icon: Users,
      color: COLORS.sky,
      bg: COLORS.skyTint,
    },
    { label: "File Uploaded", value: stats.files, icon: FileText, color: COLORS.amber, bg: COLORS.amberTint },
    { label: "Quiz Taken", value: stats.quizzes, icon: Award, color: COLORS.emerald, bg: COLORS.emeraldTint },
  ];

  const hasSearch = query.trim().length > 0;
  const totalSearchHits =
    searchResults.subject.length + searchResults.chapter.length + searchResults.material.length;

  const formatDatePill = (rawDate, month) => {
    if (rawDate) {
      const parsed = new Date(rawDate);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString(undefined, { day: "numeric", month: "short" });
      }
    }
    return [rawDate, month].filter(Boolean).join(" ") || "Soon";
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Home" />
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: maxContentWidth,
            width: "100%",
            alignSelf: "center",
          },
        ]}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              setRefreshTick((t) => t + 1);
              loadData();
            }}
            tintColor={COLORS.violet}
          />
        }
      >
        {/* Welcome.jsx Search Pill (flex-col-reverse puts search on top in mobile view!) */}
        <View style={styles.searchWrap}>
          <Search size={16} color={COLORS.inkSoft} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search subjects, notes, files..."
            placeholderTextColor={COLORS.inkSoft}
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            onSubmitEditing={() => {
              if (query.trim()) {
                const q = query.trim();
                setQuery("");
                navigation.navigate("Search", { q, _ts: Date.now() });
              }
            }}
          />
          {searchLoading ? (
            <ActivityIndicator size="small" color={COLORS.violet} />
          ) : hasSearch ? (
            <TouchableOpacity onPress={() => setQuery("")} style={{ padding: 4 }}>
              <X size={15} color={COLORS.inkSoft} />
            </TouchableOpacity>
          ) : null}
        </View>

        {hasSearch && !searchLoading ? (
          <View style={styles.searchDropdown}>
            {totalSearchHits === 0 ? (
              <Text style={styles.searchEmpty}>No matches found for "{query.trim()}"</Text>
            ) : (
              <>
                {searchResults.subject.slice(0, 3).map((s) => (
                  <TouchableOpacity
                    key={`s-${s._id}`}
                    style={styles.searchItem}
                    onPress={() => {
                      setQuery("");
                      navigation.navigate("Subjects", {
                        screen: "SubjectDetail",
                        params: { subjectId: s._id, subjectTitle: s.title, isClassSubject: Boolean(s.classId) },
                      });
                    }}
                  >
                    <BookOpen size={15} color={COLORS.violet} />
                    <Text style={styles.searchItemText} numberOfLines={1}>{s.title}</Text>
                  </TouchableOpacity>
                ))}
                {searchResults.chapter.slice(0, 3).map((c) => (
                  <TouchableOpacity
                    key={`c-${c._id}`}
                    style={styles.searchItem}
                    onPress={() => {
                      setQuery("");
                      const subId = c.subjectId?._id || c.subjectId;
                      navigation.navigate("Subjects", {
                        screen: "ChapterDetail",
                        params: { subjectId: subId, chapterId: c._id, chapterTitle: c.title },
                      });
                    }}
                  >
                    <Folder size={15} color={COLORS.coral} />
                    <Text style={styles.searchItemText} numberOfLines={1}>{c.title}</Text>
                  </TouchableOpacity>
                ))}
                {searchResults.material.slice(0, 3).map((m) => (
                  <TouchableOpacity
                    key={`m-${m._id}`}
                    style={styles.searchItem}
                    onPress={() => {
                      setQuery("");
                      if (m.fileUrl) WebBrowser.openBrowserAsync(m.fileUrl);
                    }}
                  >
                    <FileText size={15} color={COLORS.mint} />
                    <Text style={styles.searchItemText} numberOfLines={1}>{m.fileName || "File"}</Text>
                  </TouchableOpacity>
                ))}
              </>
            )}
          </View>
        ) : null}

        {/* Exact Welcome.jsx Heading Hierarchy */}
        <View style={styles.welcomeBlock}>
          <Text style={styles.dashTitle}>{roleLabel} Dashboard</Text>
          <Text style={styles.welcomeName}>Welcome back, {user?.name || "Student"}!</Text>
          <Text style={styles.welcomeSub}>
            Here's what's happening across your subjects and classes.
          </Text>
        </View>

        {/* Exact StatsCard.jsx Responsive Grid (1 col <480px matching web screenshot, 2x2 >=480px, 4 col tablet) */}
        <FadeInView delay={60}>
          <View style={styles.statsGrid}>
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <View
                  key={card.label}
                  style={[
                    styles.statCard,
                    { width: isTablet ? "23.5%" : width >= 480 ? "48%" : "100%" },
                  ]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.statNum}>{loading ? "—" : card.value}</Text>
                    <Text style={styles.statLabel} numberOfLines={1}>{card.label}</Text>
                  </View>
                  <View style={[styles.statIconBox, { backgroundColor: card.bg }]}>
                    <Icon size={19} color={card.color} />
                  </View>
                </View>
              );
            })}
          </View>
        </FadeInView>

        {/* Exact MainBento.jsx — Your Subjects */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Your Subjects</Text>
          <TouchableOpacity onPress={() => navigation.navigate("Subjects", { screen: "SubjectsList" })}>
            <Text style={styles.viewAll}>View all</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <ActivityIndicator color={COLORS.violet} style={{ marginVertical: 18 }} />
        ) : subjects.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No subjects added yet. Create your first subject or join a class!
            </Text>
          </View>
        ) : (
          <View style={styles.subjectList}>
            {subjects.map((sub) => {
              const isJoined = sub.type === "joined";
              return (
                <TouchableOpacity
                  key={sub._id}
                  style={styles.subjectCard}
                  onPress={() =>
                    navigation.navigate("Subjects", {
                      screen: "SubjectDetail",
                      initial: false,
                      params: {
                        subjectId: sub._id,
                        subjectTitle: sub.title,
                        isClassSubject: Boolean(sub.classId),
                      },
                    })
                  }
                >
                  <Text style={styles.subjectTitle} numberOfLines={1}>{sub.title}</Text>
                  <View
                    style={[
                      styles.subjectBadge,
                      { backgroundColor: isJoined ? COLORS.coralTint : COLORS.violetTint },
                    ]}
                  >
                    <Text
                      style={[
                        styles.subjectBadgeText,
                        { color: isJoined ? COLORS.coral : COLORS.violet },
                      ]}
                    >
                      {isJoined ? (isTeacher ? "Class Subject" : "Joined Class") : "My Subject"}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Exact MainBento.jsx — AI Quiz Generator Card (Screenshot 1) */}
        <FadeInView delay={120} distance={16}>
          <QuizGeneratorCard navigation={navigation} refreshTrigger={refreshTick} />
        </FadeInView>

        {/* Exact YourStudyPlanner.jsx Bento Card */}
        <FadeInView delay={160} distance={16}>
          <View style={styles.plannerCard}>
          <View style={styles.plannerHeader}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <View style={styles.plannerIcon}>
                <Calendar size={16} color={COLORS.violet} />
              </View>
              <Text style={styles.plannerTitle}>Study Planner</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate("Planner")}>
              <Text style={styles.viewAllSmall}>View all</Text>
            </TouchableOpacity>
          </View>

          {tasks.length === 0 ? (
            <Text style={styles.plannerEmpty}>
              No upcoming study tasks yet. Plan your next session!
            </Text>
          ) : (
            tasks.slice(0, 4).map((t, idx) => (
              <View key={t._id || idx} style={[styles.taskRow, idx > 0 && styles.taskDivider]}>
                <View style={styles.datePill}>
                  <Text style={styles.datePillText}>{formatDatePill(t.date, t.month)}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <Text
                      style={[styles.taskTitle, t.isCompleted && styles.taskCompleted]}
                      numberOfLines={1}
                    >
                      {t.title}
                    </Text>
                    {t.isCompleted ? <CheckCircle2 size={13} color={COLORS.mint} /> : null}
                  </View>
                  {t.note ? (
                    <Text style={styles.taskNote} numberOfLines={1}>{t.note}</Text>
                  ) : null}
                </View>
              </View>
            ))
          )}

          <TouchableOpacity
            style={styles.addTaskBtn}
            onPress={() => navigation.navigate("Planner", { openAddModal: true })}
          >
            <Plus size={15} color={COLORS.violet} />
            <Text style={styles.addTaskText}>Add Study Task</Text>
          </TouchableOpacity>
          </View>
        </FadeInView>

        {/* Exact YourExamPrep.jsx Smart Prep Card */}
        <FadeInView delay={200} distance={16}>
          <TouchableOpacity
            style={styles.smartPrepCard}
            activeOpacity={0.92}
            onPress={() => navigation.navigate("AI Quiz")}
          >
          <View style={styles.decorCoral} />
          <View style={styles.decorWhite} />

          <View style={styles.smartPill}>
            <Zap size={12} color={COLORS.paperRaised} />
            <Text style={styles.smartPillText}>Smart Prep</Text>
          </View>
          <Text style={styles.smartTitle}>Exam coming up?</Text>
          <Text style={styles.smartDesc}>
            Gather every note, slide and question from your chapters in one view.
          </Text>
          <View style={styles.smartCta}>
            <Text style={styles.smartCtaText}>Start Smart Prep</Text>
            <ArrowRight size={14} color={COLORS.violet} />
          </View>
          </TouchableOpacity>
        </FadeInView>

        {/* Exact QuizPerformanceCard.jsx (Screenshot 2) */}
        {!isTeacher ? (
          <FadeInView delay={240} distance={16}>
            <QuizPerformanceCard refreshTrigger={refreshTick} />
          </FadeInView>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { padding: SPACING.md, paddingBottom: 32 },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.line,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginBottom: 14,
  },
  searchIcon: { marginRight: 8 },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.sans,
    fontSize: fs(13.5),
    color: COLORS.ink,
    paddingVertical: 2,
  },
  searchDropdown: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 10,
    marginBottom: 14,
  },
  searchEmpty: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft, textAlign: "center", padding: 6 },
  searchItem: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 8, paddingHorizontal: 4 },
  searchItemText: { flex: 1, fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.ink },
  welcomeBlock: { marginBottom: 16 },
  dashTitle: { fontFamily: FONTS.display, fontSize: fs(18), color: COLORS.ink },
  welcomeName: { fontFamily: FONTS.sansBold, fontSize: fs(16.5), color: COLORS.violet, marginTop: 3 },
  welcomeSub: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft, marginTop: 2 },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 10,
    marginBottom: 18,
  },
  statCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    ...SHADOWS.xs,
  },
  statNum: { fontFamily: FONTS.display, fontSize: fs(21), color: COLORS.ink },
  statLabel: { fontFamily: FONTS.sans, fontSize: fs(13), color: COLORS.inkSoft, marginTop: 2 },
  statIconBox: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionTitle: { fontFamily: FONTS.display, fontSize: fs(15.5), color: COLORS.ink },
  viewAll: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.violet },
  viewAllSmall: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.violet },
  emptyCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
    marginBottom: 18,
  },
  emptyText: { fontFamily: FONTS.sans, fontSize: fs(13), color: COLORS.inkSoft, textAlign: "center" },
  subjectList: { gap: 10, marginBottom: 18 },
  subjectCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  subjectTitle: { fontFamily: FONTS.display, fontSize: fs(15.5), color: COLORS.ink },
  subjectBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
    marginTop: 8,
  },
  subjectBadgeText: { fontFamily: FONTS.sansSemi, fontSize: fs(11) },
  plannerCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 16,
  },
  plannerHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  plannerIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  plannerTitle: { fontFamily: FONTS.display, fontSize: fs(15.5), color: COLORS.ink },
  plannerEmpty: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft, textAlign: "center", paddingVertical: 10 },
  taskRow: { flexDirection: "row", alignItems: "flex-start", gap: 10, paddingVertical: 9 },
  taskDivider: { borderTopWidth: 1, borderTopColor: COLORS.line },
  datePill: {
    backgroundColor: COLORS.paper,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    minWidth: 50,
    alignItems: "center",
  },
  datePillText: { fontFamily: FONTS.display, fontSize: fs(11), color: COLORS.violet },
  taskTitle: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.ink, flexShrink: 1 },
  taskCompleted: { textDecorationLine: "line-through", color: COLORS.inkSoft },
  taskNote: { fontFamily: FONTS.sans, fontSize: fs(11.5), color: COLORS.inkSoft, marginTop: 2 },
  addTaskBtn: {
    marginTop: 10,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.violetBorder,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  addTaskText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.violet },
  smartPrepCard: {
    backgroundColor: COLORS.violet,
    borderRadius: RADIUS.md,
    padding: 18,
    overflow: "hidden",
    position: "relative",
  },
  decorCoral: {
    position: "absolute",
    top: -24,
    right: -24,
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: COLORS.coralGlow,
  },
  decorWhite: {
    position: "absolute",
    bottom: -30,
    left: -24,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  smartPill: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(255,255,255,0.16)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: 8,
  },
  smartPillText: { fontFamily: FONTS.sansSemi, fontSize: fs(11), color: COLORS.paperRaised },
  smartTitle: { fontFamily: FONTS.display, fontSize: fs(17), color: COLORS.paperRaised },
  smartDesc: {
    fontFamily: FONTS.sans,
    fontSize: fs(12.5),
    color: "rgba(255,255,255,0.85)",
    marginTop: 4,
    lineHeight: fs(18),
  },
  smartCta: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.paperRaised,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    marginTop: 12,
  },
  smartCtaText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.violet },
});
