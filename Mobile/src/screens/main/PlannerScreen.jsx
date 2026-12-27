import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CheckCircle2, Circle } from "lucide-react-native";
import api from "../../api/axios";
import TopBar from "../../components/TopBar";
import { COLORS, FONTS, RADIUS, SPACING } from "../../constants/theme";

export default function PlannerScreen({ navigation }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadTasks = useCallback(async () => {
    try {
      const res = await api.get("/api/task/get");
      setTasks(res.data?.task || []);
    } catch (err) {
      console.warn("Failed to load tasks:", err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const toggleTask = async (taskId) => {
    try {
      await api.patch(`/api/task/update/${taskId}`);
      setTasks((prev) =>
        prev.map((t) => (t._id === taskId ? { ...t, isCompleted: !t.isCompleted } : t))
      );
    } catch (err) {
      console.warn("Failed to toggle task:", err.message);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Planner" />
      <View style={styles.header}>
        <Text style={styles.title}>Study Planner</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.violet} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          onRefresh={loadTasks}
          refreshing={loading}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No study tasks scheduled yet.</Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => toggleTask(item._id)}>
              {item.isCompleted ? (
                <CheckCircle2 size={22} color={COLORS.mint} />
              ) : (
                <Circle size={22} color={COLORS.inkSoft} />
              )}
              <View style={{ flex: 1 }}>
                <Text style={[styles.cardTitle, item.isCompleted && styles.completed]}>
                  {item.title}
                </Text>
                <Text style={styles.cardMeta}>
                  {item.subject} • {item.date} {item.month}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  header: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.sm },
  title: { fontFamily: FONTS.display, fontSize: 24, color: COLORS.ink },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: 24 },
  emptyText: { fontFamily: FONTS.sans, textAlign: "center", color: COLORS.inkSoft, marginTop: 40, fontSize: 14 },
  card: {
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
  cardTitle: { fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.ink },
  completed: { textDecorationLine: "line-through", color: COLORS.inkSoft },
  cardMeta: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSoft, marginTop: 2 },
});
