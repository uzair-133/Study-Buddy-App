import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ArrowRight, ChevronDown, History, Sparkles, X } from "lucide-react-native";
import api from "../api/axios";
import { useToast } from "../context/ToastContext";
import { COLORS, FONTS, RADIUS, SHADOWS, fs } from "../constants/theme";

const DIFFICULTIES = [
  { label: "Easy", value: "easy" },
  { label: "Medium", value: "medium" },
  { label: "Hard", value: "difficult" },
];

const MODES = [
  { label: "MCQ Quiz", value: "mcq" },
  { label: "Questions Only", value: "question" },
  { label: "Flashcards", value: "flashcards" },
];

const QUESTION_COUNTS = [
  { label: "5 Qs", value: 5 },
  { label: "10 Qs", value: 10 },
  { label: "15 Qs", value: 15 },
];

// 1-to-1 match of Frontend/src/Components/dashboard/student/YourQuiz.jsx
export default function QuizGeneratorCard({ navigation, refreshTrigger = 0 }) {
  const toast = useToast();
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [difficulty, setDifficulty] = useState(DIFFICULTIES[1]); // Medium
  const [mode, setMode] = useState(null);
  const [questionCount, setQuestionCount] = useState(QUESTION_COUNTS[1]); // 10 Qs
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [recentQuizzes, setRecentQuizzes] = useState([]);

  // Clean bottom picker modal
  const [picker, setPicker] = useState(null); // { title, options, onSelect }

  useEffect(() => {
    api
      .get("/api/subject/getSubject")
      .then((res) => {
        const list = res.data?.subject || res.data?.subjects || [];
        setSubjects(Array.isArray(list) ? list : []);
      })
      .catch(() => {});

    api
      .get("/api/quiz/history")
      .then((res) => {
        setRecentQuizzes((res.data?.quizzes || []).slice(0, 3));
      })
      .catch(() => {});
  }, [refreshTrigger]);

  useEffect(() => {
    if (!selectedSubject?._id) {
      setChapters([]);
      setSelectedChapter(null);
      return;
    }
    setLoadingChapters(true);
    setSelectedChapter(null);
    api
      .get(`/api/chapter/getchapter/${selectedSubject._id}`)
      .then((res) => {
        const list = res.data?.chapter || res.data?.chapters || [];
        setChapters(Array.isArray(list) ? list : []);
      })
      .catch(() => setChapters([]))
      .finally(() => setLoadingChapters(false));
  }, [selectedSubject]);

  const handleGenerate = async () => {
    if (!selectedSubject) {
      toast.info("Please select a subject first.", "Select Subject");
      return;
    }
    const chosenMode = mode?.value || "mcq";
    setGenerating(true);
    try {
      const endpoint = chosenMode === "flashcards" ? "/api/quiz/flashcards" : "/api/quiz/generate";
      const res = await api.post(
        endpoint,
        {
          subjectId: selectedSubject._id,
          chapterId: selectedChapter?._id || undefined,
          difficulty: difficulty.value,
          questionCount: questionCount.value,
          mode: chosenMode,
        },
        { timeout: 60000 }
      );
      if (chosenMode === "flashcards") {
        toast.success(res.data?.cached ? "Loaded cached flashcards!" : "Flashcards generated!");
        navigation.navigate("AI Quiz", {
          initialFlashcards: res.data,
          preselectedSubject: selectedSubject._id,
          preselectedChapter: selectedChapter?._id || "",
          preselectedMode: "flashcards",
        });
      } else {
        toast.success("Quiz generated!");
        navigation.navigate("AI Quiz", {
          initialQuiz: res.data?.quiz || res.data,
          preselectedSubject: selectedSubject._id,
          preselectedChapter: selectedChapter?._id || "",
          preselectedMode: chosenMode,
        });
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not generate quiz.", "AI Quiz Error");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Sparkles size={20} color={COLORS.violet} />
        <Text style={styles.title}>AI Quiz Generator</Text>
      </View>

      <TouchableOpacity
        style={styles.openLinkRow}
        onPress={() => navigation.navigate("AI Quiz")}
        activeOpacity={0.75}
      >
        <Text style={styles.openLink}>Open Generator</Text>
        <ArrowRight size={15} color={COLORS.violet} />
      </TouchableOpacity>

      <Text style={styles.desc}>
        Pick a subject and chapter — StowRack Study will generate an instant quiz to test your
        knowledge.
      </Text>

      {/* Select Subject */}
      <TouchableOpacity
        style={styles.selectPill}
        onPress={() =>
          setPicker({
            title: "Select Subject",
            options: subjects.map((s) => ({ label: s.title, value: s })),
            onSelect: (opt) => setSelectedSubject(opt.value),
          })
        }
        activeOpacity={0.8}
      >
        <Text style={[styles.selectText, !selectedSubject && styles.placeholder]} numberOfLines={1}>
          {selectedSubject ? selectedSubject.title : "Select Subject"}
        </Text>
        <ChevronDown size={17} color={COLORS.ink} />
      </TouchableOpacity>

      {/* Select Chapter */}
      <TouchableOpacity
        style={[styles.selectPill, !selectedSubject && styles.disabledPill]}
        disabled={!selectedSubject}
        onPress={() =>
          setPicker({
            title: "Select Chapter",
            options: chapters.map((c) => ({ label: c.title, value: c })),
            onSelect: (opt) => setSelectedChapter(opt.value),
          })
        }
        activeOpacity={0.8}
      >
        <Text
          style={[styles.selectText, !selectedChapter && styles.placeholder]}
          numberOfLines={1}
        >
          {loadingChapters
            ? "Loading chapters..."
            : selectedChapter
            ? selectedChapter.title
            : "Select Chapter"}
        </Text>
        <ChevronDown size={17} color={selectedSubject ? COLORS.ink : COLORS.inkSoft} />
      </TouchableOpacity>

      {/* Difficulty */}
      <TouchableOpacity
        style={[styles.selectPill, { alignSelf: "flex-start", minWidth: 140 }]}
        onPress={() =>
          setPicker({
            title: "Select Difficulty",
            options: DIFFICULTIES,
            onSelect: (opt) => setDifficulty(opt),
          })
        }
        activeOpacity={0.8}
      >
        <Text style={styles.selectText}>{difficulty.label}</Text>
        <ChevronDown size={17} color={COLORS.ink} />
      </TouchableOpacity>

      {/* Mode + Question Count Row */}
      <View style={styles.inlineRow}>
        <TouchableOpacity
          style={[styles.selectPill, { flex: 1.2, marginBottom: 0 }]}
          onPress={() =>
            setPicker({
              title: "Select Mode",
              options: MODES,
              onSelect: (opt) => setMode(opt),
            })
          }
          activeOpacity={0.8}
        >
          <Text style={[styles.selectText, !mode && styles.placeholder]} numberOfLines={1}>
            {mode ? mode.label : "Mode"}
          </Text>
          <ChevronDown size={17} color={COLORS.ink} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.selectPill, { flex: 0.9, marginBottom: 0 }]}
          onPress={() =>
            setPicker({
              title: "Number of Questions",
              options: QUESTION_COUNTS,
              onSelect: (opt) => setQuestionCount(opt),
            })
          }
          activeOpacity={0.8}
        >
          <Text style={styles.selectText}>{questionCount.label}</Text>
          <ChevronDown size={17} color={COLORS.ink} />
        </TouchableOpacity>
      </View>

      {/* Generate CTA */}
      <TouchableOpacity
        style={[styles.generateBtn, generating && { opacity: 0.7 }]}
        onPress={handleGenerate}
        disabled={generating}
        activeOpacity={0.85}
      >
        {generating ? (
          <ActivityIndicator color={COLORS.paperRaised} size="small" />
        ) : (
          <>
            <Sparkles size={16} color={COLORS.paperRaised} />
            <Text style={styles.generateText}>
              {mode?.value === "flashcards" ? "Generate Flashcards" : "Generate Quiz Now"}
            </Text>
          </>
        )}
      </TouchableOpacity>

      {/* Recent Quizzes List matching Frontend/src/Components/dashboard/student/YourQuiz.jsx */}
      <View style={styles.recentWrap}>
        <View style={styles.recentHeader}>
          <History size={14} color={COLORS.violet} />
          <Text style={styles.recentTitle}>Recent Quizzes</Text>
        </View>

        {recentQuizzes.length === 0 ? (
          <Text style={styles.recentEmpty}>No quizzes taken yet.</Text>
        ) : (
          <View style={styles.recentList}>
            {recentQuizzes.map((quiz) => {
              const diffLabel = quiz.difficulty
                ? quiz.difficulty.charAt(0).toUpperCase() + quiz.difficulty.slice(1)
                : "Medium";
              const rightLabel =
                quiz.mode === "mcq" && quiz.status === "completed"
                  ? `${quiz.score}/${quiz.totalQuestions}`
                  : diffLabel;

              return (
                <TouchableOpacity
                  key={quiz._id}
                  style={styles.recentRow}
                  activeOpacity={0.8}
                  onPress={() =>
                    navigation.navigate("AI Quiz", {
                      openQuizId: quiz._id,
                      _ts: Date.now(),
                    })
                  }
                >
                  <View style={styles.recentLeft}>
                    <View style={styles.modeBadge}>
                      <Text style={styles.modeBadgeText}>
                        {quiz.mode === "mcq" ? "MCQ" : "QUESTIONS"}
                      </Text>
                    </View>
                    <Text style={styles.recentName} numberOfLines={1}>
                      {quiz.chapterName || quiz.subjectName || "Custom Quiz"}
                    </Text>
                  </View>

                  <View style={styles.diffBadge}>
                    <Text style={styles.diffBadgeText}>{rightLabel}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </View>

      {/* Clean Picker Modal */}
      <Modal
        visible={Boolean(picker)}
        transparent
        animationType="fade"
        onRequestClose={() => setPicker(null)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setPicker(null)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{picker?.title}</Text>
              <TouchableOpacity onPress={() => setPicker(null)}>
                <X size={20} color={COLORS.inkSoft} />
              </TouchableOpacity>
            </View>
            <ScrollView style={{ maxHeight: 280 }}>
              {picker?.options?.length === 0 ? (
                <Text style={styles.modalEmpty}>No options available yet.</Text>
              ) : (
                picker?.options?.map((opt, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={styles.modalOption}
                    onPress={() => {
                      picker.onSelect(opt);
                      setPicker(null);
                    }}
                  >
                    <Text style={styles.modalOptionText}>{opt.label}</Text>
                  </TouchableOpacity>
                ))
              )}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 18,
    ...SHADOWS.xs,
  },
  headerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontFamily: FONTS.display, fontSize: fs(18), color: COLORS.ink },
  openLinkRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
    marginBottom: 10,
    alignSelf: "flex-start",
  },
  openLink: { fontFamily: FONTS.display, fontSize: fs(12.5), color: COLORS.violet },
  desc: {
    fontFamily: FONTS.sans,
    fontSize: fs(12.5),
    lineHeight: fs(19),
    color: COLORS.inkSoft,
    marginBottom: 14,
  },
  selectPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.full,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 10,
    gap: 8,
  },
  disabledPill: { opacity: 0.6 },
  selectText: { flex: 1, fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.ink },
  placeholder: { color: COLORS.inkSoft },
  inlineRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 14 },
  generateBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: COLORS.violet,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADIUS.full,
    ...SHADOWS.sm,
  },
  generateText: { fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.paperRaised },
  recentWrap: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  recentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  recentTitle: {
    fontFamily: FONTS.sansBold,
    fontSize: fs(12),
    color: COLORS.inkSoft,
  },
  recentEmpty: {
    fontFamily: FONTS.sans,
    fontSize: fs(12),
    color: COLORS.inkSoft,
    fontStyle: "italic",
  },
  recentList: { gap: 8 },
  recentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    backgroundColor: COLORS.paper,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  recentLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  modeBadge: {
    backgroundColor: COLORS.paperRaised,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  modeBadgeText: {
    fontFamily: FONTS.sansBold,
    fontSize: fs(10),
    color: COLORS.violet,
  },
  recentName: {
    flex: 1,
    fontFamily: FONTS.sansSemi,
    fontSize: fs(12.5),
    color: COLORS.ink,
  },
  diffBadge: {
    backgroundColor: COLORS.paperRaised,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  diffBadgeText: {
    fontFamily: FONTS.sansSemi,
    fontSize: fs(11),
    color: COLORS.inkSoft,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(36, 27, 58, 0.4)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: COLORS.paperRaised,
    borderTopLeftRadius: RADIUS.lg,
    borderTopRightRadius: RADIUS.lg,
    padding: 20,
    paddingBottom: 28,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  modalTitle: { fontFamily: FONTS.display, fontSize: fs(17), color: COLORS.ink },
  modalEmpty: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft, paddingVertical: 16, textAlign: "center" },
  modalOption: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  modalOptionText: { fontFamily: FONTS.sansSemi, fontSize: fs(13.5), color: COLORS.ink },
});
