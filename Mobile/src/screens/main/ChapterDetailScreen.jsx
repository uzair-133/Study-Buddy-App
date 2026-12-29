import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import {
  ArrowLeft,
  BookOpen,
  CircleCheck,
  Eye,
  FileText,
  Lightbulb,
  PenTool,
  Plus,
  Presentation,
  RefreshCw,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react-native";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import TopBar from "../../components/TopBar";
import PressableScale from "../../components/PressableScale";
import UploadMaterialModal from "../../components/UploadMaterialModal";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

const LIMIT = 8;

const CATEGORIES = [
  {
    id: "lecture",
    title: "Lectures & Notes",
    description: "Official lecture notes, handouts, and study guides",
    icon: FileText,
    color: COLORS.violet,
    bg: COLORS.violetTint,
  },
  {
    id: "handwritten",
    title: "Handwritten Notes",
    description: "Class notes and handwritten practice summaries",
    icon: PenTool,
    color: COLORS.coral,
    bg: COLORS.coralTint,
  },
  {
    id: "slide",
    title: "Slides & Presentations",
    description: "Presentation slides and visual learning charts",
    icon: Presentation,
    color: COLORS.mint,
    bg: COLORS.mintTint,
  },
  {
    id: "important_question",
    title: "Important Questions",
    description: "Key exam questions, past papers, and solutions",
    icon: Star,
    color: COLORS.amber,
    bg: COLORS.amberTint,
  },
];

const formatTimeAgo = (dateString) => {
  if (!dateString) return "Recently uploaded";
  const diffSec = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
  if (diffSec < 60) return "Uploaded just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `Uploaded ${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Uploaded ${hrs} hour${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  return `Uploaded ${days} day${days > 1 ? "s" : ""} ago`;
};

// 1-to-1 match of Frontend/src/Pages/Dashboard/Student/StudentChapterDetail.jsx + MaterialFile.jsx
export default function ChapterDetailScreen({ route, navigation }) {
  const toast = useToast();
  const { subjectId, chapterId, chapterTitle: initialTitle, isClassSubject = false } = route.params;
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();
  const scrollRef = useRef(null);

  const [chapterTitle, setChapterTitle] = useState(initialTitle || "Chapter Details");
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("lecture");

  const [summary, setSummary] = useState(null);
  const [summarizingId, setSummarizingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchMaterials = useCallback(
    async (page = currentPage) => {
      try {
        setError("");
        const res = await api.get("/api/material/materials", {
          params: { chapterId, page, limit: LIMIT },
        });
        setMaterials(res.data?.materials || []);
        setTotalPages(res.data?.totalPages || 1);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load chapter materials.");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [chapterId, currentPage]
  );

  useEffect(() => {
    setLoading(true);
    fetchMaterials(currentPage);
  }, [currentPage, chapterId, fetchMaterials]);

  const handleOpenUpload = (catId = "lecture") => {
    setSelectedCategory(catId);
    setModalOpen(true);
  };

  const handleUploaded = () => {
    setModalOpen(false);
    if (currentPage === 1) {
      fetchMaterials(1);
    } else {
      setCurrentPage(1);
    }
  };

  const handleViewFile = async (material) => {
    if (!material?.fileUrl) return;
    try {
      await WebBrowser.openBrowserAsync(material.fileUrl);
    } catch {
      toast.error("Unable to open this file.");
    }
  };

  const handleSummarize = async (material) => {
    setSummarizingId(material._id);
    try {
      const res = await api.post(`/api/material/summarize-file/${material._id}`, {}, { timeout: 60000 });
      if (res.data?.summary) {
        setSummary({ ...res.data.summary, fileName: res.data.summary.fileName || material.fileName });
        scrollRef.current?.scrollTo({ y: 0, animated: true });
        toast.success(res.data.cached ? "Loaded cached AI summary!" : "AI summary generated!");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to summarize this file.", "AI Summary Error");
    } finally {
      setSummarizingId(null);
    }
  };

  const handleDelete = (material) => {
    toast.confirm({
      title: "Delete Material",
      message: `Are you sure you want to delete "${material.fileName}"?`,
      confirmText: "Delete",
      variant: "danger",
      onConfirm: async () => {
        setDeletingId(material._id);
        try {
          await api.delete(`/api/material/materials/${material._id}`);
          setSummary(null);
          toast.success("Material deleted.");
          if (materials.length === 1 && currentPage > 1) {
            setCurrentPage((p) => p - 1);
          } else {
            fetchMaterials(currentPage);
          }
        } catch (err) {
          toast.error(err.response?.data?.message || "Failed to delete material.");
        } finally {
          setDeletingId(null);
        }
      },
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Subjects" />

      <ScrollView
        ref={scrollRef}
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
              fetchMaterials(currentPage);
            }}
            tintColor={COLORS.violet}
          />
        }
      >
        {/* Back + Chapter Header */}
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backRow}>
          <ArrowLeft size={14} color={COLORS.violet} />
          <Text style={styles.backText}>Back to Chapters</Text>
        </TouchableOpacity>

        <View style={[styles.headerBlock, isTablet && styles.headerBlockTablet]}>
          <View style={isTablet && { flex: 1 }}>
            <View style={styles.titleRow}>
              <View style={styles.titleIcon}>
                <BookOpen size={18} color={COLORS.violet} />
              </View>
              <Text style={styles.title} numberOfLines={2}>
                {chapterTitle}
              </Text>
            </View>
            <Text style={styles.subtitle}>
              Organized study materials, notes, slides, and exam preparation files.
            </Text>
          </View>

          {!isClassSubject ? (
            <PressableScale
              style={[styles.uploadPrimaryBtn, isTablet && { width: "auto", alignSelf: "auto" }]}
              onPress={() => handleOpenUpload("lecture")}
            >
              <Plus size={16} color={COLORS.paperRaised} />
              <Text style={styles.uploadPrimaryText}>Upload Material</Text>
            </PressableScale>
          ) : null}
        </View>

        {/* Full AI File Summary Card (1-to-1 match of StudentChapterDetail.jsx) */}
        {summary ? (
          <View style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
                  <View style={styles.summaryIcon}>
                    <Sparkles size={16} color={COLORS.violet} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.summaryTitle}>AI File Summary</Text>
                    <Text style={styles.summarySub} numberOfLines={1}>
                      {summary.fileName ? `Summary of: ${summary.fileName}` : "Generated from your study file"}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => setSummary(null)} style={{ padding: 4 }}>
                  <X size={17} color={COLORS.inkSoft} />
                </TouchableOpacity>
              </View>

              {summary.overview ? <Text style={styles.summaryOverview}>{summary.overview}</Text> : null}

              {summary.keyTakeaways?.length > 0 ? (
                <View style={styles.summarySubBox}>
                  <View style={styles.subBoxHead}>
                    <CircleCheck size={14} color={COLORS.violet} />
                    <Text style={[styles.subBoxTitle, { color: COLORS.violet }]}>KEY TAKEAWAYS</Text>
                  </View>
                  {summary.keyTakeaways.map((pt, idx) => (
                    <Text key={idx} style={styles.bulletText}>
                      • {pt}
                    </Text>
                  ))}
                </View>
              ) : null}

              {summary.importantConcepts?.length > 0 ? (
                <View style={styles.summarySubBox}>
                  <View style={styles.subBoxHead}>
                    <Lightbulb size={14} color={COLORS.coral} />
                    <Text style={[styles.subBoxTitle, { color: COLORS.coral }]}>IMPORTANT CONCEPTS</Text>
                  </View>
                  {summary.importantConcepts.map((pt, idx) => (
                    <Text key={idx} style={styles.bulletText}>
                      • {pt}
                    </Text>
                  ))}
                </View>
              ) : null}

              {summary.examTips?.length > 0 ? (
                <View style={styles.examTipsBox}>
                  <Text style={[styles.subBoxTitle, { color: COLORS.mint, marginBottom: 6 }]}>
                    QUICK EXAM TIPS
                  </Text>
                  {summary.examTips.map((tip, idx) => (
                    <Text key={idx} style={styles.tipText}>
                      • {tip}
                    </Text>
                  ))}
                </View>
              ) : null}
          </View>
        ) : null}

        {/* Loading / Error */}
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={COLORS.violet} />
            <Text style={styles.loadingText}>Loading chapter study materials...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={() => fetchMaterials(currentPage)} style={styles.retryBtn}>
              <RefreshCw size={14} color={COLORS.coral} />
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const catFiles = materials.filter((m) => (m.category || "lecture") === cat.id);

              return (
                <View key={cat.id} style={styles.catSection}>
                  {/* Category Header */}
                  <View style={styles.catHeader}>
                    <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flex: 1 }}>
                      <View style={[styles.catIconBox, { backgroundColor: cat.bg }]}>
                        <Icon size={18} color={cat.color} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                          <Text style={styles.catTitle} numberOfLines={1}>
                            {cat.title}
                          </Text>
                          <View style={styles.countPill}>
                            <Text style={styles.countText}>{catFiles.length}</Text>
                          </View>
                        </View>
                        {isTablet ? (
                          <Text style={styles.catDesc} numberOfLines={1}>
                            {cat.description}
                          </Text>
                        ) : null}
                      </View>
                    </View>

                    {!isClassSubject ? (
                      <TouchableOpacity
                        style={styles.catUploadBtn}
                        onPress={() => handleOpenUpload(cat.id)}
                        activeOpacity={0.8}
                      >
                        <Plus size={14} color={COLORS.ink} />
                        <Text style={styles.catUploadText}>Upload</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>

                  {/* Category Materials */}
                  {catFiles.length === 0 ? (
                    <View style={styles.emptyDashedCard}>
                      <Text style={styles.emptyCatText}>
                        No files uploaded in <Text style={styles.emptyCatBold}>{cat.title}</Text> yet.
                      </Text>
                      {!isClassSubject ? (
                        <TouchableOpacity
                          style={styles.addFirstBtn}
                          onPress={() => handleOpenUpload(cat.id)}
                          activeOpacity={0.8}
                        >
                          <Plus size={14} color={COLORS.violet} />
                          <Text style={styles.addFirstText}>Add First File</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  ) : (
                    <View style={{ gap: 10 }}>
                      {catFiles.map((file) => (
                        <View key={file._id} style={styles.fileCard}>
                          <View style={styles.fileTop}>
                            <View style={styles.fileIconBox}>
                              <FileText size={18} color={COLORS.violet} />
                            </View>
                            <View style={{ flex: 1 }}>
                              <Text style={styles.fileName} numberOfLines={1}>
                                {file.fileName || "Study Material"}
                              </Text>
                              <Text style={styles.fileTime}>{formatTimeAgo(file.createdAt)}</Text>
                            </View>
                          </View>

                          {/* Exact MaterialFile.jsx action bar: View, AI Summarize, Delete */}
                          <View style={styles.fileActions}>
                            <TouchableOpacity
                              style={styles.viewBtn}
                              onPress={() => handleViewFile(file)}
                              activeOpacity={0.8}
                            >
                              <Eye size={14} color={COLORS.violet} />
                              <Text style={styles.viewBtnText}>View</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                              style={styles.aiBtn}
                              onPress={() => handleSummarize(file)}
                              disabled={summarizingId === file._id}
                              activeOpacity={0.8}
                            >
                              {summarizingId === file._id ? (
                                <ActivityIndicator size="small" color={COLORS.violet} />
                              ) : (
                                <Sparkles size={15} color={COLORS.violet} />
                              )}
                            </TouchableOpacity>

                            {!isClassSubject ? (
                              <TouchableOpacity
                                style={styles.delBtn}
                                onPress={() => handleDelete(file)}
                                disabled={deletingId === file._id}
                                activeOpacity={0.8}
                              >
                                {deletingId === file._id ? (
                                  <ActivityIndicator size="small" color={COLORS.coral} />
                                ) : (
                                  <Trash2 size={15} color={COLORS.coral} />
                                )}
                              </TouchableOpacity>
                            ) : null}
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}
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
              <Text style={styles.pageBtnText}>Prev</Text>
            </TouchableOpacity>
            {Array.from({ length: totalPages }, (_, i) => {
              const p = i + 1;
              const active = currentPage === p;
              return (
                <TouchableOpacity
                  key={p}
                  style={[styles.pageNumBtn, active && styles.pageNumBtnActive]}
                  onPress={() => setCurrentPage(p)}
                >
                  <Text style={[styles.pageNumText, active && styles.pageNumTextActive]}>{p}</Text>
                </TouchableOpacity>
              );
            })}
            <TouchableOpacity
              style={[styles.pageBtn, currentPage === totalPages && styles.pageBtnDisabled]}
              disabled={currentPage === totalPages}
              onPress={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            >
              <Text style={styles.pageBtnText}>Next</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </ScrollView>

      <UploadMaterialModal
        visible={modalOpen}
        chapterId={chapterId}
        subjectId={subjectId}
        initialCategory={selectedCategory}
        onClose={() => setModalOpen(false)}
        onMaterialUploaded={handleUploaded}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  scrollContent: { paddingTop: SPACING.md, paddingBottom: 36 },
  backRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 10 },
  backText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.violet },
  headerBlock: {
    gap: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    marginBottom: 16,
  },
  headerBlockTablet: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  titleIcon: {
    padding: 7,
    borderRadius: 10,
    backgroundColor: COLORS.violetTint,
  },
  title: { flex: 1, fontFamily: FONTS.display, fontSize: fs(19), color: COLORS.ink },
  subtitle: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft, marginTop: 4 },
  uploadPrimaryBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.violet,
    paddingHorizontal: 15,
    paddingVertical: 11,
    borderRadius: RADIUS.sm,
    ...SHADOWS.xs,
  },
  uploadPrimaryText: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.paperRaised },

  // AI Summary Card
  summaryCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.violetBorder,
    borderRadius: RADIUS.md,
    padding: 18,
    marginBottom: 18,
    ...SHADOWS.sm,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
    marginBottom: 12,
  },
  summaryIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryTitle: { fontFamily: FONTS.display, fontSize: 16, color: COLORS.ink },
  summarySub: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSoft, marginTop: 1 },
  summaryOverview: { fontFamily: FONTS.sans, fontSize: 13, lineHeight: 20, color: COLORS.ink, marginBottom: 12 },
  summarySubBox: {
    backgroundColor: "rgba(241, 238, 251, 0.65)",
    borderRadius: RADIUS.sm,
    padding: 12,
    marginBottom: 10,
  },
  subBoxHead: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 6 },
  subBoxTitle: { fontFamily: FONTS.sansBold, fontSize: 11, letterSpacing: 0.6 },
  bulletText: { fontFamily: FONTS.sans, fontSize: 12.5, lineHeight: 19, color: COLORS.inkSoft, marginTop: 3 },
  examTipsBox: {
    backgroundColor: COLORS.mintTint,
    borderWidth: 1,
    borderColor: "rgba(53, 183, 140, 0.25)",
    borderRadius: RADIUS.sm,
    padding: 12,
    marginTop: 2,
  },
  tipText: { fontFamily: FONTS.sans, fontSize: 12.5, lineHeight: 19, color: COLORS.ink, marginTop: 2 },

  // States
  loadingWrap: { alignItems: "center", paddingVertical: 40, gap: 10 },
  loadingText: { fontFamily: FONTS.sansSemi, fontSize: 13, color: COLORS.inkSoft },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.coralTint,
    borderWidth: 1,
    borderColor: "rgba(255, 122, 92, 0.3)",
    borderRadius: RADIUS.sm,
    padding: 14,
  },
  errorText: { flex: 1, fontFamily: FONTS.sansMedium, fontSize: 13, color: COLORS.coral },
  retryBtn: { flexDirection: "row", alignItems: "center", gap: 4, marginLeft: 10 },
  retryText: { fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.coral },

  // Category sections (exact match of Frontend StudentChapterDetail screenshot)
  catSection: {
    backgroundColor: "rgba(255, 255, 255, 0.35)",
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 18,
  },
  catHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(220, 213, 240, 0.6)",
    marginBottom: 14,
  },
  catIconBox: { width: 38, height: 38, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  catTitle: { fontFamily: FONTS.display, fontSize: fs(15), color: COLORS.ink, flexShrink: 1 },
  countPill: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.full,
    minWidth: 24,
    paddingHorizontal: 7,
    paddingVertical: 1.5,
    alignItems: "center",
  },
  countText: { fontFamily: FONTS.sansSemi, fontSize: fs(11.5), color: COLORS.inkSoft },
  catDesc: { fontFamily: FONTS.sans, fontSize: fs(11), color: COLORS.inkSoft, marginTop: 2 },
  catUploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 6,
    ...SHADOWS.xs,
  },
  catUploadText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.ink },
  emptyDashedCard: {
    backgroundColor: "rgba(255, 255, 255, 0.65)",
    borderWidth: 1.2,
    borderStyle: "dashed",
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingVertical: 20,
    paddingHorizontal: 14,
    alignItems: "center",
    gap: 10,
  },
  emptyCatText: {
    fontFamily: FONTS.sans,
    fontSize: fs(12.5),
    color: COLORS.inkSoft,
    textAlign: "center",
  },
  emptyCatBold: { fontFamily: FONTS.sansSemi, color: COLORS.ink },
  addFirstBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 10,
  },
  addFirstText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.violet },

  // MaterialFile card
  fileCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 14,
    ...SHADOWS.xs,
  },
  fileTop: { flexDirection: "row", alignItems: "center", gap: 10 },
  fileIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  fileName: { fontFamily: FONTS.sansSemi, fontSize: 14, color: COLORS.ink },
  fileTime: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSoft, marginTop: 2 },
  fileActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  viewBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.paper,
    paddingVertical: 8,
    borderRadius: 8,
  },
  viewBtnText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.violet },
  aiBtn: {
    width: 36,
    height: 34,
    borderRadius: 8,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  delBtn: {
    width: 36,
    height: 34,
    borderRadius: 8,
    backgroundColor: COLORS.coralTint,
    alignItems: "center",
    justifyContent: "center",
  },

  // Pagination
  paginationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 22,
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
});
