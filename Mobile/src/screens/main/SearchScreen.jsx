import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as WebBrowser from "expo-web-browser";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  FileText,
  Folder,
  FolderOpen,
  PenTool,
  Presentation,
  Search,
  SearchX,
  Sparkles,
  Star,
  X,
} from "lucide-react-native";
import api from "../../api/axios";
import TopBar from "../../components/TopBar";
import FadeInView from "../../components/FadeInView";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, FONT_SIZE, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

const SUGGESTIONS = ["Notes", "Lecture", "Assignment", "Exam", "Chapter 1"];

const getCategoryBadge = (catType) => {
  switch (catType) {
    case "lecture":
      return { label: "Lecture Notes", icon: FileText, color: COLORS.violet, bg: COLORS.violetTint };
    case "handwritten":
      return { label: "Handwritten", icon: PenTool, color: COLORS.coral, bg: COLORS.coralTint };
    case "slide":
      return { label: "Slides", icon: Presentation, color: COLORS.mint, bg: COLORS.mintTint };
    case "important_question":
      return { label: "Questions", icon: Star, color: COLORS.amber, bg: COLORS.amberTint };
    default:
      return { label: "File", icon: FileText, color: COLORS.inkSoft, bg: COLORS.paper };
  }
};

// 1-to-1 match of Frontend/src/Pages/Dashboard/Student/StudentSearch.jsx
export default function SearchScreen({ navigation, route }) {
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();
  const [category, setCategory] = useState("all");
  const [keyword, setKeyword] = useState(route?.params?.q || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [searchData, setSearchData] = useState({ subject: [], chapter: [], material: [] });

  useEffect(() => {
    if (typeof route?.params?.q === "string" && route.params.q.trim()) {
      setKeyword(route.params.q);
    }
  }, [route?.params?.q, route?.params?._ts]);

  const getResult = useCallback(async (searchTerm, cat) => {
    if (!searchTerm || !searchTerm.trim()) {
      setSearchData({ subject: [], chapter: [], material: [] });
      setHasSearched(false);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");
      setHasSearched(true);
      const res = await api.get(
        `/api/search/?category=${cat}&keyword=${encodeURIComponent(searchTerm.trim())}`
      );
      const data = res.data?.allData || {};
      setSearchData({
        subject: data.subject || [],
        chapter: data.chapter || [],
        material: data.material || data.files || [],
      });
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch search results. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      getResult(keyword, category);
    }, 350);
    return () => clearTimeout(timer);
  }, [keyword, category, getResult]);

  const handleClear = () => {
    setKeyword("");
    setSearchData({ subject: [], chapter: [], material: [] });
    setHasSearched(false);
    setError("");
  };

  const subjectsList = searchData.subject || [];
  const chaptersList = searchData.chapter || [];
  const materialsList = searchData.material || [];
  const totalResults = subjectsList.length + chaptersList.length + materialsList.length;

  const filterOptions = [
    { key: "all", label: "All", icon: Sparkles, count: totalResults },
    { key: "subject", label: "Subjects", icon: BookOpen, count: subjectsList.length },
    { key: "chapter", label: "Chapters", icon: Folder, count: chaptersList.length },
    { key: "files", label: "Files & Notes", icon: FileText, count: materialsList.length },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Search" />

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
        keyboardShouldPersistTaps="handled"
      >
        {/* Page Header */}
        <View style={styles.headerBlock}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Search Study Material</Text>
            <View style={styles.sparkleBadge}>
              <Sparkles size={17} color={COLORS.violet} />
            </View>
          </View>
          <Text style={styles.subtitle}>
            Search notes, chapters, slides, and subjects across your entire workspace.
          </Text>
        </View>

        {/* Search Input & Filter Card */}
        <View style={styles.searchCard}>
          <View style={styles.inputWrap}>
            <Search size={18} color={COLORS.violet} style={{ marginRight: 8 }} />
            <TextInput
              style={styles.input}
              placeholder="Type to search subjects, chapters, files or notes..."
              placeholderTextColor={COLORS.inkSoft}
              value={keyword}
              onChangeText={setKeyword}
              returnKeyType="search"
            />
            {keyword ? (
              <TouchableOpacity onPress={handleClear} style={{ padding: 4 }}>
                <X size={17} color={COLORS.inkSoft} />
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.filterWrap}>
            <Text style={styles.filterHeading}>FILTER:</Text>
            {filterOptions.map((opt) => {
              const Icon = opt.icon;
              const active = category === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  style={[styles.filterPill, active && styles.filterPillActive]}
                  onPress={() => setCategory(opt.key)}
                  activeOpacity={0.8}
                >
                  <Icon size={13} color={active ? COLORS.paperRaised : COLORS.inkSoft} />
                  <Text style={[styles.filterText, active && styles.filterTextActive]}>
                    {opt.label}
                  </Text>
                  {hasSearched ? (
                    <View style={[styles.countChip, active && styles.countChipActive]}>
                      <Text style={[styles.countChipText, active && styles.countChipTextActive]}>
                        {opt.count}
                      </Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Error Alert */}
        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={() => getResult(keyword, category)}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {/* Loading State */}
        {loading ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={COLORS.violet} />
            <Text style={styles.loadingText}>Searching your study materials...</Text>
          </View>
        ) : null}

        {/* Idle State Suggestions */}
        {!loading && !keyword ? (
          <View style={styles.idleCard}>
            <View style={styles.idleIcon}>
              <Search size={26} color={COLORS.violet} />
            </View>
            <Text style={styles.idleTitle}>Ready to Find Anything</Text>
            <Text style={styles.idleSub}>
              Start typing above to quickly locate subjects, chapters, or files uploaded in your
              StowRack Study portal.
            </Text>
            <Text style={styles.suggestLabel}>TRY SEARCHING FOR:</Text>
            <View style={styles.suggestRow}>
              {SUGGESTIONS.map((term) => (
                <TouchableOpacity
                  key={term}
                  style={styles.suggestChip}
                  onPress={() => setKeyword(term)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.suggestText}>{term}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : null}

        {/* No Results Found */}
        {!loading && hasSearched && totalResults === 0 && !error ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <SearchX size={28} color={COLORS.coral} />
            </View>
            <Text style={styles.idleTitle}>No Results Found</Text>
            <Text style={styles.idleSub}>
              We couldn't find anything matching <Text style={styles.bold}>"{keyword}"</Text>.
            </Text>
            <View style={styles.tipsBox}>
              <Text style={styles.tipLine}>• Make sure all words are spelled correctly.</Text>
              <Text style={styles.tipLine}>• Try using broader or different search terms.</Text>
              <TouchableOpacity onPress={() => setCategory("all")}>
                <Text style={styles.tipLine}>
                  • Tap here to search across <Text style={{ color: COLORS.violet, fontFamily: FONTS.sansBold }}>All</Text> categories.
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {/* Results */}
        {!loading && hasSearched && totalResults > 0 ? (
          <View style={{ gap: 22 }}>
            <View style={styles.summaryBar}>
              <Text style={styles.summaryText}>
                Found <Text style={styles.bold}>{totalResults}</Text> result
                {totalResults === 1 ? "" : "s"} for "<Text style={styles.bold}>{keyword}</Text>"
              </Text>
            </View>

            {/* Subjects Section */}
            {(category === "all" || category === "subject") && subjectsList.length > 0 ? (
              <View style={{ gap: 10 }}>
                <View style={styles.sectionHead}>
                  <BookOpen size={16} color={COLORS.violet} />
                  <Text style={styles.sectionLabel}>SUBJECTS ({subjectsList.length})</Text>
                </View>
                <View style={[styles.grid, isTablet && styles.gridTablet]}>
                  {subjectsList.map((s, idx) => (
                    <FadeInView
                      key={s._id}
                      delay={Math.min(idx * 50, 200)}
                      distance={12}
                      style={isTablet ? styles.gridHalf : undefined}
                    >
                      <TouchableOpacity
                        style={styles.resultCard}
                        activeOpacity={0.85}
                        onPress={() =>
                          navigation.navigate("Subjects", {
                            screen: "SubjectDetail",
                            initial: false,
                            params: {
                              subjectId: s._id,
                              subjectTitle: s.title,
                              isClassSubject: Boolean(s.classId),
                            },
                          })
                        }
                      >
                        <View style={styles.resultTop}>
                          <View style={[styles.pill, { backgroundColor: COLORS.violetTint }]}>
                            <Text style={[styles.pillText, { color: COLORS.violet }]}>Subject</Text>
                          </View>
                          {s.createdAt ? (
                            <Text style={styles.dateText}>
                              {new Date(s.createdAt).toLocaleDateString()}
                            </Text>
                          ) : null}
                        </View>
                        <Text style={styles.resultTitle}>{s.title}</Text>
                        <View style={styles.resultFooter}>
                          <Text style={styles.openLink}>Open Subject</Text>
                          <ArrowRight size={14} color={COLORS.violet} />
                        </View>
                      </TouchableOpacity>
                    </FadeInView>
                  ))}
                </View>
              </View>
            ) : null}

            {/* Chapters Section */}
            {(category === "all" || category === "chapter") && chaptersList.length > 0 ? (
              <View style={{ gap: 10 }}>
                <View style={styles.sectionHead}>
                  <Folder size={16} color={COLORS.violet} />
                  <Text style={styles.sectionLabel}>CHAPTERS ({chaptersList.length})</Text>
                </View>
                <View style={[styles.grid, isTablet && styles.gridTablet]}>
                  {chaptersList.map((chap, idx) => {
                    const parentSubjectId = chap.subjectId?._id || chap.subjectId;
                    const parentSubjectTitle = chap.subjectId?.title || "Subject";
                    return (
                      <FadeInView
                        key={chap._id}
                        delay={Math.min(idx * 50, 200)}
                        distance={12}
                        style={isTablet ? styles.gridHalf : undefined}
                      >
                        <TouchableOpacity
                          style={styles.resultCard}
                          activeOpacity={0.85}
                          disabled={!parentSubjectId}
                          onPress={() =>
                            navigation.navigate("Subjects", {
                              screen: "ChapterDetail",
                              initial: false,
                              params: {
                                subjectId: parentSubjectId,
                                chapterId: chap._id,
                                chapterTitle: chap.title,
                              },
                            })
                          }
                        >
                          <View style={styles.resultTop}>
                            <View style={[styles.pill, { backgroundColor: COLORS.coralTint }]}>
                              <Text style={[styles.pillText, { color: COLORS.coral }]}>Chapter</Text>
                            </View>
                            <Text style={styles.parentTitle} numberOfLines={1}>
                              {parentSubjectTitle}
                            </Text>
                          </View>
                          <Text style={styles.resultTitle}>{chap.title}</Text>
                          <View style={styles.resultFooter}>
                            <Text style={styles.openLink}>Open Chapter</Text>
                            <ArrowRight size={14} color={COLORS.violet} />
                          </View>
                        </TouchableOpacity>
                      </FadeInView>
                    );
                  })}
                </View>
              </View>
            ) : null}

            {/* Files & Notes Section */}
            {(category === "all" || category === "files") && materialsList.length > 0 ? (
              <View style={{ gap: 10 }}>
                <View style={styles.sectionHead}>
                  <FileText size={16} color={COLORS.violet} />
                  <Text style={styles.sectionLabel}>FILES & NOTES ({materialsList.length})</Text>
                </View>
                <View style={[styles.grid, isTablet && styles.gridTablet]}>
                  {materialsList.map((mat, idx) => {
                    const badge = getCategoryBadge(mat.category);
                    const BadgeIcon = badge.icon;
                    const subjectTitle = mat.subjectId?.title;
                    const chapterTitle = mat.chapterId?.title;
                    return (
                      <FadeInView
                        key={mat._id}
                        delay={Math.min(idx * 50, 200)}
                        distance={12}
                        style={isTablet ? styles.gridHalf : undefined}
                      >
                        <View style={styles.resultCard}>
                          <View style={styles.resultTop}>
                            <View style={[styles.pill, { backgroundColor: badge.bg }]}>
                              <BadgeIcon size={12} color={badge.color} />
                              <Text style={[styles.pillText, { color: badge.color }]}>
                                {badge.label}
                              </Text>
                            </View>
                            {mat.createdAt ? (
                              <Text style={styles.dateText}>
                                {new Date(mat.createdAt).toLocaleDateString()}
                              </Text>
                            ) : null}
                          </View>

                          <Text style={styles.fileTitle} numberOfLines={1}>
                            {mat.fileName}
                          </Text>

                          {subjectTitle || chapterTitle ? (
                            <View style={styles.breadcrumbRow}>
                              <FolderOpen size={12} color={COLORS.violet} />
                              <Text style={styles.breadcrumbText} numberOfLines={1}>
                                {subjectTitle ? subjectTitle : ""}
                                {subjectTitle && chapterTitle ? " > " : ""}
                                {chapterTitle ? chapterTitle : ""}
                              </Text>
                            </View>
                          ) : null}

                          <View style={styles.resultFooter}>
                            {mat.fileUrl ? (
                              <TouchableOpacity
                                style={styles.viewChip}
                                onPress={() => WebBrowser.openBrowserAsync(mat.fileUrl)}
                                activeOpacity={0.8}
                              >
                                <ExternalLink size={12} color={COLORS.violet} />
                                <Text style={styles.viewChipText}>View</Text>
                              </TouchableOpacity>
                            ) : (
                              <Text style={styles.dateText}>No preview available</Text>
                            )}

                            {mat.subjectId?._id && mat.chapterId?._id ? (
                              <TouchableOpacity
                                style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
                                onPress={() =>
                                  navigation.navigate("Subjects", {
                                    screen: "ChapterDetail",
                                    initial: false,
                                    params: {
                                      subjectId: mat.subjectId._id,
                                      chapterId: mat.chapterId._id,
                                      chapterTitle: mat.chapterId.title,
                                    },
                                  })
                                }
                              >
                                <Text style={styles.gotoChapter}>Go to Chapter</Text>
                                <ArrowRight size={12} color={COLORS.inkSoft} />
                              </TouchableOpacity>
                            ) : null}
                          </View>
                        </View>
                      </FadeInView>
                    );
                  })}
                </View>
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  scrollContent: { paddingTop: SPACING.md, paddingBottom: 34, gap: 16 },
  headerBlock: { gap: 4 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontFamily: FONTS.display, fontSize: fs(20), color: COLORS.ink },
  sparkleBadge: {
    backgroundColor: COLORS.violetTint,
    padding: 6,
    borderRadius: 10,
  },
  subtitle: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft, lineHeight: fs(18) },
  searchCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 16,
    gap: 12,
    ...SHADOWS.xs,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  input: { flex: 1, fontFamily: FONTS.sans, fontSize: fs(13.5), color: COLORS.ink, paddingVertical: 0 },
  filterWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  filterHeading: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11,
    color: COLORS.inkSoft,
    letterSpacing: 0.6,
  },
  filterPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  filterPillActive: { backgroundColor: COLORS.violet, borderColor: COLORS.violet },
  filterText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkSoft },
  filterTextActive: { color: COLORS.paperRaised },
  countChip: {
    backgroundColor: COLORS.line,
    borderRadius: RADIUS.full,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  countChipActive: { backgroundColor: "rgba(255,255,255,0.22)" },
  countChipText: { fontFamily: FONTS.sansSemi, fontSize: 10, color: COLORS.inkSoft },
  countChipTextActive: { color: COLORS.paperRaised },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.coralTint,
    borderWidth: 1,
    borderColor: "rgba(255, 122, 92, 0.25)",
    borderRadius: RADIUS.sm,
    padding: 14,
  },
  errorText: { flex: 1, fontFamily: FONTS.sansMedium, fontSize: 13, color: COLORS.coral },
  retryText: { fontFamily: FONTS.sansBold, fontSize: 12, color: COLORS.coral, marginLeft: 10 },
  loadingRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 8 },
  loadingText: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.inkSoft },
  idleCard: {
    backgroundColor: "rgba(255,255,255,0.65)",
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 22,
    alignItems: "center",
    gap: 8,
  },
  idleIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  idleTitle: { fontFamily: FONTS.display, fontSize: 18, color: COLORS.ink },
  idleSub: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.inkSoft, textAlign: "center", lineHeight: 19 },
  suggestLabel: {
    fontFamily: FONTS.sansSemi,
    fontSize: 11,
    color: COLORS.inkSoft,
    letterSpacing: 0.6,
    marginTop: 8,
  },
  suggestRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 8, marginTop: 4 },
  suggestChip: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.full,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  suggestText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkSoft },
  emptyCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 24,
    alignItems: "center",
    gap: 8,
  },
  emptyIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: COLORS.coralTint,
    alignItems: "center",
    justifyContent: "center",
  },
  tipsBox: { marginTop: 6, gap: 4 },
  tipLine: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSoft },
  bold: { fontFamily: FONTS.sansBold, color: COLORS.ink },
  summaryBar: { paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: COLORS.line },
  summaryText: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.inkSoft },
  sectionHead: { flexDirection: "row", alignItems: "center", gap: 6 },
  sectionLabel: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkSoft, letterSpacing: 0.6 },
  grid: { gap: 12 },
  gridTablet: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  gridHalf: { width: "48.5%" },
  resultCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 16,
    ...SHADOWS.xs,
  },
  resultTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 8 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  pillText: { fontFamily: FONTS.sansBold, fontSize: 11 },
  dateText: { fontFamily: FONTS.sans, fontSize: 11, color: COLORS.inkSoft },
  parentTitle: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkSoft, maxWidth: 140 },
  resultTitle: { fontFamily: FONTS.display, fontSize: fs(15.5), color: COLORS.ink },
  fileTitle: { fontFamily: FONTS.sansSemi, fontSize: fs(14), color: COLORS.ink },
  breadcrumbRow: { flexDirection: "row", alignItems: "center", gap: 5, marginTop: 5 },
  breadcrumbText: { flex: 1, fontFamily: FONTS.sansMedium, fontSize: 12, color: COLORS.inkSoft },
  resultFooter: {
    marginTop: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  openLink: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.violet },
  viewChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  viewChipText: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.violet },
  gotoChapter: { fontFamily: FONTS.sansSemi, fontSize: 12, color: COLORS.inkSoft },
});
