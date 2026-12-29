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
import { X } from "lucide-react-native";
import api from "../api/axios";
import FormInput from "./FormInput";
import PressableScale from "./PressableScale";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS } from "../constants/theme";

const formatDateISO = (d) => {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

const getShortMonth = (dateStr) => {
  const parsed = new Date(dateStr);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toLocaleString("en-US", { month: "short" });
  }
  return "";
};

const QUICK_DATES = [
  { label: "Today", offset: 0 },
  { label: "Tomorrow", offset: 1 },
  { label: "+3 Days", offset: 3 },
  { label: "+1 Week", offset: 7 },
];

// 1-to-1 match of Frontend/src/Components/dashboard/shared/StudyPlannerModal.jsx
export default function StudyPlannerModal({ visible, onClose, onTaskAdded }) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState("");
  const [month, setMonth] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      const today = new Date();
      const iso = formatDateISO(today);
      setDate(iso);
      setMonth(getShortMonth(iso));
      setError("");
    }
  }, [visible]);

  const handleClose = () => {
    if (loading) return;
    setTitle("");
    setSubject("");
    setNote("");
    setError("");
    onClose();
  };

  const handleDateChange = (val) => {
    setDate(val);
    const shortM = getShortMonth(val);
    if (shortM) setMonth(shortM);
    if (error) setError("");
  };

  const pickQuickDate = (offsetDays) => {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    const iso = formatDateISO(d);
    setDate(iso);
    setMonth(getShortMonth(iso));
    if (error) setError("");
  };

  const handleSubmit = async () => {
    if (!title.trim() || !subject.trim() || !note.trim() || !date.trim() || !month.trim()) {
      setError("All fields (Title, Subject, Note, Date, Month Tag) are required.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await api.post("/api/task/create", {
        title: title.trim(),
        subject: subject.trim(),
        note: note.trim(),
        date: date.trim(),
        month: month.trim(),
      });
      setTitle("");
      setSubject("");
      setNote("");
      if (onTaskAdded) onTaskAdded(res.data?.task);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong while creating the task.");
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
            <View style={{ flex: 1 }}>
              <Text style={styles.heading}>Add New Task</Text>
              <Text style={styles.sub}>Schedule a study session or chapter revision.</Text>
            </View>
            <TouchableOpacity onPress={handleClose} disabled={loading} style={styles.closeBtn}>
              <X size={18} color={COLORS.inkSoft} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={{ gap: 14 }}>
              <FormInput
                label="Task Title *"
                placeholder="e.g. Chapter 3 Revision - Thermodynamics"
                value={title}
                onChangeText={(v) => {
                  setTitle(v);
                  if (error) setError("");
                }}
                editable={!loading}
              />

              <FormInput
                label="Subject *"
                placeholder="e.g. Physics"
                value={subject}
                onChangeText={(v) => {
                  setSubject(v);
                  if (error) setError("");
                }}
                editable={!loading}
              />

              <FormInput
                label="Note / Details *"
                placeholder="e.g. Solve end of chapter questions and review formulas."
                value={note}
                onChangeText={(v) => {
                  setNote(v);
                  if (error) setError("");
                }}
                multiline
                numberOfLines={3}
                inputStyle={{ minHeight: 76, textAlignVertical: "top", paddingTop: 10 }}
                editable={!loading}
              />

              {/* Quick Date Chips for fast mobile entry */}
              <View style={styles.quickRow}>
                {QUICK_DATES.map((q) => (
                  <TouchableOpacity
                    key={q.label}
                    style={styles.quickChip}
                    onPress={() => pickQuickDate(q.offset)}
                    disabled={loading}
                  >
                    <Text style={styles.quickChipText}>{q.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.dateRow}>
                <View style={{ flex: 1.3 }}>
                  <FormInput
                    label="Target Date *"
                    placeholder="YYYY-MM-DD"
                    value={date}
                    onChangeText={handleDateChange}
                    editable={!loading}
                  />
                </View>
                <View style={{ flex: 0.9 }}>
                  <FormInput
                    label="Month Tag *"
                    placeholder="e.g. Sep"
                    value={month}
                    onChangeText={setMonth}
                    editable={!loading}
                  />
                </View>
              </View>
            </View>

            {/* Footer buttons */}
            <View style={styles.btnRow}>
              <TouchableOpacity style={styles.cancelBtn} onPress={handleClose} disabled={loading}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <PressableScale style={styles.submitBtn} onPress={handleSubmit} disabled={loading}>
                {loading ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                    <ActivityIndicator size="small" color={COLORS.paperRaised} />
                    <Text style={styles.submitText}>Saving...</Text>
                  </View>
                ) : (
                  <Text style={styles.submitText}>Add Task</Text>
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
    maxHeight: "90%",
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 20,
    ...SHADOWS.xl,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    marginBottom: 14,
  },
  heading: { fontFamily: FONTS.display, fontSize: 19, color: COLORS.ink },
  sub: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSoft, marginTop: 2 },
  closeBtn: { padding: 4 },
  errorBox: {
    backgroundColor: COLORS.coralTint,
    borderWidth: 1,
    borderColor: "rgba(255, 122, 92, 0.3)",
    borderRadius: RADIUS.sm,
    padding: 10,
    marginBottom: 12,
  },
  errorText: { fontFamily: FONTS.sansMedium, fontSize: FONT_SIZE.xs, color: COLORS.coral },
  quickRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  quickChip: {
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  quickChipText: { fontFamily: FONTS.sansSemi, fontSize: 11, color: COLORS.violet },
  dateRow: { flexDirection: "row", gap: 10 },
  btnRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  cancelBtn: {
    backgroundColor: COLORS.paper,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  cancelText: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.ink },
  submitBtn: {
    backgroundColor: COLORS.violet,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 20,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
    ...SHADOWS.xs,
  },
  submitText: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.paperRaised },
});
