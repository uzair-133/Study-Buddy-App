import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Award, CheckCircle2, RotateCcw, Sparkles } from "lucide-react-native";
import api from "../../api/axios";
import TopBar from "../../components/TopBar";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, RADIUS, SPACING, fs } from "../../constants/theme";

export default function QuizScreen({ navigation, route }) {
  const { horizontalPadding, maxContentWidth } = useResponsive();
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [count, setCount] = useState(5);
  const [generating, setGenerating] = useState(false);

  const [activeQuiz, setActiveQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [history, setHistory] = useState([]);

  const loadHistory = useCallback(async () => {
    try {
      const res = await api.get("/api/quiz/history");
      setHistory(res.data?.quizzes || []);
    } catch (_) {
      // ignore initial history load error
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  useEffect(() => {
    const incoming = route?.params?.generatedQuiz;
    if (incoming?.questions?.length) {
      setActiveQuiz(incoming);
      setTopic(route?.params?.topic || incoming.topic || "");
      setAnswers({});
      setSubmitted(false);
    }
  }, [route?.params?.generatedQuiz, route?.params?.topic]);

  const handleGenerate = async () => {
    if (!topic.trim()) {
      Alert.alert("Topic Required", "Enter a topic or chapter name to generate a quiz.");
      return;
    }
    setGenerating(true);
    try {
      const res = await api.post("/api/quiz/generate", {
        topic: topic.trim(),
        difficulty,
        numQuestions: count,
        mode: "mcq",
      });
      const quiz = res.data?.quiz || res.data;
      if (quiz?.questions?.length) {
        setActiveQuiz(quiz);
        setAnswers({});
        setSubmitted(false);
        loadHistory();
      } else {
        Alert.alert("Error", "No questions were returned. Please try another topic.");
      }
    } catch (err) {
      Alert.alert("AI Error", err.response?.data?.message || "Could not generate quiz.");
    } finally {
      setGenerating(false);
    }
  };

  const calculateScore = () => {
    if (!activeQuiz?.questions) return 0;
    return activeQuiz.questions.reduce((acc, q, idx) => {
      return acc + (answers[idx] === q.correctAnswer ? 1 : 0);
    }, 0);
  };

  const handleSubmitQuiz = async () => {
    setSubmitted(true);
    if (activeQuiz?._id) {
      try {
        await api.post(`/api/quiz/submit/${activeQuiz._id}`, {
          score: calculateScore(),
          totalQuestions: activeQuiz.questions.length,
          userAnswers: answers,
        });
        loadHistory();
      } catch (_) {
        // non-blocking save
      }
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="AI Quiz" />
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
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.title}>AI Quiz Generator</Text>
        <Text style={styles.sub}>Generate instant practice MCQs powered by Gemini AI.</Text>

        {!activeQuiz ? (
          <>
            <View style={styles.card}>
              <Text style={styles.label}>Topic or Chapter</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Photosynthesis, Operating Systems..."
                placeholderTextColor={COLORS.inkSoft}
                value={topic}
                onChangeText={setTopic}
              />

              <Text style={styles.label}>Difficulty</Text>
              <View style={styles.row}>
                {["easy", "medium", "hard"].map((lvl) => (
                  <TouchableOpacity
                    key={lvl}
                    style={[styles.chip, difficulty === lvl && styles.chipActive]}
                    onPress={() => setDifficulty(lvl)}
                  >
                    <Text style={[styles.chipText, difficulty === lvl && styles.chipTextActive]}>
                      {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.label}>Questions</Text>
              <View style={styles.row}>
                {[5, 10].map((num) => (
                  <TouchableOpacity
                    key={num}
                    style={[styles.chip, count === num && styles.chipActive]}
                    onPress={() => setCount(num)}
                  >
                    <Text style={[styles.chipText, count === num && styles.chipTextActive]}>
                      {num} MCQs
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity
                style={[styles.primaryBtn, generating && { opacity: 0.7 }]}
                onPress={handleGenerate}
                disabled={generating}
              >
                {generating ? (
                  <ActivityIndicator color={COLORS.paperRaised} />
                ) : (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                    <Sparkles size={18} color={COLORS.paperRaised} />
                    <Text style={styles.primaryBtnText}>Generate Quiz</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

            {history.length > 0 ? (
              <View style={{ marginTop: 22 }}>
                <Text style={styles.sectionTitle}>Recent Quizzes</Text>
                {history.slice(0, 5).map((item) => (
                  <View key={item._id} style={styles.historyCard}>
                    <Award size={18} color={COLORS.emerald} />
                    <View style={{ flex: 1 }}>
                      <Text style={styles.historyTitle} numberOfLines={1}>
                        {item.topic || item.title || "Practice Quiz"}
                      </Text>
                      <Text style={styles.historyMeta}>
                        {item.questions?.length || item.totalQuestions || 0} Questions
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}
          </>
        ) : (
          <View>
            <View style={styles.quizTopBar}>
              <Text style={styles.sectionTitle} numberOfLines={1}>
                {activeQuiz.topic || topic}
              </Text>
              <TouchableOpacity
                onPress={() => setActiveQuiz(null)}
                style={styles.resetBtn}
              >
                <RotateCcw size={15} color={COLORS.violet} />
                <Text style={styles.resetText}>New</Text>
              </TouchableOpacity>
            </View>

            {submitted ? (
              <View style={styles.scoreCard}>
                <CheckCircle2 size={28} color={COLORS.emerald} />
                <Text style={styles.scoreText}>
                  Score: {calculateScore()} / {activeQuiz.questions.length}
                </Text>
              </View>
            ) : null}

            {activeQuiz.questions.map((q, qIdx) => (
              <View key={qIdx} style={styles.qCard}>
                <Text style={styles.qText}>
                  {qIdx + 1}. {q.question}
                </Text>
                {(q.options || []).map((opt, oIdx) => {
                  const selected = answers[qIdx] === opt;
                  const isCorrect = submitted && opt === q.correctAnswer;
                  const isWrong = submitted && selected && opt !== q.correctAnswer;
                  return (
                    <TouchableOpacity
                      key={oIdx}
                      disabled={submitted}
                      onPress={() => setAnswers((prev) => ({ ...prev, [qIdx]: opt }))}
                      style={[
                        styles.optBtn,
                        selected && styles.optSelected,
                        isCorrect && styles.optCorrect,
                        isWrong && styles.optWrong,
                      ]}
                    >
                      <Text
                        style={[
                          styles.optText,
                          (selected || isCorrect) && { fontFamily: FONTS.sansBold },
                        ]}
                      >
                        {opt}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ))}

            {!submitted ? (
              <TouchableOpacity style={styles.primaryBtn} onPress={handleSubmitQuiz}>
                <Text style={styles.primaryBtnText}>Submit Answers</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { paddingTop: SPACING.md, paddingBottom: 36 },
  title: { fontFamily: FONTS.display, fontSize: fs(20), color: COLORS.ink },
  sub: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft, marginTop: 4, marginBottom: SPACING.md },
  card: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  label: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.ink, marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FONTS.sans,
    fontSize: fs(13.5),
    color: COLORS.ink,
  },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    flex: 1,
    minWidth: 80,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
    alignItems: "center",
  },
  chipActive: { backgroundColor: COLORS.violet, borderColor: COLORS.violet },
  chipText: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.inkSoft },
  chipTextActive: { color: COLORS.paperRaised },
  primaryBtn: {
    backgroundColor: COLORS.violet,
    paddingVertical: 13,
    borderRadius: RADIUS.md,
    alignItems: "center",
    marginTop: 18,
  },
  primaryBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(14), color: COLORS.paperRaised },
  sectionTitle: { fontFamily: FONTS.display, fontSize: fs(16), color: COLORS.ink, marginBottom: 10 },
  historyCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 8,
  },
  historyTitle: { fontFamily: FONTS.sansSemi, fontSize: fs(13.5), color: COLORS.ink },
  historyMeta: { fontFamily: FONTS.sans, fontSize: fs(11.5), color: COLORS.inkSoft },
  quizTopBar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  resetBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  resetText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.violet },
  scoreCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: COLORS.emeraldTint,
    padding: 14,
    borderRadius: RADIUS.md,
    marginBottom: 14,
  },
  scoreText: { fontFamily: FONTS.display, fontSize: fs(18), color: COLORS.emerald },
  qCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 12,
  },
  qText: { fontFamily: FONTS.sansBold, fontSize: 14, color: COLORS.ink, marginBottom: 10, lineHeight: 20 },
  optBtn: {
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
    borderRadius: RADIUS.sm,
    padding: 12,
    marginBottom: 8,
  },
  optSelected: { borderColor: COLORS.violet, backgroundColor: COLORS.violetTint },
  optCorrect: { borderColor: COLORS.emerald, backgroundColor: COLORS.emeraldTint },
  optWrong: { borderColor: COLORS.danger, backgroundColor: COLORS.dangerTint },
  optText: { fontFamily: FONTS.sans, fontSize: 13, color: COLORS.ink },
});
