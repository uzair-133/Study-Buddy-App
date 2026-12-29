import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  LogOut,
  Plus,
  Share2,
  Trash2,
} from "lucide-react-native";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import TopBar from "../../components/TopBar";
import PressableScale from "../../components/PressableScale";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

// 1-to-1 match of Frontend TeacherCreateClass.jsx & StudentJoinedClass.jsx
export default function ClassesScreen({ navigation }) {
  const toast = useToast();
  const { user } = useAuth();
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();
  const isTeacher = user?.role === "teacher";

  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Modal state (Create Class for Teacher / Join Class for Student)
  const [modalOpen, setModalOpen] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");

  const fetchClasses = useCallback(async () => {
    try {
      setError("");
      if (isTeacher) {
        const res = await api.get("/api/class/getMyClass");
        setClasses(res.data?.allclass || res.data?.classes || []);
      } else {
        const res = await api.get("/api/class/getJoinedClass");
        setClasses(res.data?.data || res.data?.joinedClasses || []);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (isTeacher ? "Failed to fetch classes" : "Failed to fetch joined classes")
      );
    } finally {
      setLoading(false);
    }
  }, [isTeacher]);

  useFocusEffect(
    useCallback(() => {
      fetchClasses();
    }, [fetchClasses])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchClasses();
    setRefreshing(false);
  };

  const openModal = () => {
    setInputVal("");
    setModalError("");
    setModalOpen(true);
  };

  const handleModalSubmit = async () => {
    if (!inputVal.trim()) {
      setModalError(isTeacher ? "Class name is required" : "Please enter a join code");
      return;
    }

    setModalLoading(true);
    setModalError("");
    try {
      if (isTeacher) {
        const res = await api.post("/api/class/createClass", {
          className: inputVal.trim(),
        });
        if (res.data?.success && res.data?.data) {
          setClasses((prev) => [res.data.data, ...prev]);
          setInputVal("");
          setModalOpen(false);
          toast.success("Class created successfully!");
        }
      } else {
        const res = await api.post("/api/class/classJoin", {
          joinCode: inputVal.trim().toUpperCase(),
        });
        if (res.data?.success) {
          setInputVal("");
          setModalOpen(false);
          toast.success(res.data?.message || "Class joined successfully!");
          fetchClasses();
        }
      }
    } catch (err) {
      setModalError(
        err.response?.data?.message ||
          (isTeacher ? "Failed to create class" : "Failed to join class. Please check code.")
      );
    } finally {
      setModalLoading(false);
    }
  };

  const handleDeleteClass = (classId, className) => {
    toast.confirm({
      title: "Delete Class",
      message: `Are you sure you want to delete "${className}"?`,
      confirmText: "Delete",
      variant: "danger",
      onConfirm: async () => {
        try {
          await api.delete(`/api/class/deleteClass/${classId}`);
          setClasses((prev) => prev.filter((c) => c._id !== classId));
          toast.success("Class deleted.");
        } catch (err) {
          toast.error(err.response?.data?.message || "Failed to delete class");
        }
      },
    });
  };

  const handleLeaveClass = (classId, className) => {
    toast.confirm({
      title: "Leave Class",
      message: `Are you sure you want to leave "${className || "this class"}"?`,
      confirmText: "Leave",
      variant: "danger",
      onConfirm: async () => {
        try {
          await api.delete(`/api/class/leaveClass/${classId}`);
          setClasses((prev) =>
            prev.filter((item) => (item.classId?._id || item.classId) !== classId)
          );
          toast.success("Class left successfully.");
        } catch (err) {
          toast.error(err.response?.data?.message || "Failed to leave class");
        }
      },
    });
  };

  const handleShareCode = async (cls) => {
    try {
      await Share.share({
        message: `Join my StowRack Study class "${cls.className}" using Join Code: ${cls.joinCode}`,
      });
    } catch (_) {
      // user cancelled share
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Classes" />

      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: maxContentWidth,
            width: "100%",
            alignSelf: "center",
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.violet]}
            tintColor={COLORS.violet}
          />
        }
      >
        {/* Header */}
        <View style={[styles.headerRow, isTablet && styles.headerRowTablet]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.pageTitle}>{isTeacher ? "My Classes" : "Joined Classes"}</Text>
            <Text style={styles.pageSubtitle}>
              {isTeacher
                ? "Create classes and share join codes with your students so they can access subjects & notes."
                : "Classes you have joined using a teacher's code. Access course subjects, notes, and study files."}
            </Text>
          </View>

          <PressableScale style={styles.primaryBtn} onPress={openModal}>
            <Plus size={16} color={COLORS.paperRaised} />
            <Text style={styles.primaryBtnText}>{isTeacher ? "Create Class" : "Join Class"}</Text>
          </PressableScale>
        </View>

        {loading ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="small" color={COLORS.violet} />
            <Text style={styles.mutedText}>
              {isTeacher ? "Loading classes..." : "Loading your classes..."}
            </Text>
          </View>
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : isTeacher ? (
          /* ==================== TEACHER CLASSES ==================== */
          <>
            {classes.length > 0 ? (
              <View style={[styles.grid, isTablet && styles.gridTablet]}>
                {classes.map((cls) => (
                  <TouchableOpacity
                    key={cls._id}
                    style={[styles.card, isTablet && styles.gridHalf]}
                    activeOpacity={0.85}
                    onPress={() =>
                      navigation.navigate("ClassDetail", {
                        classId: cls._id,
                        className: cls.className,
                      })
                    }
                  >
                    <View style={styles.cardTop}>
                      <Text style={styles.cardTitle} numberOfLines={2}>
                        {cls.className}
                      </Text>
                      <TouchableOpacity
                        style={styles.iconActionBtn}
                        onPress={() => handleDeleteClass(cls._id, cls.className)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      >
                        <Trash2 size={16} color={COLORS.coral} />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.dateText}>
                      Created: {new Date(cls.createdAt).toLocaleDateString()}
                    </Text>

                    <View style={styles.codeFooter}>
                      <View>
                        <Text style={styles.codeLabel}>JOIN CODE</Text>
                        <Text style={styles.codeValue}>{cls.joinCode}</Text>
                      </View>

                      <TouchableOpacity
                        style={styles.shareBtn}
                        onPress={() => handleShareCode(cls)}
                        activeOpacity={0.8}
                      >
                        <Share2 size={13} color={COLORS.violet} />
                        <Text style={styles.shareBtnText}>Share Code</Text>
                      </TouchableOpacity>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}

            {/* Dashed Create Another Class Card */}
            <TouchableOpacity
              style={styles.dashedCard}
              onPress={openModal}
              activeOpacity={0.8}
            >
              <View style={styles.dashedPlus}>
                <Plus size={18} color={COLORS.violet} />
              </View>
              <Text style={styles.dashedText}>
                {classes.length === 0 ? "Create your first Class" : "Create another Class"}
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          /* ==================== STUDENT JOINED CLASSES ==================== */
          <>
            {classes.length === 0 ? (
              <View style={styles.emptyCard}>
                <BookOpen size={38} color={COLORS.violet} style={{ opacity: 0.65 }} />
                <Text style={styles.emptyTitle}>You haven't joined any classes yet</Text>
                <Text style={styles.emptySub}>
                  Ask your teacher for the 6-character class Join Code and tap below to join.
                </Text>
                <PressableScale style={[styles.primaryBtn, { marginTop: 14 }]} onPress={openModal}>
                  <Plus size={14} color={COLORS.paperRaised} />
                  <Text style={styles.primaryBtnText}>Join a Class</Text>
                </PressableScale>
              </View>
            ) : (
              <View style={[styles.grid, isTablet && styles.gridTablet]}>
                {classes.map((item) => {
                  const cls = item.classId;
                  if (!cls) return null;

                  return (
                    <TouchableOpacity
                      key={item._id}
                      style={[styles.card, isTablet && styles.gridHalf]}
                      activeOpacity={0.85}
                      onPress={() =>
                        navigation.navigate("ClassDetail", {
                          classId: cls._id,
                          className: cls.className,
                        })
                      }
                    >
                      <View style={styles.cardTop}>
                        <View style={styles.enrolledPill}>
                          <Text style={styles.enrolledText}>ENROLLED</Text>
                        </View>
                        <TouchableOpacity
                          style={styles.iconActionBtn}
                          onPress={() => handleLeaveClass(cls._id, cls.className)}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <LogOut size={16} color={COLORS.coral} />
                        </TouchableOpacity>
                      </View>

                      <Text style={[styles.cardTitle, { marginTop: 10 }]} numberOfLines={2}>
                        {cls.className}
                      </Text>

                      {cls.teacherId?.name ? (
                        <View style={styles.instructorRow}>
                          <GraduationCap size={15} color={COLORS.violet} />
                          <Text style={styles.instructorText}>
                            Instructor:{" "}
                            <Text style={{ fontFamily: FONTS.sansSemi, color: COLORS.ink }}>
                              {cls.teacherId.name}
                            </Text>
                          </Text>
                        </View>
                      ) : null}

                      <View style={styles.studentFooter}>
                        <Text style={styles.dateText}>
                          Joined: {new Date(item.createdAt).toLocaleDateString()}
                        </Text>
                        <View style={styles.viewSubjectsRow}>
                          <Text style={styles.viewSubjectsText}>View Subjects</Text>
                          <ArrowRight size={13} color={COLORS.violet} />
                        </View>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Create Class (Teacher) / Join Class (Student) Modal */}
      <Modal
        visible={modalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => !modalLoading && setModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => !modalLoading && setModalOpen(false)}
          />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {isTeacher ? "Create New Class" : "Join a Class"}
            </Text>
            <Text style={styles.modalSub}>
              {isTeacher
                ? "Enter class name. A unique join code will be generated automatically."
                : "Enter the unique join code provided by your teacher."}
            </Text>

            <Text style={styles.inputLabel}>
              {isTeacher ? "Class Name" : "Class Join Code"}
            </Text>
            <TextInput
              value={inputVal}
              onChangeText={(txt) => {
                setInputVal(isTeacher ? txt : txt.toUpperCase());
                if (modalError) setModalError("");
              }}
              placeholder={isTeacher ? "e.g. BSCS 4th Semester" : "e.g. 7A4B2C"}
              placeholderTextColor={COLORS.inkSoft}
              autoCapitalize={isTeacher ? "words" : "characters"}
              maxLength={isTeacher ? 60 : 10}
              style={[styles.modalInput, !isTeacher && styles.codeInput]}
              autoFocus
            />

            {modalError ? <Text style={styles.modalError}>{modalError}</Text> : null}

            <View style={styles.modalBtnRow}>
              <TouchableOpacity
                style={styles.cancelBtn}
                disabled={modalLoading}
                onPress={() => setModalOpen(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>

              <PressableScale
                containerStyle={{ flex: 1 }}
                style={[styles.submitBtn, modalLoading && { opacity: 0.6 }]}
                disabled={modalLoading}
                onPress={handleModalSubmit}
              >
                {modalLoading ? (
                  <ActivityIndicator size="small" color={COLORS.paperRaised} />
                ) : (
                  <Text style={styles.submitBtnText}>
                    {isTeacher ? "Create" : "Join Class"}
                  </Text>
                )}
              </PressableScale>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { flexGrow: 1, paddingTop: SPACING.md, paddingBottom: 32, gap: 16 },
  headerRow: { gap: 12 },
  headerRowTablet: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  pageTitle: { fontFamily: FONTS.display, fontSize: fs(21), color: COLORS.ink },
  pageSubtitle: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft, marginTop: 3 },
  primaryBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.violet,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
    ...SHADOWS.xs,
  },
  primaryBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.paperRaised },
  loaderBox: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 20 },
  mutedText: { fontFamily: FONTS.sans, fontSize: fs(13), color: COLORS.inkSoft },
  errorText: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.coral },

  grid: { gap: 14 },
  gridTablet: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  gridHalf: { width: "48.8%" },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 18,
    ...SHADOWS.xs,
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8 },
  cardTitle: { flex: 1, fontFamily: FONTS.display, fontSize: fs(17), color: COLORS.ink },
  iconActionBtn: { padding: 4 },
  dateText: { fontFamily: FONTS.sans, fontSize: fs(11.5), color: COLORS.inkSoft, marginTop: 4 },
  codeFooter: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  codeLabel: { fontFamily: FONTS.sansSemi, fontSize: fs(10), color: COLORS.inkSoft, letterSpacing: 0.7 },
  codeValue: {
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontWeight: "700",
    fontSize: fs(16),
    color: COLORS.violet,
    letterSpacing: 2,
    marginTop: 2,
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 9,
  },
  shareBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(11.5), color: COLORS.violet },

  enrolledPill: {
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 6,
  },
  enrolledText: { fontFamily: FONTS.sansBold, fontSize: fs(10), color: COLORS.violet, letterSpacing: 0.5 },
  instructorRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 8 },
  instructorText: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft },
  studentFooter: {
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  viewSubjectsRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  viewSubjectsText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.violet },

  dashedCard: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
    borderRadius: RADIUS.md,
    padding: 22,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  dashedPlus: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  dashedText: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.inkSoft },

  emptyCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 28,
    alignItems: "center",
  },
  emptyTitle: { fontFamily: FONTS.display, fontSize: fs(16), color: COLORS.ink, marginTop: 10, textAlign: "center" },
  emptySub: {
    fontFamily: FONTS.sans,
    fontSize: fs(12),
    color: COLORS.inkSoft,
    textAlign: "center",
    marginTop: 5,
    lineHeight: fs(18),
  },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(36, 27, 58, 0.45)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: 22,
    maxWidth: 380,
    width: "100%",
    alignSelf: "center",
    ...SHADOWS.xl,
  },
  modalTitle: { fontFamily: FONTS.display, fontSize: fs(18), color: COLORS.ink },
  modalSub: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft, marginTop: 4, marginBottom: 14 },
  inputLabel: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.ink, marginBottom: 6 },
  modalInput: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.sans,
    fontSize: fs(13.5),
    color: COLORS.ink,
  },
  codeInput: {
    textAlign: "center",
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontWeight: "700",
    fontSize: fs(16),
    letterSpacing: 3,
  },
  modalError: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.coral, marginTop: 8 },
  modalBtnRow: { flexDirection: "row", gap: 10, marginTop: 18 },
  cancelBtn: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.inkSoft },
  submitBtn: {
    backgroundColor: COLORS.violet,
    borderRadius: RADIUS.sm,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
  },
  submitBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.paperRaised },
});
