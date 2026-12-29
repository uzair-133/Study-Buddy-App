import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import { BookOpen, Calendar, Circle, CircleCheck, Clock, Plus, Trash2 } from "lucide-react-native";
import api from "../../api/axios";
import TopBar from "../../components/TopBar";
import FadeInView from "../../components/FadeInView";
import PressableScale from "../../components/PressableScale";
import StudyPlannerModal from "../../components/StudyPlannerModal";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

const formatDisplayDate = (rawDate) => {
  if (!rawDate) return "";
  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }
  return String(rawDate);
};

// 1-to-1 match of Frontend/src/Pages/Dashboard/Student/StudentStudyPlanner.jsx
export default function PlannerScreen({ navigation, route }) {
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const fetchTasks = useCallback(async () => {
    try {
      setError("");
      const res = await api.get("/api/task/get");
      setTasks(res.data?.task || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch tasks");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTasks();
    }, [fetchTasks])
  );

  // Open modal immediately if navigated from Dashboard "+ Add Study Task"
  useEffect(() => {
    if (route?.params?.openAddModal) {
      setModalOpen(true);
      navigation.setParams({ openAddModal: false });
    }
  }, [route?.params?.openAddModal, navigation]);

  const handleToggleComplete = async (taskId) => {
    try {
      const res = await api.patch(`/api/task/update/${taskId}`);
      const updated = res.data?.task;
      setTasks((prev) =>
        prev.map((t) =>
          t._id === taskId ? updated || { ...t, isCompleted: !t.isCompleted } : t
        )
      );
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Failed to update task.");
    }
  };

  const handleDeleteTask = (task) => {
    Alert.alert("Delete Task", `Delete "${task.title}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/api/task/delete/${task._id}`);
            setTasks((prev) => prev.filter((t) => t._id !== task._id));
          } catch (err) {
            Alert.alert("Error", err.response?.data?.message || "Failed to delete task.");
          }
        },
      },
    ]);
  };

  const completedCount = tasks.filter((t) => t.isCompleted).length;
  const upcomingCount = tasks.filter((t) => !t.isCompleted).length;
  const nearestTag = tasks.length > 0 ? tasks[0].month || "N/A" : "None";

  const metrics = [
    {
      label: "COMPLETED",
      value: completedCount,
      icon: CircleCheck,
      color: COLORS.emerald,
      bg: COLORS.emeraldTint,
    },
    {
      label: "UPCOMING TASKS",
      value: upcomingCount,
      icon: Clock,
      color: COLORS.amber,
      bg: COLORS.amberTint,
    },
    {
      label: "NEAREST MONTH",
      value: nearestTag,
      icon: Calendar,
      color: COLORS.violet,
      bg: COLORS.violetTint,
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Planner" />

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: maxContentWidth,
            width: "100%",
            alignSelf: "center",
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchTasks();
            }}
            tintColor={COLORS.violet}
          />
        }
      >
        {/* Header + Add Task */}
        <View style={[styles.headerRow, isTablet && styles.headerRowTablet]}>
          <View style={isTablet && { flex: 1 }}>
            <Text style={styles.title}>Study Planner</Text>
            <Text style={styles.subtitle}>
              Plan what to revise and when — stay ahead of your exams.
            </Text>
          </View>
          <PressableScale style={styles.addBtn} onPress={() => setModalOpen(true)}>
            <Plus size={15} color={COLORS.paperRaised} />
            <Text style={styles.addBtnText}>Add Task</Text>
          </PressableScale>
        </View>

        {/* 3 Metric Cards (exact StudentStudyPlanner.jsx) */}
        <View style={[styles.metricsGrid, isTablet && styles.metricsGridTablet]}>
          {metrics.map((m) => {
            const Icon = m.icon;
            return (
              <View key={m.label} style={[styles.metricCard, isTablet && { flex: 1 }]}>
                <View>
                  <Text style={styles.metricLabel}>{m.label}</Text>
                  <Text style={styles.metricValue}>{m.value}</Text>
                </View>
                <View style={[styles.metricIcon, { backgroundColor: m.bg }]}>
                  <Icon size={19} color={m.color} />
                </View>
              </View>
            );
          })}
        </View>

        {/* Task List Section */}
        <Text style={styles.sectionTitle}>Your Study Schedule</Text>

        {loading ? (
          <View style={styles.stateCard}>
            <ActivityIndicator color={COLORS.violet} />
            <Text style={styles.stateText}>Loading study tasks...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : tasks.length === 0 ? (
          <View style={styles.emptyCard}>
            <BookOpen size={36} color={COLORS.line} />
            <Text style={styles.emptyTitle}>No tasks planned yet</Text>
            <Text style={styles.emptySub}>
              Tap "+ Add Task" to schedule your upcoming revisions.
            </Text>
          </View>
        ) : (
          <View style={[styles.taskGrid, isTablet && styles.taskGridTablet]}>
            {tasks.map((t, index) => (
              <FadeInView
                key={t._id}
                delay={Math.min(index * 50, 220)}
                distance={14}
                style={isTablet ? styles.taskHalf : undefined}
              >
                <View style={[styles.taskCard, t.isCompleted && styles.taskCardDone]}>
                  <View style={styles.taskTop}>
                    <TouchableOpacity
                      onPress={() => handleToggleComplete(t._id)}
                      style={styles.checkBtn}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      {t.isCompleted ? (
                        <CircleCheck size={20} color={COLORS.emerald} />
                      ) : (
                        <Circle size={20} color={COLORS.inkSoft} />
                      )}
                    </TouchableOpacity>

                    <View style={{ flex: 1 }}>
                      <Text style={[styles.taskTitle, t.isCompleted && styles.taskTitleDone]}>
                        {t.title}
                      </Text>
                      <Text style={styles.taskSubject}>{t.subject}</Text>
                      {t.note ? <Text style={styles.taskNote}>{t.note}</Text> : null}
                    </View>

                    <TouchableOpacity
                      onPress={() => handleDeleteTask(t)}
                      style={styles.delBtn}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Trash2 size={16} color={COLORS.coral} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.taskFooter}>
                    <View style={styles.dateRow}>
                      <Calendar size={13} color={COLORS.inkSoft} />
                      <Text style={styles.dateText}>{formatDisplayDate(t.date)}</Text>
                    </View>
                    <View style={styles.monthPill}>
                      <Text style={styles.monthText}>{t.month}</Text>
                    </View>
                  </View>
                </View>
              </FadeInView>
            ))}
          </View>
        )}
      </ScrollView>

      <StudyPlannerModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        onTaskAdded={fetchTasks}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  scrollContent: { paddingTop: SPACING.md, paddingBottom: 34 },
  headerRow: { gap: 12, marginBottom: 18 },
  headerRowTablet: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontFamily: FONTS.display, fontSize: fs(20), color: COLORS.ink },
  subtitle: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft, marginTop: 3 },
  addBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.violet,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    ...SHADOWS.xs,
  },
  addBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.paperRaised },

  // Metric cards
  metricsGrid: { gap: 10, marginBottom: 24 },
  metricsGridTablet: { flexDirection: "row" },
  metricCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    ...SHADOWS.xs,
  },
  metricLabel: {
    fontFamily: FONTS.sansSemi,
    fontSize: fs(11),
    letterSpacing: 0.7,
    color: COLORS.inkSoft,
  },
  metricValue: { fontFamily: FONTS.displayBold, fontSize: fs(20), color: COLORS.ink, marginTop: 4 },
  metricIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
  },

  sectionTitle: { fontFamily: FONTS.display, fontSize: fs(16.5), color: COLORS.ink, marginBottom: 12 },

  // States
  stateCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 28,
    alignItems: "center",
    gap: 10,
  },
  stateText: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.inkSoft },
  errorBox: {
    backgroundColor: COLORS.coralTint,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: "rgba(255, 122, 92, 0.3)",
    padding: 14,
  },
  errorText: { fontFamily: FONTS.sansMedium, fontSize: 13, color: COLORS.coral },
  emptyCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.line,
    padding: 28,
    alignItems: "center",
    gap: 6,
  },
  emptyTitle: { fontFamily: FONTS.sansSemi, fontSize: 15, color: COLORS.ink, marginTop: 4 },
  emptySub: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.inkSoft, textAlign: "center" },

  // Task Cards
  taskGrid: { gap: 12 },
  taskGridTablet: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  taskHalf: { width: "48.5%" },
  taskCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 16,
    ...SHADOWS.xs,
  },
  taskCardDone: { opacity: 0.72 },
  taskTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  checkBtn: { marginTop: 2 },
  taskTitle: { fontFamily: FONTS.sansSemi, fontSize: fs(14), color: COLORS.ink },
  taskTitleDone: { textDecorationLine: "line-through", color: COLORS.inkSoft },
  taskSubject: { fontFamily: FONTS.sansMedium, fontSize: fs(12), color: COLORS.violet, marginTop: 2 },
  taskNote: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft, marginTop: 5, lineHeight: fs(17) },
  delBtn: { padding: 4 },
  taskFooter: {
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  dateText: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSoft },
  monthPill: {
    backgroundColor: COLORS.paper,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
  },
  monthText: { fontFamily: FONTS.sansMedium, fontSize: FONT_SIZE.xs, color: COLORS.inkSoft },
});
