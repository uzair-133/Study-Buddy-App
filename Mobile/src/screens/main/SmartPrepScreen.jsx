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
import { useFocusEffect } from "@react-navigation/native";
import * as WebBrowser from "expo-web-browser";
import {
  BookOpen,
  Check,
  ChevronDown,
  CircleCheck,
  ExternalLink,
  FilePenLine,
  FileText,
  HelpCircle,
  Layers,
  Lightbulb,
  Pause,
  Play,
  Presentation,
  RotateCcw,
  Sparkles,
  Target,
  Timer,
  X,
  Zap,
} from "lucide-react-native";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import TopBar from "../../components/TopBar";
import PressableScale from "../../components/PressableScale";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

const TIMER_MODES = [
  { id: "focus", label: "Focus", minutes: 25 },
  { id: "short", label: "Short Break", minutes: 5 },
  { id: "long", label: "Long Break", minutes: 15 },
];

const CATEGORY_TABS = [
  { id: "all", label: "All Files" },
  { id: "lecture", label: "Lectures & Notes" },
  { id: "handwritten", label: "Handwritten" },
  { id: "slide", label: "Slides" },
  { id: "important_question", label: "Important Qs" },
];

const getCategoryMeta = (cat) => {
  switch (cat) {
    case "lecture":
      return { label: "Lectures & Notes", icon: FileText, color: COLORS.violet, bg: COLORS.violetTint };
    case "handwritten":
      return { label: "Handwritten", icon: FilePenLine, color: COLORS.coral, bg: COLORS.coralTint };
    case "slide":
      return { label: "Slides", icon: Presentation, color: COLORS.mint, bg: COLORS.mintTint };
    case "important_question":
      return { label: "Important Qs", icon: HelpCircle, color: COLORS.amber, bg: COLORS.amberTint };
    default:
      return { label: "Study File", icon: FileText, color: COLORS.violet, bg: COLORS.violetTint };
  }
};

