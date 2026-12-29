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
import { AlertCircle, Check, ChevronDown, FileText, UploadCloud, X } from "lucide-react-native";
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

const MAX_BYTES = 20 * 1024 * 1024; // 20MB

// 1-to-1 match of Frontend UploadMaterialModal screenshot with Category dropdown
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
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (visible) {
      setCategory(initialCategory || "lecture");
      setDropdownOpen(false);
      setError("");
    }
  }, [visible, initialCategory]);

  const selectedCategoryLabel =
    CATEGORY_OPTIONS.find((opt) => opt.value === category)?.label || "Lectures & Notes";

  const handleClose = () => {
    if (loading) return;
    setFile(null);
    setFileName("");
    setDropdownOpen(false);
    setError("");
    onClose();
  };

  const handlePickFile = async () => {
    setDropdownOpen(false);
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
    } catch {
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
      const displayTitle = fileName.trim() || file.name || "Material";
      const mimeType = file.mimeType || "application/pdf";

      // 1. Get short-lived AWS S3 Presigned PUT URL from backend
      const presignRes = await api.post("/api/material/presign", {
        fileName: file.name || "material.pdf",
        contentType: mimeType,
        fileSize: file.size || 0,
      });
      const { uploadUrl, fileUrl, contentType } = presignRes.data;

      // 2. Read local file as blob & upload DIRECTLY to AWS S3 (bypasses Vercel 4.5MB limit!)
      const localRes = await fetch(file.uri);
      const blob = await localRes.blob();
      const s3Res = await fetch(uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": contentType || mimeType },
        body: blob,
      });
      if (!s3Res.ok) {
        throw new Error("Direct upload to cloud storage failed. Please try again.");
      }

      // 3. Save metadata + S3 fileUrl in MongoDB
      const res = await api.post("/api/material/uploadMaterial", {
        fileUrl,
        fileName: displayTitle,
        category,
        chapterId,
        subjectId,
      });

      setFile(null);
      setFileName("");
      setDropdownOpen(false);
      if (onMaterialUploaded) onMaterialUploaded(res.data?.material);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to upload material. Please try again."
      );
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
              <X size={19} color={COLORS.ink} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {error ? (
              <View style={styles.errorBox}>
                <AlertCircle size={15} color={COLORS.coral} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {/* Category Dropdown (exact screenshot) */}
            <Text style={styles.label}>
              Category <Text style={{ color: COLORS.coral }}>*</Text>
            </Text>
            <View style={[styles.selectRing, dropdownOpen && styles.selectRingFocused]}>
              <TouchableOpacity
                style={[styles.selectBox, dropdownOpen && styles.selectBoxFocused]}
                onPress={() => setDropdownOpen((v) => !v)}
                disabled={loading}
                activeOpacity={0.85}
              >
                <Text style={styles.selectText} numberOfLines={1}>
                  {selectedCategoryLabel}
                </Text>
                <ChevronDown
                  size={17}
                  color={COLORS.ink}
                  style={dropdownOpen ? { transform: [{ rotate: "180deg" }] } : undefined}
                />
              </TouchableOpacity>
            </View>

            {dropdownOpen ? (
              <View style={styles.dropdownList}>
                {CATEGORY_OPTIONS.map((opt, idx) => {
                  const active = category === opt.value;
                  return (
                    <TouchableOpacity
                      key={opt.value}
                      style={[
                        styles.dropdownItem,
                        idx > 0 && styles.dropdownDivider,
                        active && styles.dropdownItemActive,
                      ]}
                      onPress={() => {
                        setCategory(opt.value);
                        setDropdownOpen(false);
                      }}
                    >
                      <Text style={[styles.dropdownText, active && styles.dropdownTextActive]}>
                        {opt.label}
                      </Text>
                      {active ? <Check size={15} color={COLORS.violet} /> : null}
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}

            {/* File Title Input */}
            <View style={{ marginTop: 16 }}>
              <FormInput
                label="File Title (Optional)"
                placeholder="e.g. Chapter 1 Algebra Notes"
                value={fileName}
                onChangeText={setFileName}
                editable={!loading}
                onFocus={() => setDropdownOpen(false)}
              />
            </View>

            {/* Dashed Document Picker Box */}
            <Text style={[styles.label, { marginTop: 16 }]}>
              Upload Document / PDF <Text style={{ color: COLORS.coral }}>*</Text>
            </Text>
            <TouchableOpacity
              style={styles.dropzone}
              onPress={handlePickFile}
              disabled={loading}
              activeOpacity={0.8}
            >
              <View style={styles.uploadIconCircle}>
                <UploadCloud size={21} color={COLORS.violet} />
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
                  <Text style={styles.dropTitle}>
                    Click to upload <Text style={styles.dropTitleSoft}>or browse files</Text>
                  </Text>
                  <Text style={styles.dropHint}>PDF, DOCX, PPT, PNG, JPG (Max 20MB)</Text>
                </>
              )}
            </TouchableOpacity>

            {/* Right-aligned Footer Buttons (exact screenshot) */}
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={handleClose} disabled={loading}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <PressableScale
                style={[styles.submitBtn, !file && styles.submitBtnMuted]}
                onPress={handleUpload}
                disabled={loading}
              >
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
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 22,
    ...SHADOWS.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    marginBottom: 16,
  },
  heading: { fontFamily: FONTS.display, fontSize: 19, color: COLORS.ink },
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
  label: { fontFamily: FONTS.sansSemi, fontSize: 12.5, color: COLORS.inkSoft, marginBottom: 6 },
  selectRing: {
    borderRadius: RADIUS.sm + 3,
    borderWidth: 3,
    borderColor: "rgba(108, 79, 214, 0.16)",
    margin: -3,
  },
  selectRingFocused: { borderColor: "rgba(108, 79, 214, 0.30)" },
  selectBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.violet,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  selectBoxFocused: { borderColor: COLORS.violet },
  selectText: { flex: 1, fontFamily: FONTS.sans, fontSize: 14, color: COLORS.ink },
  dropdownList: {
    marginTop: 8,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    overflow: "hidden",
    ...SHADOWS.sm,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  dropdownDivider: { borderTopWidth: 1, borderTopColor: COLORS.line },
  dropdownItemActive: { backgroundColor: COLORS.violetTint },
  dropdownText: { fontFamily: FONTS.sans, fontSize: 13.5, color: COLORS.ink },
  dropdownTextActive: { fontFamily: FONTS.sansSemi, color: COLORS.violet },
  dropzone: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    backgroundColor: "rgba(241, 238, 251, 0.55)",
    paddingVertical: 22,
    paddingHorizontal: 14,
    alignItems: "center",
    gap: 6,
  },
  uploadIconCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  dropTitle: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.ink },
  dropTitleSoft: { fontFamily: FONTS.sans, color: COLORS.inkSoft },
  dropHint: { fontFamily: FONTS.sans, fontSize: 11.5, color: COLORS.inkSoft, textAlign: "center" },
  pickedRow: { flexDirection: "row", alignItems: "center", gap: 6, maxWidth: "100%" },
  pickedName: { flexShrink: 1, fontFamily: FONTS.sansSemi, fontSize: 12.5, color: COLORS.violet },
  pickedSize: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSoft },
  btnRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
    marginTop: 20,
  },
  cancelBtn: {
    backgroundColor: COLORS.paper,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 18,
    paddingVertical: 11,
    alignItems: "center",
  },
  cancelText: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.ink },
  submitBtn: {
    backgroundColor: COLORS.violet,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 20,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnMuted: { opacity: 0.6 },
  submitText: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.paperRaised },
});
