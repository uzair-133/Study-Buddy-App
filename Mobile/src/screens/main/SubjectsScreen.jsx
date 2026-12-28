import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Plus, Trash2 } from "lucide-react-native";
import api from "../../api/axios";
import TopBar from "../../components/TopBar";
import FadeInView from "../../components/FadeInView";
import PressableScale from "../../components/PressableScale";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from "../../constants/theme";

// Matches Frontend StudentSubjects.jsx + SubjectCard.jsx
export default function SubjectsScreen({ navigation }) {
  const { horizontalPadding, maxContentWidth } = useResponsive();
  const [subjects, setSubjects] = useState([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const loadSubjects = useCallback(async () => {
    try {
      const res = await api.get("/api/subject/getSubject");
      setSubjects(res.data?.subject || []);
    } catch (err) {
      console.warn("Failed to load subjects:", err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSubjects();
  }, [loadSubjects]);

  const handleCreate = async () => {
    if (!title.trim()) return;
    setCreating(true);
    try {
      await api.post("/api/subject/create", { title: title.trim() });
      setTitle("");
      await loadSubjects();
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Could not create subject.");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = (subject) => {
    Alert.alert("Delete Subject", `Delete "${subject.title}" and its chapters?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/api/subject/delete/${subject._id}`);
            setSubjects((prev) => prev.filter((s) => s._id !== subject._id));
          } catch (err) {
            Alert.alert("Error", err.response?.data?.message || "Delete failed.");
          }
        },
      },
    ]);
  };

  const containerStyle = {
    width: "100%",
    maxWidth: maxContentWidth,
    alignSelf: "center",
    paddingHorizontal: horizontalPadding,
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Subjects" />

      <View style={[styles.header, containerStyle]}>
        <Text style={styles.title}>My Subjects</Text>
        <Text style={styles.subtitle}>
          Subjects you've created and organized yourself — no class code needed.
        </Text>
      </View>

      <View style={[styles.addRow, containerStyle]}>
        <TextInput
          style={styles.input}
          placeholder="New subject title..."
          placeholderTextColor={COLORS.inkSoft}
          value={title}
          onChangeText={setTitle}
        />
        <PressableScale style={styles.addBtn} onPress={handleCreate} disabled={creating}>
          {creating ? (
            <ActivityIndicator color={COLORS.paperRaised} size="small" />
          ) : (
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Plus color={COLORS.paperRaised} size={17} />
              <Text style={styles.addBtnText}>Add</Text>
            </View>
          )}
        </PressableScale>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.violet} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={subjects}
          keyExtractor={(item) => item._id}
          contentContainerStyle={[styles.list, containerStyle]}
          onRefresh={loadSubjects}
          refreshing={loading}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No subjects yet. Add your first subject above!</Text>
            </View>
          }
          renderItem={({ item, index }) => (
            <FadeInView delay={Math.min(index * 60, 300)} distance={14}>
              <TouchableOpacity
                style={styles.card}
                activeOpacity={0.85}
                onPress={() =>
                  navigation.navigate("SubjectDetail", {
                    subjectId: item._id,
                    subjectTitle: item.title,
                    isClassSubject: Boolean(item.classId),
                  })
                }
              >
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <TouchableOpacity
                    onPress={() => handleDelete(item)}
                    style={styles.delBtn}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Trash2 size={16} color={COLORS.coral} />
                  </TouchableOpacity>
                </View>

                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {item.classId ? "Class Subject" : "My Subject"}
                  </Text>
                </View>
              </TouchableOpacity>
            </FadeInView>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  header: { paddingTop: SPACING.md, paddingBottom: SPACING.sm },
  title: { fontFamily: FONTS.display, fontSize: 24, color: COLORS.ink },
  subtitle: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.inkSoft, marginTop: 4, lineHeight: 19 },
  addRow: { flexDirection: "row", gap: 10, marginTop: 6, marginBottom: 14 },
  input: {
    flex: 1,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.sans,
    fontSize: 14,
    color: COLORS.ink,
  },
  addBtn: {
    paddingHorizontal: 16,
    height: 44,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.violet,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.xs,
  },
  addBtnText: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.paperRaised },
  list: { paddingBottom: 28 },
  emptyCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 24,
    alignItems: "center",
    marginTop: 12,
  },
  emptyText: { fontFamily: FONTS.sans, textAlign: "center", color: COLORS.inkSoft, fontSize: 13 },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.sm,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 12,
    ...SHADOWS.xs,
  },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  cardTitle: { flex: 1, fontFamily: FONTS.display, fontSize: 17, color: COLORS.ink },
  delBtn: { padding: 4 },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginTop: 10,
  },
  badgeText: { fontFamily: FONTS.sansBold, fontSize: 11, color: COLORS.violet },
});