// 1-to-1 match of Frontend/src/Pages/Dashboard/Student/StudentSmartPrep.jsx
export default function SmartPrepScreen({ navigation }) {
  const toast = useToast();
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();
  const scrollRef = useRef(null);

  // Focus Timer state
  const [timerMode, setTimerMode] = useState("focus");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionsDone, setSessionsDone] = useState(0);

  // Subject & Multi-Chapter Pack state
  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [subjectPickerOpen, setSubjectPickerOpen] = useState(false);
  const [chapters, setChapters] = useState([]);
  const [selectedChapterIds, setSelectedChapterIds] = useState([]);
  const [loadingChapters, setLoadingChapters] = useState(false);

  // Gathered Materials & AI Summary state
  const [materials, setMaterials] = useState([]);
  const [loadingMaterials, setLoadingMaterials] = useState(false);
  const [activeCategory, setActiveCategory] = useState("all");
  const [summary, setSummary] = useState(null);
  const [summarizingId, setSummarizingId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Timer countdown tick
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (timerMode === "focus") {
            setSessionsDone((s) => s + 1);
            toast.success("Focus session complete! Take a short break.", "Focus Complete");
          } else {
            toast.info("Break is over! Ready for the next focus session.", "Break Over");
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning, timerMode]);

  const switchTimerMode = (modeObj) => {
    setIsRunning(false);
    setTimerMode(modeObj.id);
    setSecondsLeft(modeObj.minutes * 60);
  };

  const resetTimer = () => {
    setIsRunning(false);
    const current = TIMER_MODES.find((m) => m.id === timerMode) || TIMER_MODES[0];
    setSecondsLeft(current.minutes * 60);
  };

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  // Load subjects (also refreshes when returning to screen)
  const fetchSubjects = useCallback(async () => {
    try {
      const res = await api.get("/api/subject/getSubject");
      const list = res.data?.subject || [];
      setSubjects(Array.isArray(list) ? list : []);
    } catch (_) {
      // ignore initial fetch error
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchSubjects();
    }, [fetchSubjects])
  );

  // Load chapters when subject changes
  const fetchChapters = useCallback(async (subId) => {
    if (!subId) {
      setChapters([]);
      setSelectedChapterIds([]);
      setMaterials([]);
      return;
    }
    setLoadingChapters(true);
    try {
      const res = await api.get(`/api/chapter/getchapter/${subId}`);
      const list = res.data?.chapter || [];
      setChapters(list);
      setSelectedChapterIds(list.map((c) => c._id));
    } catch (_) {
      setChapters([]);
      setSelectedChapterIds([]);
    } finally {
      setLoadingChapters(false);
    }
  }, []);

  useEffect(() => {
    fetchChapters(selectedSubject);
  }, [selectedSubject, fetchChapters]);

  // Gather materials across all selected chapters
  const gatherMaterials = useCallback(async (chapterIds) => {
    if (!chapterIds.length) {
      setMaterials([]);
      return;
    }
    setLoadingMaterials(true);
    try {
      const responses = await Promise.allSettled(
        chapterIds.map((chId) =>
          api.get("/api/material/materials", {
            params: { chapterId: chId, limit: 50 },
          })
        )
      );
      const merged = [];
      responses.forEach((r) => {
        if (r.status === "fulfilled") {
          const list = r.value.data?.materials || [];
          merged.push(...list);
        }
      });
      setMaterials(merged);
    } catch (_) {
      setMaterials([]);
    } finally {
      setLoadingMaterials(false);
    }
  }, []);

  useEffect(() => {
    gatherMaterials(selectedChapterIds);
  }, [selectedChapterIds, gatherMaterials]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchSubjects();
    if (selectedSubject) {
      await fetchChapters(selectedSubject);
    }
    setRefreshing(false);
  };

  const toggleChapter = (id) => {
    setSelectedChapterIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSummarizeFile = async (material) => {
    setSummarizingId(material._id);
    try {
      const res = await api.post(`/api/material/summarize-file/${material._id}`, {}, { timeout: 60000 });
      if (res.data?.success && res.data?.summary) {
        setSummary(res.data.summary);
        toast.success(res.data.cached ? "Loaded cached AI summary!" : "AI summary generated!");
      } else {
        toast.error("Could not generate summary for this file.", "AI Summary");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to summarize file.", "Summary Error");
    } finally {
      setSummarizingId(null);
    }
  };

  const selectedSubjectTitle =
    subjects.find((s) => s._id === selectedSubject)?.title || "-- Select Subject --";

  const filteredMaterials =
    activeCategory === "all"
      ? materials
      : materials.filter((m) => m.category === activeCategory);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="SmartPrep" />

      <ScrollView
        ref={scrollRef}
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
        {/* Top Section: Header Card + Study Focus Timer */}
        <View style={[styles.topGrid, isTablet && styles.topGridTablet]}>
          {/* Smart Exam Prep Hero Card */}
          <View style={[styles.card, isTablet && { flex: 1.4, justifyContent: "space-between" }]}>
            <View>
              <View style={styles.badge}>
                <Zap size={13} color={COLORS.violet} />
                <Text style={styles.badgeText}>Smart Exam Prep</Text>
              </View>

              <Text style={styles.heroTitle}>Gather everything for your exam in one view</Text>
              <Text style={styles.heroDesc}>
                Select your subject and chapters below to pull all notes, slides, and important
                questions together — summarize with AI or launch a quick quiz.
              </Text>
            </View>

            <View style={styles.heroBtnRow}>
              <PressableScale
                style={styles.violetBtn}
                onPress={() =>
                  navigation.navigate("AI Quiz", {
                    preselectedSubject: selectedSubject,
                    preselectedChapter: selectedChapterIds[0] || "",
                    preselectedMode: "mcq",
                  })
                }
              >
                <Target size={14} color={COLORS.paperRaised} />
                <Text style={styles.violetBtnText}>Practice MCQs</Text>
              </PressableScale>

              <PressableScale
                style={styles.outlineBtn}
                onPress={() =>
                  navigation.navigate("AI Quiz", {
                    preselectedSubject: selectedSubject,
                    preselectedChapter: selectedChapterIds[0] || "",
                    preselectedMode: "flashcards",
                  })
                }
              >
                <Layers size={14} color={COLORS.ink} />
                <Text style={styles.outlineBtnText}>Study Flashcards</Text>
              </PressableScale>
            </View>
          </View>

          {/* Built-in Study Focus Timer Card */}
          <View style={[styles.timerCard, isTablet && { flex: 1 }]}>
            <View style={styles.timerHeader}>
              <View style={styles.timerTitleRow}>
                <Timer size={15} color={COLORS.coral} />
                <Text style={styles.timerTitle}>Study Focus Timer</Text>
              </View>
              <View style={styles.sessionPill}>
                <Text style={styles.sessionText}>Sessions: {sessionsDone}</Text>
              </View>
            </View>

            <View style={styles.timerCenter}>
              <Text style={styles.timerDigits}>{formatTime(secondsLeft)}</Text>

              <View style={styles.modeRow}>
                {TIMER_MODES.map((m) => {
                  const active = timerMode === m.id;
                  return (
                    <TouchableOpacity
                      key={m.id}
                      style={[styles.modePill, active && styles.modePillActive]}
                      onPress={() => switchTimerMode(m)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.modeText, active && styles.modeTextActive]}>
                        {m.label} ({m.minutes}m)
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={styles.timerControls}>
              <PressableScale
                containerStyle={{ flex: 1 }}
                style={styles.startFocusBtn}
                onPress={() => setIsRunning((prev) => !prev)}
              >
                {isRunning ? (
                  <Pause size={15} color={COLORS.paperRaised} />
                ) : (
                  <Play size={15} color={COLORS.paperRaised} />
                )}
                <Text style={styles.startFocusText}>{isRunning ? "Pause" : "Start Focus"}</Text>
              </PressableScale>

              <TouchableOpacity
                style={styles.resetBtn}
                onPress={resetTimer}
                activeOpacity={0.75}
                accessibilityLabel="Reset timer"
              >
                <RotateCcw size={16} color={COLORS.paperRaised} />
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Card 1: Subject & Chapter Pack Selector */}
        <View style={styles.card}>
          <View style={[styles.selectorHeader, isTablet && styles.selectorHeaderTablet]}>
            <View style={styles.sectionTitleRow}>
              <BookOpen size={18} color={COLORS.violet} />
              <Text style={styles.sectionTitle}>1. Pick Subject & Exam Chapters</Text>
            </View>

            <View style={isTablet ? { width: 260 } : { width: "100%" }}>
              <TouchableOpacity
                style={[styles.dropdownBtn, subjectPickerOpen && styles.dropdownBtnOpen]}
                onPress={() => setSubjectPickerOpen((prev) => !prev)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.dropdownText, !selectedSubject && { color: COLORS.inkSoft }]}
                  numberOfLines={1}
                >
                  {selectedSubjectTitle}
                </Text>
                <ChevronDown
                  size={16}
                  color={subjectPickerOpen ? COLORS.violet : COLORS.inkSoft}
                  style={subjectPickerOpen ? { transform: [{ rotate: "180deg" }] } : undefined}
                />
              </TouchableOpacity>

              {subjectPickerOpen ? (
                <View style={styles.dropdownMenu}>
                  <ScrollView style={{ maxHeight: 220 }} nestedScrollEnabled>
                    <TouchableOpacity
                      style={[styles.optionRow, !selectedSubject && styles.optionRowActive]}
                      onPress={() => {
                        setSelectedSubject("");
                        setSubjectPickerOpen(false);
                      }}
                    >
                      <Text style={[styles.optionText, !selectedSubject && styles.optionTextActive]}>
                        -- Select Subject --
                      </Text>
                      {!selectedSubject ? <Check size={15} color={COLORS.violet} /> : null}
                    </TouchableOpacity>

                    {subjects.length === 0 ? (
                      <Text style={styles.noSubjectsText}>
                        No subjects yet. Create one in Subjects first.
                      </Text>
                    ) : (
                      subjects.map((sub) => {
                        const active = selectedSubject === sub._id;
                        return (
                          <TouchableOpacity
                            key={sub._id}
                            style={[styles.optionRow, active && styles.optionRowActive]}
                            onPress={() => {
                              setSelectedSubject(sub._id);
                              setActiveCategory("all");
                              setSubjectPickerOpen(false);
                            }}
                          >
                            <Text
                              style={[styles.optionText, active && styles.optionTextActive]}
                              numberOfLines={1}
                            >
                              {sub.title}
                            </Text>
                            {active ? <Check size={15} color={COLORS.violet} /> : null}
                          </TouchableOpacity>
                        );
                      })
                    )}
                  </ScrollView>
                </View>
              ) : null}
            </View>
          </View>

          {selectedSubject ? (
            <View style={styles.chaptersSection}>
              {loadingChapters ? (
                <View style={styles.inlineLoader}>
                  <ActivityIndicator size="small" color={COLORS.violet} />
                  <Text style={styles.mutedText}>Loading chapters...</Text>
                </View>
              ) : chapters.length === 0 ? (
                <Text style={styles.mutedText}>No chapters found in this subject yet.</Text>
              ) : (
                <>
                  <View style={styles.chapterMetaRow}>
                    <Text style={styles.mutedText}>
                      Selected {selectedChapterIds.length} of {chapters.length} chapters
                    </Text>
                    <View style={styles.chapterActionLinks}>
                      <TouchableOpacity
                        onPress={() => setSelectedChapterIds(chapters.map((c) => c._id))}
                      >
                        <Text style={styles.selectAllText}>Select All</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setSelectedChapterIds([])}>
                        <Text style={styles.clearText}>Clear</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.chapterPillsWrap}>
                    {chapters.map((ch) => {
                      const active = selectedChapterIds.includes(ch._id);
                      return (
                        <TouchableOpacity
                          key={ch._id}
                          style={[styles.chapterPill, active && styles.chapterPillActive]}
                          onPress={() => toggleChapter(ch._id)}
                          activeOpacity={0.8}
                        >
                          <Text style={[styles.chapterPillText, active && styles.chapterPillTextActive]}>
                            {ch.title}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </>
              )}
            </View>
          ) : null}
        </View>

        {/* AI File Summary Card */}
        {summary ? (
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}>
              <View style={styles.summaryTitleRow}>
                <View style={styles.summaryIconBox}>
                  <Sparkles size={16} color={COLORS.violet} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.summaryTitle}>AI File Summary</Text>
                  <Text style={styles.summarySub} numberOfLines={1}>
                    {summary.fileName
                      ? `Summary of: ${summary.fileName}`
                      : "Generated from your study file"}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={() => setSummary(null)}
                style={styles.closeSummaryBtn}
                accessibilityLabel="Close summary"
              >
                <X size={16} color={COLORS.inkSoft} />
              </TouchableOpacity>
            </View>

            {summary.overview ? <Text style={styles.summaryOverview}>{summary.overview}</Text> : null}

            <View style={[styles.summaryGrid, isTablet && styles.summaryGridTablet]}>
              {summary.keyTakeaways?.length > 0 ? (
                <View style={[styles.summarySubBox, isTablet && { flex: 1 }]}>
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
                <View style={[styles.summarySubBox, isTablet && { flex: 1 }]}>
                  <View style={styles.subBoxHead}>
                    <Lightbulb size={14} color={COLORS.coral} />
                    <Text style={[styles.subBoxTitle, { color: COLORS.coral }]}>
                      IMPORTANT CONCEPTS
                    </Text>
                  </View>
                  {summary.importantConcepts.map((item, idx) => (
                    <Text key={idx} style={styles.bulletText}>
                      • {item}
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>

            {summary.examTips?.length > 0 ? (
              <View style={styles.examTipsBox}>
                <Text style={[styles.subBoxTitle, { color: COLORS.mint, marginBottom: 6 }]}>
                  QUICK EXAM TIPS
                </Text>
                {summary.examTips.map((tip, idx) => (
                  <Text key={idx} style={styles.bulletText}>
                    • {tip}
                  </Text>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Card 2: Gathered Exam Study Materials */}
        {selectedSubject ? (
          <View style={styles.card}>
            <View style={styles.materialsHead}>
              <Text style={styles.sectionTitle}>
                2. Exam Study Materials ({filteredMaterials.length})
              </Text>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryTabsRow}
              >
                {CATEGORY_TABS.map((tab) => {
                  const count =
                    tab.id === "all"
                      ? materials.length
                      : materials.filter((m) => m.category === tab.id).length;
                  const active = activeCategory === tab.id;
                  return (
                    <TouchableOpacity
                      key={tab.id}
                      style={[styles.catTab, active && styles.catTabActive]}
                      onPress={() => setActiveCategory(tab.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.catTabText, active && styles.catTabTextActive]}>
                        {tab.label} ({count})
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>

            {loadingMaterials ? (
              <View style={styles.materialsLoader}>
                <ActivityIndicator size="small" color={COLORS.violet} />
                <Text style={styles.materialsLoaderText}>Gathering exam materials...</Text>
              </View>
            ) : filteredMaterials.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>
                  No materials found for the selected chapters/category.
                </Text>
              </View>
            ) : (
              <View style={[styles.materialsGrid, isTablet && styles.materialsGridTablet]}>
                {filteredMaterials.map((mat) => {
                  const meta = getCategoryMeta(mat.category);
                  const Icon = meta.icon;
                  const isSummarizing = summarizingId === mat._id;

                  return (
                    <View
                      key={mat._id}
                      style={[styles.materialCard, isTablet && styles.materialCardHalf]}
                    >
                      <View style={styles.materialTop}>
                        <View style={[styles.materialBadge, { backgroundColor: meta.bg }]}>
                          <Icon size={12} color={meta.color} />
                          <Text style={[styles.materialBadgeText, { color: meta.color }]}>
                            {meta.label}
                          </Text>
                        </View>
                        {mat.createdAt ? (
                          <Text style={styles.materialDate}>
                            {new Date(mat.createdAt).toLocaleDateString()}
                          </Text>
                        ) : null}
                      </View>

                      <Text style={styles.materialName} numberOfLines={2}>
                        {mat.fileName || "Untitled File"}
                      </Text>

                      <View style={styles.materialActions}>
                        {mat.fileUrl ? (
                          <TouchableOpacity
                            style={styles.viewBtn}
                            onPress={() => WebBrowser.openBrowserAsync(mat.fileUrl)}
                            activeOpacity={0.8}
                          >
                            <ExternalLink size={13} color={COLORS.violet} />
                            <Text style={styles.viewBtnText}>View</Text>
                          </TouchableOpacity>
                        ) : null}

                        <TouchableOpacity
                          style={[styles.summarizeBtn, isSummarizing && { opacity: 0.6 }]}
                          onPress={() => handleSummarizeFile(mat)}
                          disabled={isSummarizing}
                          activeOpacity={0.8}
                        >
                          {isSummarizing ? (
                            <ActivityIndicator size="small" color={COLORS.paperRaised} />
                          ) : (
                            <Sparkles size={13} color={COLORS.paperRaised} />
                          )}
                          <Text style={styles.summarizeBtnText}>
                            {isSummarizing ? "Summarizing..." : "AI Summary"}
                          </Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { flexGrow: 1, paddingTop: SPACING.md, paddingBottom: 32, gap: 16 },

  topGrid: { gap: 16 },
  topGridTablet: { flexDirection: "row", alignItems: "stretch" },

  card: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 18,
    ...SHADOWS.xs,
  },
  badge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.violetTint,
    marginBottom: 10,
  },
  badgeText: { fontFamily: FONTS.sansSemi, fontSize: fs(11.5), color: COLORS.violet },
  heroTitle: { fontFamily: FONTS.display, fontSize: fs(21), color: COLORS.ink, lineHeight: fs(27) },
  heroDesc: {
    fontFamily: FONTS.sans,
    fontSize: fs(12.5),
    color: COLORS.inkSoft,
    lineHeight: fs(19),
    marginTop: 6,
  },
  heroBtnRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 16 },
  violetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.violet,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
  },
  violetBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.paperRaised },
  outlineBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
  },
  outlineBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.ink },

  // Focus Timer Card
  timerCard: {
    backgroundColor: COLORS.ink,
    borderRadius: RADIUS.md,
    padding: 18,
    justifyContent: "space-between",
    gap: 14,
  },
  timerHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  timerTitleRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  timerTitle: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: "rgba(241, 238, 251, 0.85)" },
  sessionPill: {
    backgroundColor: "rgba(255, 255, 255, 0.12)",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  sessionText: { fontFamily: FONTS.sansSemi, fontSize: fs(11), color: COLORS.mint },
  timerCenter: { alignItems: "center", marginVertical: 4 },
  timerDigits: {
    fontFamily: FONTS.display,
    fontSize: fs(40),
    color: COLORS.paperRaised,
    letterSpacing: 1,
  },
  modeRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 6, marginTop: 10 },
  modePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  modePillActive: { backgroundColor: COLORS.violet },
  modeText: { fontFamily: FONTS.sansSemi, fontSize: fs(11), color: "rgba(255, 255, 255, 0.78)" },
  modeTextActive: { color: COLORS.paperRaised },
  timerControls: { flexDirection: "row", alignItems: "center", gap: 8 },
  startFocusBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: COLORS.coral,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: RADIUS.sm,
  },
  startFocusText: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.paperRaised },
  resetBtn: {
    padding: 11,
    borderRadius: RADIUS.sm,
    backgroundColor: "rgba(255, 255, 255, 0.14)",
    alignItems: "center",
    justifyContent: "center",
  },

  // Selector Card
  selectorHeader: { gap: 12 },
  selectorHeaderTablet: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { fontFamily: FONTS.display, fontSize: fs(16.5), color: COLORS.ink },
  dropdownBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.paper,
    borderWidth: 1.5,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
    gap: 8,
  },
  dropdownBtnOpen: {
    borderColor: COLORS.violet,
    backgroundColor: COLORS.paperRaised,
  },
  dropdownText: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.ink, flex: 1 },
  dropdownMenu: {
    marginTop: 6,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingVertical: 4,
    paddingHorizontal: 4,
    ...SHADOWS.sm,
  },
  chaptersSection: { marginTop: 14, gap: 10 },
  inlineLoader: { flexDirection: "row", alignItems: "center", gap: 8 },
  mutedText: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft },
  chapterMetaRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  chapterActionLinks: { flexDirection: "row", gap: 14 },
  selectAllText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.violet },
  clearText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.inkSoft },
  chapterPillsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chapterPill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  chapterPillActive: { backgroundColor: COLORS.violet, borderColor: COLORS.violet },
  chapterPillText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.inkSoft },
  chapterPillTextActive: { color: COLORS.paperRaised },

  // AI Summary Card
  summaryCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.violetBorder,
    borderRadius: RADIUS.md,
    padding: 18,
    gap: 12,
    ...SHADOWS.sm,
  },
  summaryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  summaryTitleRow: { flexDirection: "row", alignItems: "center", gap: 10, flex: 1 },
  summaryIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryTitle: { fontFamily: FONTS.display, fontSize: fs(15.5), color: COLORS.ink },
  summarySub: { fontFamily: FONTS.sans, fontSize: fs(11.5), color: COLORS.inkSoft },
  closeSummaryBtn: { padding: 6 },
  summaryOverview: { fontFamily: FONTS.sans, fontSize: fs(13), color: COLORS.ink, lineHeight: fs(20) },
  summaryGrid: { gap: 12 },
  summaryGridTablet: { flexDirection: "row" },
  summarySubBox: { backgroundColor: COLORS.paper, borderRadius: RADIUS.sm, padding: 14, gap: 6 },
  subBoxHead: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 2 },
  subBoxTitle: { fontFamily: FONTS.sansBold, fontSize: fs(11), letterSpacing: 0.6 },
  bulletText: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft, lineHeight: fs(18) },
  examTipsBox: { backgroundColor: COLORS.mintTint, borderRadius: RADIUS.sm, padding: 14, gap: 4 },

  // Materials Card
  materialsHead: {
    gap: 12,
    paddingBottom: 14,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  categoryTabsRow: { gap: 8, paddingVertical: 2 },
  catTab: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
    backgroundColor: COLORS.paper,
  },
  catTabActive: { backgroundColor: COLORS.violet },
  catTabText: { fontFamily: FONTS.sansSemi, fontSize: fs(11.5), color: COLORS.inkSoft },
  catTabTextActive: { color: COLORS.paperRaised },
  materialsLoader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 28,
  },
  materialsLoaderText: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.inkSoft },
  emptyBox: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    padding: 24,
    alignItems: "center",
  },
  emptyText: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft, textAlign: "center" },
  materialsGrid: { gap: 12 },
  materialsGridTablet: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  materialCard: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    padding: 14,
    gap: 10,
  },
  materialCardHalf: { width: "48.8%" },
  materialTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  materialBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  materialBadgeText: { fontFamily: FONTS.sansSemi, fontSize: fs(10.5) },
  materialDate: { fontFamily: FONTS.sans, fontSize: fs(10.5), color: COLORS.inkSoft },
  materialName: { fontFamily: FONTS.display, fontSize: fs(14), color: COLORS.ink },
  materialActions: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  viewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },
  viewBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(11.5), color: COLORS.violet },
  summarizeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.violet,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },
  summarizeBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(11.5), color: COLORS.paperRaised },

  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  optionRowActive: { backgroundColor: COLORS.violetTint },
  optionText: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.ink, flex: 1 },
  optionTextActive: { color: COLORS.violet },
  noSubjectsText: {
    fontFamily: FONTS.sans,
    fontSize: fs(12.5),
    color: COLORS.inkSoft,
    textAlign: "center",
    paddingVertical: 14,
  },
});
