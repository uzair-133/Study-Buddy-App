import React, { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { EllipsisVertical, Plus, Trash2 } from "lucide-react-native";
import api from "../../api/axios";
import TopBar from "../../components/TopBar";
import FadeInView from "../../components/FadeInView";
import PressableScale from "../../components/PressableScale";
import AddSubjectModal from "../../components/AddSubjectModal";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

const LIMIT = 6;

// Matches Frontend SubjectCard.jsx with live chapter & file counts
function SubjectCardItem({ subject, onPress, onDelete }) {
  const [chapterCount, setChapterCount] = useState(0);
  const [fileCount, setFileCount] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    if (!subject?._id) return;

    Promise.allSettled([
      api.get(`/api/chapter/getchapter/${subject._id}`),
      api.get("/api/material/materials", { params: { subjectId: subject._id } }),
    ]).then(([chapRes, matRes]) => {
      if (!active) return;
      if (chapRes.status === "fulfilled") {
        setChapterCount(
          chapRes.value.data?.totalChapter ?? chapRes.value.data?.chapter?.length ?? 0
        );
      }
      if (matRes.status === "fulfilled") {
        setFileCount(
          matRes.value.data?.totalMaterial ?? matRes.value.data?.materials?.length ?? 0
        );
      }
    });

    return () => {
      active = false;
    };
  }, [subject?._id]);

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={onPress}>
      <View style={styles.cardTop}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {subject.title}
        </Text>
        <TouchableOpacity
          onPress={() => setMenuOpen((v) => !v)}
          style={styles.menuBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <EllipsisVertical size={18} color={COLORS.inkSoft} />
        </TouchableOpacity>
      </View>

      {menuOpen ? (
        <View style={styles.popupMenu}>
          <TouchableOpacity
            style={styles.popupDelete}
            onPress={() => {
              setMenuOpen(false);
              onDelete(subject);
            }}
          >
            <Trash2 size={14} color={COLORS.coral} />
            <Text style={styles.popupDeleteText}>Delete</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <Text style={styles.countsText}>
        {chapterCount} {chapterCount === 1 ? "chapter" : "chapters"} · {fileCount}{" "}
        {fileCount === 1 ? "file" : "files"}
      </Text>

      <View style={styles.badge}>
        <Text style={styles.badgeText}>{subject.classId ? "Class Subject" : "My Subject"}</Text>
      </View>
    </TouchableOpacity>
  );
}

// 1-to-1 match of Frontend/src/Pages/Dashboard/Student/StudentSubjects.jsx
export default function SubjectsScreen({ navigation }) {
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchSubjects = useCallback(async (page = currentPage) => {
    try {
      setError("");
      const res = await api.get(`/api/subject/getSubject?page=${page}&limit=${LIMIT}`);
      setSubjects(res.data?.subject || []);
      setTotalPages(res.data?.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch subjects");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [currentPage]);

  useFocusEffect(
    useCallback(() => {
      fetchSubjects(currentPage);
    }, [currentPage, fetchSubjects])
  );

  const handleSubjectAdded = () => {
    setModalOpen(false);
    if (currentPage === 1) {
      fetchSubjects(1);
    } else {
      setCurrentPage(1);
    }
  };

  const handleDelete = (subject) => {
    Alert.alert("Delete Subject", `Delete "${subject.title}" and all its chapters & materials?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/api/subject/delete/${subject._id}`);
            if (subjects.length === 1 && currentPage > 1) {
              setCurrentPage((p) => p - 1);
            } else {
              fetchSubjects(currentPage);
            }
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

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: horizontalPadding,
            maxWidth: maxContentWidth,
            width: "100%",
            alignSelf: "center",
          },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchSubjects(currentPage);
            }}
            tintColor={COLORS.violet}
          />
        }
      >
        {/* Header + Add Subject button */}
        <View style={[styles.headerRow, isTablet && styles.headerRowTablet]}>
          <View style={isTablet && { flex: 1 }}>
            <Text style={styles.title}>My Subjects</Text>
            <Text style={styles.subtitle}>
              Subjects you've created and organized yourself — no class code needed.
            </Text>
          </View>
          <PressableScale style={styles.addBtn} onPress={() => setModalOpen(true)}>
            <Plus size={15} color={COLORS.paperRaised} />
            <Text style={styles.addBtnText}>Add Subject</Text>
          </PressableScale>
        </View>

        {loading ? (
          <ActivityIndicator color={COLORS.violet} style={{ marginVertical: 32 }} />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : (
          <View style={[styles.grid, isTablet && styles.gridTablet]}>
            {subjects.map((subject, index) => (
              <FadeInView
                key={subject._id}
                delay={Math.min(index * 60, 240)}
                distance={14}
                style={isTablet ? styles.gridHalf : undefined}
              >
                <SubjectCardItem
                  subject={subject}
                  onPress={() =>
                    navigation.navigate("SubjectDetail", {
                      subjectId: subject._id,
                      subjectTitle: subject.title,
                      isClassSubject: Boolean(subject.classId),
                    })
                  }
                  onDelete={handleDelete}
                />
              </FadeInView>
            ))}
          </View>
        )}

        {/* Pagination Controls: [Prev] [1] [2]... [Next] */}
        {!loading && totalPages > 1 ? (
          <View style={styles.paginationRow}>
            <TouchableOpacity
              style={[styles.pageBtn, currentPage === 1 && styles.pageBtnDisabled]}
              disabled={currentPage === 1}
              onPress={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            >
              <Text style={[styles.pageBtnText, currentPage === 1 && styles.pageBtnTextDisabled]}>
                Prev
              </Text>
            </TouchableOpacity>

            {Array.from({ length: totalPages }, (_, i) => {
              const pageNum = i + 1;
              const isActive = currentPage === pageNum;
              return (
                <TouchableOpacity
                  key={pageNum}
                  style={[styles.pageNumBtn, isActive && styles.pageNumBtnActive]}
                  onPress={() => setCurrentPage(pageNum)}
                >
                  <Text style={[styles.pageNumText, isActive && styles.pageNumTextActive]}>
                    {pageNum}
                  </Text>
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              style={[styles.pageBtn, currentPage === totalPages && styles.pageBtnDisabled]}
              disabled={currentPage === totalPages}
              onPress={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            >
              <Text
                style={[
                  styles.pageBtnText,
                  currentPage === totalPages && styles.pageBtnTextDisabled,
                ]}
              >
                Next
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Dashed Add New Subject Card Box (exact StudentSubjects.jsx) */}
        <TouchableOpacity
          style={styles.dashedBox}
          onPress={() => setModalOpen(true)}
          activeOpacity={0.8}
        >
          <View style={styles.dashedPlus}>
            <Plus size={18} color={COLORS.paperRaised} />
          </View>
          <Text style={styles.dashedText}>Add a new Subject</Text>
        </TouchableOpacity>
      </ScrollView>

      <AddSubjectModal
        visible={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubjectAdded={handleSubjectAdded}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  scrollContent: { paddingTop: SPACING.md, paddingBottom: 32 },
  headerRow: { gap: 12, marginBottom: 18 },
  headerRowTablet: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontFamily: FONTS.display, fontSize: fs(20), color: COLORS.ink },
  subtitle: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft, marginTop: 3, lineHeight: fs(18) },
  addBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.violet,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    ...SHADOWS.xs,
  },
  addBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.paperRaised },
  errorText: { fontFamily: FONTS.sansMedium, fontSize: fs(12.5), color: COLORS.coral, marginTop: 12 },
  grid: { gap: 12 },
  gridTablet: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  gridHalf: { width: "48.5%" },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.sm,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.line,
    ...SHADOWS.xs,
  },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  cardTitle: { flex: 1, fontFamily: FONTS.display, fontSize: fs(15.5), color: COLORS.ink },
  menuBtn: { padding: 4 },
  popupMenu: {
    position: "absolute",
    right: 14,
    top: 44,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 10,
    paddingVertical: 4,
    paddingHorizontal: 6,
    zIndex: 20,
    ...SHADOWS.lg,
  },
  popupDelete: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 10, paddingVertical: 8 },
  popupDeleteText: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.coral },
  countsText: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft, marginTop: 4 },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginTop: 9,
  },
  badgeText: { fontFamily: FONTS.sansBold, fontSize: fs(11), color: COLORS.violet },
  paginationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 22,
    flexWrap: "wrap",
  },
  pageBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  pageBtnDisabled: { opacity: 0.45 },
  pageBtnText: { fontFamily: FONTS.sansMedium, fontSize: FONT_SIZE.xs, color: COLORS.ink },
  pageBtnTextDisabled: { color: COLORS.inkSoft },
  pageNumBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
    justifyContent: "center",
  },
  pageNumBtnActive: { backgroundColor: COLORS.violet, borderColor: COLORS.violet },
  pageNumText: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.xs, color: COLORS.ink },
  pageNumTextActive: { color: COLORS.paperRaised },
  dashedBox: {
    marginTop: 20,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingVertical: 22,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "rgba(255, 255, 255, 0.45)",
  },
  dashedPlus: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.violet,
    alignItems: "center",
    justifyContent: "center",
  },
  dashedText: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.inkSoft },
});
