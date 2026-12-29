import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../api/axios";
import FormInput from "./FormInput";
import PressableScale from "./PressableScale";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS } from "../constants/theme";

// 1-to-1 match of Frontend/src/Components/dashboard/shared/AddSubjectModal.jsx
export default function AddSubjectModal({ visible, onClose, onSubjectAdded, classId = null }) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleClose = () => {
    if (loading) return;
    setTitle("");
    setError("");
    onClose();
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      setError("Subject name is required");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const payload = { title: title.trim() };
      if (classId) payload.classId = classId;

      const res = await api.post("/api/subject/create", payload);
      setTitle("");
      if (onSubjectAdded) onSubjectAdded(res.data?.subject);
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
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
          <Text style={styles.heading}>Add New Subject</Text>

          <FormInput
            placeholder="e.g. Mathematics"
            value={title}
            onChangeText={setTitle}
            autoFocus
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.btnRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={handleClose} disabled={loading}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <PressableScale
              containerStyle={{ flex: 1 }}
              style={styles.saveBtn}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color={COLORS.paperRaised} />
              ) : (
                <Text style={styles.saveText}>Save</Text>
              )}
            </PressableScale>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(36, 27, 58, 0.42)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 22,
    gap: 14,
    ...SHADOWS.xl,
  },
  heading: { fontFamily: FONTS.display, fontSize: 18, color: COLORS.ink },
  error: { fontFamily: FONTS.sansMedium, fontSize: FONT_SIZE.xs, color: COLORS.coral },
  btnRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  cancelBtn: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.ink },
  saveBtn: {
    width: "100%",
    minHeight: 44,
    backgroundColor: COLORS.violet,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.paperRaised },
});
