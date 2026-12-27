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
import { BookOpen, Plus, Trash2 } from "lucide-react-native";
import api from "../../api/axios";
import TopBar from "../../components/TopBar";
import { COLORS, FONTS, RADIUS, SPACING } from "../../constants/theme";

export default function SubjectsScreen({ navigation }) {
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

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Subjects" />
      <View style={styles.header}>
        <Text style={styles.title}>My Subjects</Text>
      </View>

      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          placeholder="New subject title..."
          placeholderTextColor={COLORS.inkSoft}
          value={title}
          onChangeText={setTitle}
        />
        <TouchableOpacity
          style={[styles.addBtn, creating && { opacity: 0.7 }]}
          onPress={handleCreate}
          disabled={creating}
        >
          {creating ? (
            <ActivityIndicator color={COLORS.paperRaised} size="small" />
          ) : (
            <Plus color={COLORS.paperRaised} size={20} />
          )}
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.violet} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={subjects}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.list}
          onRefresh={loadSubjects}
          refreshing={loading}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No subjects yet. Add one above!</Text>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                navigation.navigate("SubjectDetail", {
                  subjectId: item._id,
                  subjectTitle: item.title,
                  isClassSubject: Boolean(item.classId),
                })
              }
            >
              <View style={styles.iconBox}>
                <BookOpen size={18} color={COLORS.violet} />
              </View>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <TouchableOpacity onPress={() => handleDelete(item)} style={styles.delBtn}>
                <Trash2 size={18} color={COLORS.danger} />
              </TouchableOpacity>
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
  addRow: { flexDirection: "row", paddingHorizontal: SPACING.lg, gap: 10, marginBottom: 12 },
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
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { flex: 1, fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.ink },
  delBtn: { padding: 6 },
});
