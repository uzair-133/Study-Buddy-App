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
import { ArrowLeft, ChevronRight, FolderOpen, Plus, Trash2 } from "lucide-react-native";
import api from "../../api/axios";
import { COLORS, FONTS, RADIUS, SPACING } from "../../constants/theme";

export default function SubjectDetailScreen({ route, navigation }) {
  const { subjectId, subjectTitle, isClassSubject = false } = route.params;
  const [title, setTitle] = useState(subjectTitle || "Chapters");
  const [chapters, setChapters] = useState([]);
  const [newChapter, setNewChapter] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const loadChapters = useCallback(async () => {
    try {
      const [subRes, chapRes] = await Promise.allSettled([
        api.get(`/api/subject/${subjectId}`),
        api.get(`/api/chapter/getchapter/${subjectId}?page=1&limit=30`),
      ]);
      if (subRes.status === "fulfilled" && subRes.value.data?.subject?.title) {
        setTitle(subRes.value.data.subject.title);
      }
      if (chapRes.status === "fulfilled") {
        setChapters(chapRes.value.data?.chapter || []);
      }
    } catch (err) {
      console.warn("Load chapters error:", err.message);
    } finally {
      setLoading(false);
    }
  }, [subjectId]);

  useEffect(() => {
    loadChapters();
  }, [loadChapters]);

  const handleAddChapter = async () => {
    if (!newChapter.trim()) return;
    setCreating(true);
    try {
      await api.post(`/api/chapter/createChapter/${subjectId}`, {
        title: newChapter.trim(),
        subjectId,
      });
      setNewChapter("");
      await loadChapters();
    } catch (err) {
      Alert.alert("Error", err.response?.data?.message || "Could not create chapter.");
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteChapter = (chapter) => {
    Alert.alert("Delete Chapter", `Delete "${chapter.title}" and all its materials?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/api/chapter/delete/${chapter._id}`);
            setChapters((prev) => prev.filter((c) => c._id !== chapter._id));
          } catch (err) {
            Alert.alert("Error", err.response?.data?.message || "Delete failed.");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backRow}>
          <ArrowLeft size={16} color={COLORS.violet} />
          <Text style={styles.backText}>Back to Subjects</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{title} - Chapters</Text>
        <Text style={styles.sub}>
          {isClassSubject
            ? "Course chapters and study materials from your instructor."
            : "Chapters you've created and organized for this subject."}
        </Text>
      </View>

      {!isClassSubject ? (
        <View style={styles.addRow}>
          <TextInput
            style={styles.input}
            placeholder="New chapter title..."
            placeholderTextColor={COLORS.inkSoft}
            value={newChapter}
            onChangeText={setNewChapter}
          />
          <TouchableOpacity
            style={[styles.addBtn, creating && { opacity: 0.7 }]}
            onPress={handleAddChapter}
            disabled={creating}
          >
            {creating ? (
              <ActivityIndicator color={COLORS.paperRaised} size="small" />
            ) : (
              <Plus color={COLORS.paperRaised} size={20} />
            )}
          </TouchableOpacity>
        </View>
      ) : null}

      {loading ? (
        <ActivityIndicator color={COLORS.violet} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={chapters}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          onRefresh={loadChapters}
          refreshing={loading}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No chapters yet. Add your first chapter above!</Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                navigation.navigate("ChapterDetail", {
                  subjectId,
                  chapterId: item._id,
                  chapterTitle: item.title,
                  isClassSubject,
                })
              }
            >
              <View style={styles.iconBox}>
                <FolderOpen size={18} color={COLORS.violet} />
              </View>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.title}
              </Text>
              {!isClassSubject ? (
                <TouchableOpacity onPress={() => handleDeleteChapter(item)} style={styles.delBtn}>
                  <Trash2 size={17} color={COLORS.danger} />
                </TouchableOpacity>
              ) : null}
              <ChevronRight size={18} color={COLORS.inkSoft} />
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  header: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.sm, paddingBottom: SPACING.sm },
  backRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  backText: { fontFamily: FONTS.sansBold, fontSize: 13, color: COLORS.violet },
  title: { fontFamily: FONTS.display, fontSize: 22, color: COLORS.ink },
  sub: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.inkSoft, marginTop: 3 },
  addRow: { flexDirection: "row", paddingHorizontal: SPACING.lg, gap: 10, marginVertical: 10 },
  input: {
    flex: 1,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.sans,
    fontSize: 15,
    color: COLORS.ink,
  },
  addBtn: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.violet,
    alignItems: "center",
    justifyContent: "center",
  },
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
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.violetLight,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { flex: 1, fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.ink },
  delBtn: { padding: 6 },
});
