import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { AlertCircle, FileText, UploadCloud, X } from "lucide-react-native";
import api from "../api/axios";
import FormInput from "./FormInput";
import PressableScale from "./PressableScale";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS } from "../constants/theme";

const CATEGORY_OPTIONS = [
  { value: "lecture", label: "Lectures & Notes" },
  { value: "handwritten", label: "Handwritten Notes" },
  { value: "slide", label: "Slides & Presentations" },
  { value: "important_question", label: "Important Questions" },
];

const MAX_BYTES = 20 * 1024 * 1024; // 20MB matching web UploadMaterialModal

// 1-to-1 match of Frontend/src/Components/dashboard/shared/UploadMaterialModal.jsx
export default function UploadMaterialModal({
  visible,
  chapterId,
  subjectId,
  initialCategory = "lecture",
  onClose,
  onMaterialUploaded,
}) {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState("");
  const [category, setCategory] = useState(initialCategory);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (visible) {
      setCategory(initialCategory || "lecture");
      setError("");
    }
  }, [visible, initialCategory]);

  const handleClose = () => {
    if (loading) return;
    setFile(null);
    setFileName("");
    setError("");
    onClose();
  };

  const handlePickFile = async () => {
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "image/jpeg",
          "image/png",
          "image/webp",
          "text/plain",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "application/vnd.ms-powerpoint",
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        ],
        copyToCacheDirectory: true,
      });

      if (picked.canceled || !picked.assets?.length) return;
      const selected = picked.assets[0];

      if (selected.size && selected.size > MAX_BYTES) {
        setError("File size exceeds the 20MB limit. Please choose a smaller file.");
        setFile(null);
        return;
      }

      setError("");
      setFile(selected);
      if (!fileName.trim()) {
        setFileName(selected.name || "");
      }
    } catch (err) {
      setError("Could not open file picker. Please try again.");
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file to upload.");
      return;
    }
    if (!chapterId || !subjectId) {
      setError("Chapter ID and Subject ID are required.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", {
        uri: file.uri,
        name: file.name || "material.pdf",
        type: file.mimeType || "application/pdf",
      });
      formData.append("fileName", fileName.trim() || file.name || "Material");
      formData.append("category", category);
      formData.append("chapterId", chapterId);
      formData.append("subjectId", subjectId);

      const res = await api.post("/api/material/uploadMaterial", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 60000,
      });

      setFile(null);
      setFileName("");
      if (onMaterialUploaded) onMaterialUploaded(res.data?.material);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to upload material. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
        <View style={styles.card}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.heading}>Upload Study Material</Text>
            <TouchableOpacity onPress={handleClose} disabled={loading} style={styles.closeBtn}>
              <X size={18} color={COLORS.inkSoft} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {error ? (
              <View style={styles.errorBox}>
                <AlertCircle size={15} color={COLORS.coral} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Category selector chips */}
            <Text style={styles.label}>
              Category <Text style={{ color: COLORS.coral }}>*</Text>
            </Text>
            <View style={styles.catGrid}>
              {CATEGORY_OPTIONS.map((opt) => {
                const active = category === opt.value;
                return (
                  <TouchableOpacity
                    key={opt.value}
                    style={[styles.catChip, active && styles.catChipActive]}
                    onPress={() => setCategory(opt.value)}
                    disabled={loading}
                  >
                    <Text
                      style={[styles.catChipText, active && styles.catChipTextActive]}
                      numberOfLines={1}
                    >
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* File Title Input */}
            <View style={{ marginTop: 14 }}>
              <FormInput
                label="File Title (Optional)"
                placeholder="e.g. Chapter 1 Algebra Notes"
                value={fileName}
                onChangeText={setFileName}
                editable={!loading}
              />
            </View>

            {/* Dashed Document Picker Box */}
            <Text style={[styles.label, { marginTop: 14 }]}>
              Upload Document / PDF <Text style={{ color: COLORS.coral }}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dropzone}
              onPress={handlePickFile}
              disabled={loading}
              activeOpacity={0.8}
            >
              <View style={styles.uploadIconCircle}>
                <UploadCloud size={20} color={COLORS.violet} />
              </View>
              {file ? (
                <View style={styles.pickedRow}>
                  <FileText size={16} color={COLORS.violet} />
                  <Text style={styles.pickedName} numberOfLines={1}>
                    {file.name}
                  </Text>
                  {file.size ? (
                    <Text style={styles.pickedSize}>
                      ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                    </Text>
                  ) : null}
                </View>
              ) : (
                <>
                  <Text style={styles.dropTitle}>Tap to pick a file</Text>
                  <Text style={styles.dropHint}>PDF, DOCX, PPT, PNG, JPG (Max 20MB)</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Action buttons */}
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={handleClose} disabled={loading}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <PressableScale style={styles.submitBtn} onPress={handleUpload} disabled={loading}>
                {loading ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <ActivityIndicator size="small" color={COLORS.paperRaised} />
                    <Text style={styles.submitText}>Uploading...</Text>
                  </View>
                ) : (
                  <Text style={styles.submitText}>Upload Material</Text>
                )}
              </PressableScale>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(36, 27, 58, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "88%",
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 20,
    ...SHADOWS.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    marginBottom: 14,
  },
  heading: { fontFamily: FONTS.display, fontSize: 18, color: COLORS.ink },
  closeBtn: { padding: 4 },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.coralTint,
    borderWidth: 1,
    borderColor: "rgba(255, 122, 92, 0.3)",
    borderRadius: RADIUS.sm,
    padding: 10,
    marginBottom: 12,
  },
  errorText: { flex: 1, fontFamily: FONTS.sansMedium, fontSize: FONT_SIZE.xs, color: COLORS.coral },
  label: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkSoft, marginBottom: 6 },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  catChip: {
    width: "48%",
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
    alignItems: "center",
  },
  catChipActive: { backgroundColor: COLORS.violet, borderColor: COLORS.violet },
  catChipText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkSoft },
  catChipTextActive: { color: COLORS.paperRaised },
  dropzone: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    backgroundColor: "rgba(241, 238, 251, 0.55)",
    paddingVertical: 20,
    paddingHorizontal: 14,
    alignItems: "center",
    gap: 6,
  },
  uploadIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  dropTitle: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.ink },
  dropHint: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSoft, textAlign: "center" },
  pickedRow: { flexDirection: "row", alignItems: "center", gap: 6, maxWidth: "100%" },
  pickedName: { flexShrink: 1, fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.violet },
  pickedSize: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSoft },
  btnRow: { flexDirection: "row", gap: 10, marginTop: 18 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    alignItems: "center",
  },
  cancelText: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.ink },
  submitBtn: {
    flex: 1.4,
    backgroundColor: COLORS.violet,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  submitText: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.paperRaised },
});
