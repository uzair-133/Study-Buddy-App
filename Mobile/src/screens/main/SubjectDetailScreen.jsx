import React, { useCallback, useEffect, useState } from "react";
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
import { ArrowLeft, BookOpen, EllipsisVertical, Plus, Trash2 } from "lucide-react-native";
import api from "../../api/axios";
import TopBar from "../../components/TopBar";
import FadeInView from "../../components/FadeInView";
import PressableScale from "../../components/PressableScale";
import AddChapterModal from "../../components/AddChapterModal";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

const LIMIT = 6;

// Matches Frontend ChapterCard.jsx
function ChapterCardItem({ chapter, isClassSubject, onPress, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={onPress}>
      <View style={styles.cardTop}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {chapter.title}
        </Text>
        {!isClassSubject ? (
          <TouchableOpacity
            onPress={() => setMenuOpen((v) => !v)}
            style={styles.menuBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <EllipsisVertical size={18} color={COLORS.inkSoft} />
          </TouchableOpacity>
        ) : null}
      </View>

      {menuOpen ? (
        <View style={styles.popupMenu}>
          <TouchableOpacity
            style={styles.popupDelete}
            onPress={() => {
              setMenuOpen(false);
              onDelete(chapter);
            }}
          >
            <Trash2 size={14} color={COLORS.coral} />
            <Text style={styles.popupDeleteText}>Delete</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.metaRow}>
        <BookOpen size={15} color={COLORS.violet} />
        <Text style={styles.metaText}>Chapter</Text>
      </View>

      <View style={styles.badge}>
        <Text style={styles.badgeText}>{isClassSubject ? "Class Chapter" : "My Chapter"}</Text>
      </View>
    </TouchableOpacity>
  );
}

// 1-to-1 match of Frontend/src/Pages/Dashboard/Student/StudentSubjectDetail.jsx
export default function SubjectDetailScreen({ route, navigation }) {
  const { subjectId, subjectTitle, isClassSubject: initialClassSub = false } = route.params;
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();

  const [subjectInfo, setSubjectInfo] = useState(
    subjectTitle ? { title: subjectTitle, classId: initialClassSub ? "class" : null } : null
  );
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const isClassSubject = Boolean(subjectInfo?.classId || initialClassSub);

  const fetchData = useCallback(
    async (page = 1) => {
      try {
        setError("");
        const [chapRes, subRes] = await Promise.allSettled([
          api.get(`/api/chapter/getchapter/${subjectId}?page=${page}&limit=${LIMIT}`),
          api.get(`/api/subject/${subjectId}`),
        ]);

        if (subRes.status === "fulfilled" && subRes.value.data?.subject) {
          setSubjectInfo(subRes.value.data.subject);
        }
        if (chapRes.status === "fulfilled") {
          setChapters(chapRes.value.data?.chapter || []);
          setTotalPages(chapRes.value.data?.totalPages || 1);
        } else {
          setError(chapRes.reason?.response?.data?.message || "Failed to fetch chapters");
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [subjectId]
  );

  // Reset subject state whenever user opens a different subject
  useEffect(() => {
    setSubjectInfo(
      subjectTitle ? { title: subjectTitle, classId: initialClassSub ? "class" : null } : null
    );
    setChapters([]);
    setCurrentPage(1);
    setLoading(true);
    fetchData(1);
  }, [subjectId, subjectTitle, initialClassSub, fetchData]);

  // Refetch when paginating beyond page 1
  useEffect(() => {
    if (currentPage > 1) {
      setLoading(true);
      fetchData(currentPage);
    }
  }, [currentPage, fetchData]);

  const handleChapterAdded = () => {
    setModalOpen(false);
    if (currentPage === 1) {
      fetchData(1);
    } else {
      setCurrentPage(1);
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
            if (chapters.length === 1 && currentPage > 1) {
              setCurrentPage((p) => p - 1);
            } else {
              fetchData(currentPage);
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
              fetchData(currentPage);
            }}
            tintColor={COLORS.violet}
          />
        }
      >
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backRow}>
          <ArrowLeft size={15} color={COLORS.violet} />
          <Text style={styles.backText}>
            {isClassSubject ? "Back to Class" : "Back to Subjects"}
          </Text>
        </TouchableOpacity>

        <View style={[styles.headerRow, isTablet && styles.headerRowTablet]}>
          <View style={isTablet && { flex: 1 }}>
            <Text style={styles.title}>
              {subjectInfo?.title ? `${subjectInfo.title} - Chapters` : "Chapters"}
            </Text>
            <Text style={styles.subtitle}>
              {isClassSubject
                ? "Course chapters and study materials uploaded by your instructor."
                : "Chapters you've created and organized for this subject."}
            </Text>
          </View>
          {!isClassSubject ? (
            <PressableScale style={styles.addBtn} onPress={() => setModalOpen(true)}>
              <Plus size={15} color={COLORS.paperRaised} />
              <Text style={styles.addBtnText}>Add Chapter</Text>
            </PressableScale>
          ) : null}
        </View>

        {loading ? (
          <ActivityIndicator color={COLORS.violet} style={{ marginVertical: 32 }} />
        ) : error ? (
          <Text style={styles.errorText}>{error}</Text>
        ) : chapters.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No chapters yet. Add your first chapter!</Text>
          </View>
        ) : (
          <View style={[styles.grid, isTablet && styles.gridTablet]}>
            {chapters.map((chapter, index) => (
              <FadeInView
                key={chapter._id}
                delay={Math.min(index * 60, 240)}
                distance={14}
                style={isTablet ? styles.gridHalf : undefined}
              >
                <ChapterCardItem
                  chapter={chapter}
                  isClassSubject={isClassSubject}
                  onPress={() =>
                    navigation.navigate("ChapterDetail", {
                      subjectId,
                      chapterId: chapter._id,
                      chapterTitle: chapter.title,
                      isClassSubject,
                    })
                  }
                  onDelete={handleDeleteChapter}
                />
              </FadeInView>
            ))}
          </View>
        )}

        {/* Pagination */}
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

        {!isClassSubject ? (
          <TouchableOpacity
            style={styles.dashedBox}
            onPress={() => setModalOpen(true)}
            activeOpacity={0.8}
          >
            <View style={styles.dashedPlus}>
              <Plus size={18} color={COLORS.paperRaised} />
            </View>
            <Text style={styles.dashedText}>Add a new Chapter</Text>
          </TouchableOpacity>
        ) : null}
      </ScrollView>

      <AddChapterModal
        visible={modalOpen}
        subjectId={subjectId}
        onClose={() => setModalOpen(false)}
        onChapterAdded={handleChapterAdded}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  scrollContent: { paddingTop: SPACING.md, paddingBottom: 32 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 12 },
  backText: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.violet },
  headerRow: { gap: 12, marginBottom: 16 },
  headerRowTablet: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontFamily: FONTS.display, fontSize: fs(19), color: COLORS.ink },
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
  errorText: { fontFamily: FONTS.sansMedium, fontSize: 13, color: COLORS.coral, marginTop: 12 },
  emptyCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 20,
    alignItems: "center",
  },
  emptyText: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.inkSoft },
  grid: { gap: 12 },
  gridTablet: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  gridHalf: { width: "48.5%" },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.sm,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.line,
    ...SHADOWS.xs,
  },
  cardTop: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 8 },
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
  metaRow: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 },
  metaText: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft },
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
