import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Plus,
  Share2,
  Trash2,
} from "lucide-react-native";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import TopBar from "../../components/TopBar";
import AddSubjectModal from "../../components/AddSubjectModal";
import PressableScale from "../../components/PressableScale";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

// 1-to-1 match of Frontend TeacherClassDetail.jsx & StudentClassDetail.jsx
export default function ClassDetailScreen({ navigation, route }) {
  const toast = useToast();
  const { classId, className: initialClassName } = route?.params || {};
  const { user } = useAuth();
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();
  const isTeacher = user?.role === "teacher";

  const [classInfo, setClassInfo] = useState(
    initialClassName ? { className: initialClassName } : null
  );
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    if (!classId) return;
    try {
      setError("");
      const [classRes, subjectRes] = await Promise.all([
        api.get(`/api/class/${classId}`),
        api.get(`/api/subject/getSubject?classId=${classId}`),
      ]);
      if (classRes.data?.success && classRes.data?.data) {
        setClassInfo(classRes.data.data);
      }
      setSubjects(subjectRes.data?.subject || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load class details");
    } finally {
      setLoading(false);
    }
  }, [classId]);

  useFocusEffect(
    useCallback(() => {
      fetchData();
    }, [fetchData])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchData();
    setRefreshing(false);
  };

  const handleSubjectAdded = (newSub) => {
    if (newSub) {
      setSubjects((prev) => [newSub, ...prev]);
    } else {
      fetchData();
    }
    setModalOpen(false);
  };

  const handleDeleteSubject = (subject) => {
    toast.confirm({
      title: "Delete Subject",
      message: `Delete "${subject.title}" from this class?`,
      confirmText: "Delete",
      variant: "danger",
      onConfirm: async () => {
        try {
          await api.delete(`/api/subject/delete/${subject._id}`);
          setSubjects((prev) => prev.filter((s) => s._id !== subject._id));
          toast.success("Subject deleted.");
        } catch (err) {
          toast.error(err.response?.data?.message || "Failed to delete subject");
        }
      },
    });
  };

  const handleShareCode = async () => {
    if (!classInfo?.joinCode) return;
    try {
      await Share.share({
        message: `Join my StowRack Study class "${classInfo.className}" using Join Code: ${classInfo.joinCode}`,
      });
    } catch (_) {
      // cancelled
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
        {/* Back link */}
        <TouchableOpacity
          style={styles.backLink}
          onPress={() => navigation.goBack()}
          activeOpacity={0.75}
        >
          <ArrowLeft size={16} color={COLORS.violet} />
          <Text style={styles.backLinkText}>
            {isTeacher ? "Back to My Classes" : "Back to Joined Classes"}
          </Text>
        </TouchableOpacity>

        {/* Class Header Banner */}
        <View style={[styles.bannerCard, isTablet && styles.bannerCardTablet]}>
          <View style={{ flex: 1 }}>
            <View style={styles.rolePill}>
              <Text style={styles.rolePillText}>{isTeacher ? "CLASSROOM" : "JOINED CLASS"}</Text>
            </View>
            <Text style={styles.classTitle}>
              {classInfo?.className || "Loading class..."}
            </Text>
            <Text style={styles.classSub}>
              {isTeacher
                ? classInfo?.createdAt
                  ? `Created on ${new Date(classInfo.createdAt).toLocaleDateString()}`
                  : ""
                : "Enrolled course content & study materials"}
            </Text>
          </View>

          {isTeacher ? (
            <View style={styles.teacherControls}>
              {classInfo?.joinCode ? (
                <TouchableOpacity
                  style={styles.codeChip}
                  onPress={handleShareCode}
                  activeOpacity={0.8}
                >
                  <Text style={styles.codeChipLabel}>Code:</Text>
                  <Text style={styles.codeChipValue}>{classInfo.joinCode}</Text>
                  <Share2 size={14} color={COLORS.violet} />
                </TouchableOpacity>
              ) : null}

              <PressableScale style={styles.addSubjectBtn} onPress={() => setModalOpen(true)}>
                <Plus size={15} color={COLORS.paperRaised} />
                <Text style={styles.addSubjectText}>Add Subject</Text>
              </PressableScale>
            </View>
          ) : (
            <View style={styles.courseSpaceBadge}>
              <GraduationCap size={17} color={COLORS.violet} />
              <Text style={styles.courseSpaceText}>Teacher Course Space</Text>
            </View>
          )}
        </View>

        {/* Subjects List */}
        {loading ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="small" color={COLORS.violet} />
            <Text style={styles.mutedText}>Loading class subjects...</Text>
          </View>
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          <>
            <Text style={styles.sectionHeading}>Class Subjects ({subjects.length})</Text>

            {subjects.length > 0 ? (
              <View style={[styles.grid, isTablet && styles.gridTablet]}>
                {subjects.map((subject) => (
                  <TouchableOpacity
                    key={subject._id}
                    style={[styles.subjectCard, isTablet && styles.gridHalf]}
                    activeOpacity={0.85}
                    onPress={() =>
                      navigation.navigate("Subjects", {
                        screen: "SubjectDetail",
                        initial: false,
                        params: {
                          subjectId: subject._id,
                          subjectTitle: subject.title,
                          isClassSubject: !isTeacher,
                        },
                      })
                    }
                  >
                    <View style={styles.subjectTop}>
                      <View style={styles.subjectIcon}>
                        <BookOpen size={17} color={COLORS.violet} />
                      </View>
                      {isTeacher ? (
                        <TouchableOpacity
                          onPress={() => handleDeleteSubject(subject)}
                          style={{ padding: 4 }}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        >
                          <Trash2 size={15} color={COLORS.coral} />
                        </TouchableOpacity>
                      ) : null}
                    </View>

                    <Text style={styles.subjectTitle} numberOfLines={2}>
                      {subject.title}
                    </Text>

                    <View style={styles.subjectFooter}>
                      <Text style={styles.openText}>Open Chapters</Text>
                      <ArrowRight size={13} color={COLORS.violet} />
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            ) : (
              <View style={styles.emptyCard}>
                <BookOpen size={34} color={COLORS.violet} style={{ opacity: 0.65 }} />
                <Text style={styles.emptyTitle}>
                  {isTeacher
                    ? "No subjects created in this class yet."
                    : "No subjects published in this class yet"}
                </Text>
                {!isTeacher ? (
                  <Text style={styles.emptySub}>
                    Your instructor has not added any subjects to this class yet. Check back soon!
                  </Text>
                ) : null}
              </View>
            )}

            {isTeacher ? (
              <TouchableOpacity
                style={styles.dashedCard}
                onPress={() => setModalOpen(true)}
                activeOpacity={0.8}
              >
                <View style={styles.dashedPlus}>
                  <Plus size={16} color={COLORS.violet} />
                </View>
                <Text style={styles.dashedText}>Add a new Subject to this Class</Text>
              </TouchableOpacity>
            ) : null}
          </>
        )}
      </ScrollView>

      {isTeacher ? (
        <AddSubjectModal
          visible={modalOpen}
          classId={classId}
          onClose={() => setModalOpen(false)}
          onSubjectAdded={handleSubjectAdded}
        />
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { flexGrow: 1, paddingTop: SPACING.md, paddingBottom: 32, gap: 16 },
  backLink: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start" },
  backLinkText: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.violet },

  bannerCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 18,
    gap: 14,
    ...SHADOWS.xs,
  },
  bannerCardTablet: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  rolePill: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  rolePillText: { fontFamily: FONTS.sansBold, fontSize: fs(10.5), color: COLORS.violet, letterSpacing: 0.6 },
  classTitle: { fontFamily: FONTS.display, fontSize: fs(21), color: COLORS.ink, marginTop: 8 },
  classSub: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft, marginTop: 3 },

  teacherControls: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 10 },
  codeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  codeChipLabel: { fontFamily: FONTS.sansSemi, fontSize: fs(11.5), color: COLORS.inkSoft },
  codeChipValue: {
    fontFamily: Platform.OS === "ios" ? "Courier" : "monospace",
    fontWeight: "700",
    fontSize: fs(13.5),
    color: COLORS.violet,
    letterSpacing: 1.5,
  },
  addSubjectBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.violet,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  addSubjectText: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.paperRaised },

  courseSpaceBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
  },
  courseSpaceText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.ink },

  loaderBox: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 16 },
  mutedText: { fontFamily: FONTS.sans, fontSize: fs(13), color: COLORS.inkSoft },
  errorText: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.coral },

  sectionHeading: { fontFamily: FONTS.display, fontSize: fs(17), color: COLORS.ink, marginTop: 4 },
  grid: { gap: 12 },
  gridTablet: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  gridHalf: { width: "48.8%" },
  subjectCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 16,
    gap: 10,
    ...SHADOWS.xs,
  },
  subjectTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  subjectIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  subjectTitle: { fontFamily: FONTS.display, fontSize: fs(15.5), color: COLORS.ink },
  subjectFooter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  openText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.violet },

  emptyCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 26,
    alignItems: "center",
  },
  emptyTitle: { fontFamily: FONTS.sansSemi, fontSize: fs(13.5), color: COLORS.ink, marginTop: 10, textAlign: "center" },
  emptySub: {
    fontFamily: FONTS.sans,
    fontSize: fs(12),
    color: COLORS.inkSoft,
    textAlign: "center",
    marginTop: 4,
  },
  dashedCard: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
    borderRadius: RADIUS.md,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.5)",
  },
  dashedPlus: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  dashedText: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.inkSoft },
});
