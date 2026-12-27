import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as DocumentPicker from "expo-document-picker";
import * as WebBrowser from "expo-web-browser";
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  PenTool,
  Presentation,
  Sparkles,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react-native";
import api from "../../api/axios";
import { COLORS, FONTS, RADIUS, SPACING } from "../../constants/theme";

const CATEGORIES = [
  { id: "lecture", title: "Lectures & Notes", icon: FileText, color: COLORS.violet, bg: COLORS.violetTint },
  { id: "handwritten", title: "Handwritten Notes", icon: PenTool, color: COLORS.coral, bg: COLORS.coralTint },
  { id: "slide", title: "Slides & Presentations", icon: Presentation, color: COLORS.mint, bg: COLORS.mintTint },
  { id: "important_question", title: "Important Questions", icon: Star, color: COLORS.amber, bg: COLORS.amberTint },
];

export default function ChapterDetailScreen({ route, navigation }) {
  const { subjectId, chapterId, chapterTitle, isClassSubject = false } = route.params;
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingCat, setUploadingCat] = useState(null);
  const [summarizingId, setSummarizingId] = useState(null);
  const [summary, setSummary] = useState(null);

  const loadMaterials = useCallback(async () => {
    try {
      const res = await api.get("/api/material/materials", {
        params: { chapterId, page: 1, limit: 30 },
      });
      setMaterials(res.data?.materials || []);
    } catch (err) {
      console.warn("Materials load error:", err.message);
    } finally {
      setLoading(false);
    }
  }, [chapterId]);

  useEffect(() => {
    loadMaterials();
  }, [loadMaterials]);

  const handleUpload = async (category) => {
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*", "text/plain"],
        copyToCacheDirectory: true,
      });
      if (picked.canceled || !picked.assets?.length) return;

      const file = picked.assets[0];
      setUploadingCat(category);

      const formData = new FormData();
      formData.append("file", {
        uri: file.uri,
        name: file.name || "material.pdf",
        type: file.mimeType || "application/pdf",
      });
      formData.append("category", category);
      formData.append("chapterId", chapterId);
      formData.append("subjectId", subjectId);

      await api.post("/api/material/uploadMaterial", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await loadMaterials();
    } catch (err) {
      Alert.alert("Upload Failed", err.response?.data?.message || "Could not upload file.");
    } finally {
      setUploadingCat(null);
    }
  };

  const handleSummarize = async (material) => {
    setSummarizingId(material._id);
    try {
      const res = await api.post(`/api/material/summarize-file/${material._id}`);
      if (res.data?.summary) {
        setSummary(res.data.summary);
      }
    } catch (err) {
      Alert.alert("AI Summary Error", err.response?.data?.message || "Failed to summarize file.");
    } finally {
      setSummarizingId(null);
    }
  };

  const handleDelete = (material) => {
    Alert.alert("Delete File", `Delete "${material.fileName}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/api/material/materials/${material._id}`);
            setMaterials((prev) => prev.filter((m) => m._id !== material._id));
          } catch (err) {
            Alert.alert("Error", err.response?.data?.message || "Delete failed.");
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backRow}>
          <ArrowLeft size={16} color={COLORS.violet} />
          <Text style={styles.backText}>Back to Chapters</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{chapterTitle || "Chapter Materials"}</Text>

        {summary ? (
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                <Sparkles size={16} color={COLORS.violet} />
                <Text style={styles.summaryTitle}>AI Summary</Text>
              </View>
              <TouchableOpacity onPress={() => setSummary(null)}>
                <X size={18} color={COLORS.inkSoft} />
              </TouchableOpacity>
            </View>
            {summary.overview ? <Text style={styles.summaryText}>{summary.overview}</Text> : null}
            {Array.isArray(summary.keyPoints)
              ? summary.keyPoints.map((pt, i) => (
                  <Text key={i} style={styles.bullet}>
                    • {pt}
                  </Text>
                ))
              : null}
          </View>
        ) : null}

        {loading ? (
          <ActivityIndicator color={COLORS.violet} style={{ marginTop: 32 }} />
        ) : (
          CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const catFiles = materials.filter((m) => (m.category || "lecture") === cat.id);
            return (
              <View key={cat.id} style={styles.catCard}>
                <View style={styles.catHeader}>
                  <View style={[styles.catIcon, { backgroundColor: cat.bg }]}>
                    <Icon size={18} color={cat.color} />
                  </View>
                  <Text style={styles.catTitle}>{cat.title}</Text>
                  {!isClassSubject ? (
                    <TouchableOpacity
                      style={styles.uploadBtn}
                      onPress={() => handleUpload(cat.id)}
                      disabled={uploadingCat === cat.id}
                    >
                      {uploadingCat === cat.id ? (
                        <ActivityIndicator size="small" color={COLORS.violet} />
                      ) : (
                        <>
                          <Upload size={14} color={COLORS.violet} />
                          <Text style={styles.uploadText}>Upload</Text>
                        </>
                      )}
                    </TouchableOpacity>
                  ) : null}
                </View>

                {catFiles.length === 0 ? (
                  <Text style={styles.emptyCat}>No files uploaded in this category.</Text>
                ) : (
                  catFiles.map((file) => (
                    <View key={file._id} style={styles.fileRow}>
                      <TouchableOpacity
                        style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 8 }}
                        onPress={() => file.fileUrl && WebBrowser.openBrowserAsync(file.fileUrl)}
                      >
                        <ExternalLink size={15} color={COLORS.violet} />
                        <Text style={styles.fileName} numberOfLines={1}>
                          {file.fileName || "Material File"}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.aiBtn}
                        onPress={() => handleSummarize(file)}
                        disabled={summarizingId === file._id}
                      >
                        {summarizingId === file._id ? (
                          <ActivityIndicator size="small" color={COLORS.violet} />
                        ) : (
                          <Sparkles size={15} color={COLORS.violet} />
                        )}
                      </TouchableOpacity>

                      {!isClassSubject ? (
                        <TouchableOpacity onPress={() => handleDelete(file)} style={{ padding: 6 }}>
                          <Trash2 size={15} color={COLORS.danger} />
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  ))
                )}
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { padding: SPACING.lg, paddingBottom: 36 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 8 },
  backText: { fontFamily: FONTS.sansBold, fontSize: 13, color: COLORS.violet },
  title: { fontFamily: FONTS.display, fontSize: 22, color: COLORS.ink, marginBottom: SPACING.md },
  summaryCard: {
    backgroundColor: COLORS.violetTint,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.violet,
    marginBottom: SPACING.md,
  },
  summaryHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  summaryTitle: { fontFamily: FONTS.display, fontSize: 16, color: COLORS.ink },
  summaryText: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.ink, lineHeight: 20, marginBottom: 6 },
  bullet: { fontFamily: FONTS.sansMedium, fontSize: 13, color: COLORS.inkSoft, lineHeight: 20, marginTop: 2 },
  catCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 14,
  },
  catHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  catIcon: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  catTitle: { flex: 1, fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.ink },
  uploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  uploadText: { fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.violet },
  emptyCat: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSoft },
  fileRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.paper,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 8,
    gap: 8,
  },
  fileName: { flex: 1, fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.ink },
  aiBtn: {
    backgroundColor: COLORS.violetTint,
    padding: 7,
    borderRadius: 8,
  },
});
