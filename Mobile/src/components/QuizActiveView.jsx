import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  FileText,
  Lightbulb,
  MessageSquare,
  Send,
} from "lucide-react-native";
import { COLORS, FONTS, RADIUS, SHADOWS, fs } from "../constants/theme";

const LETTERS = ["A", "B", "C", "D"];

// 1-to-1 match of Frontend ActiveQuiz.jsx + Mcq.jsx + QuestionQuiz.jsx
export default function QuizActiveView({
  currentQuiz,
  setActiveTab,
  userAnswers,
  currentQuestionIdx,
  setCurrentQuestionIdx,
  submittedResult,
  submittingQuiz,
  handleSelectOption,
  handleSubmitQuiz,
  setSubmittedResult,
  setUserAnswers,
  chatMessages,
  chatInput,
  setChatInput,
  sendingChat,
  handleAskAssistant,
  handleSendChatForm,
  isTablet,
}) {
  if (!currentQuiz) return null;

  const questions = currentQuiz.questions || [];
  const currentQ = questions[currentQuestionIdx];

  return (
    <View style={styles.wrap}>
      {/* Active Quiz Header Bar */}
      <View style={styles.headerBar}>
        <View style={{ flex: 1 }}>
          <View style={styles.badgeRow}>
            <View style={[styles.badge, { backgroundColor: COLORS.violetTint }]}>
              <Text style={[styles.badgeText, { color: COLORS.violet }]}>
                {currentQuiz.mode === "mcq" ? "MCQ MODE" : "QUESTIONS MODE"}
              </Text>
            </View>
            <View style={[styles.badge, { backgroundColor: COLORS.mintTint }]}>
              <Text style={[styles.badgeText, { color: COLORS.mint }]}>
                {String(currentQuiz.difficulty || "medium").toUpperCase()}
              </Text>
            </View>
          </View>
          <Text style={styles.quizTitle} numberOfLines={2}>
            {currentQuiz.chapterName || currentQuiz.subjectName || "Generated Quiz"}
          </Text>
        </View>

        <TouchableOpacity
          style={styles.newQuizBtn}
          onPress={() => setActiveTab("setup")}
          activeOpacity={0.8}
        >
          <Text style={styles.newQuizText}>+ New Quiz</Text>
        </TouchableOpacity>
      </View>

      {/* ==================== MCQ MODE ==================== */}
      {currentQuiz.mode === "mcq" && !submittedResult && currentQ ? (
        <View style={styles.mcqCard}>
          {/* Progress */}
          <View style={styles.progressWrap}>
            <View style={styles.progressHead}>
              <Text style={styles.progressText}>
                Question {currentQuestionIdx + 1} of {questions.length}
              </Text>
              <Text style={styles.progressText}>
                {Math.round(((currentQuestionIdx + 1) / questions.length) * 100)}%
              </Text>
            </View>
            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFill,
                  { width: `${((currentQuestionIdx + 1) / questions.length) * 100}%` },
                ]}
              />
            </View>
          </View>

          {/* Question */}
          <Text style={styles.questionText}>{currentQ.question}</Text>

          {/* 4 Options */}
          <View style={styles.optionsList}>
            {(currentQ.options || []).map((opt, oIdx) => {
              const isSelected = userAnswers[currentQuestionIdx] === opt;
              return (
                <TouchableOpacity
                  key={oIdx}
                  style={[styles.optionBtn, isSelected && styles.optionBtnActive]}
                  onPress={() => handleSelectOption(currentQuestionIdx, opt)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.letterBox, isSelected && styles.letterBoxActive]}>
                    <Text style={[styles.letterText, isSelected && styles.letterTextActive]}>
                      {LETTERS[oIdx] || oIdx + 1}
                    </Text>
                  </View>
                  <Text style={[styles.optionText, isSelected && styles.optionTextActive]}>
                    {opt}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Prev / Next / Submit */}
          <View style={styles.mcqNavRow}>
            <TouchableOpacity
              style={[styles.prevBtn, currentQuestionIdx === 0 && styles.disabledBtn]}
              disabled={currentQuestionIdx === 0}
              onPress={() => setCurrentQuestionIdx((prev) => prev - 1)}
              activeOpacity={0.8}
            >
              <ArrowLeft size={14} color={COLORS.inkSoft} />
              <Text style={styles.prevBtnText}>Previous</Text>
            </TouchableOpacity>

            {currentQuestionIdx < questions.length - 1 ? (
              <TouchableOpacity
                style={styles.nextBtn}
                onPress={() => setCurrentQuestionIdx((prev) => prev + 1)}
                activeOpacity={0.85}
              >
                <Text style={styles.nextBtnText}>Next</Text>
                <ArrowRight size={14} color={COLORS.paperRaised} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.submitBtn, submittingQuiz && styles.disabledBtn]}
                disabled={submittingQuiz}
                onPress={handleSubmitQuiz}
                activeOpacity={0.85}
              >
                {submittingQuiz ? (
                  <ActivityIndicator size="small" color={COLORS.paperRaised} />
                ) : (
                  <Text style={styles.nextBtnText}>Submit Quiz Result</Text>
                )}
              </TouchableOpacity>
            )}
          </View>
        </View>
      ) : null}

      {/* ==================== MCQ COMPLETED RESULTS ==================== */}
      {currentQuiz.mode === "mcq" && submittedResult ? (
        <View style={styles.mcqCard}>
          <View style={styles.scoreBox}>
            <Award size={36} color={COLORS.violet} />
            <Text style={styles.scoreHeading}>Quiz Completed!</Text>
            <Text style={styles.scoreSub}>
              Score: {submittedResult.score} / {submittedResult.totalQuestions}
            </Text>
            <View style={styles.pctBadge}>
              <Text style={styles.pctText}>
                {submittedResult.totalQuestions > 0
                  ? Math.round((submittedResult.score / submittedResult.totalQuestions) * 100)
                  : 0}
                %
              </Text>
            </View>
          </View>

          <Text style={styles.breakdownHeading}>Answer Breakdown</Text>
          <View style={styles.breakdownList}>
            {questions.map((q, idx) => (
              <View
                key={idx}
                style={[
                  styles.breakdownCard,
                  q.isCorrect ? styles.breakdownCorrect : styles.breakdownWrong,
                ]}
              >
                <Text style={styles.breakdownQ}>
                  Q{idx + 1}. {q.question}
                </Text>
                <Text style={styles.breakdownAns}>
                  Your answer:{" "}
                  <Text style={{ fontFamily: FONTS.sansBold, color: COLORS.ink }}>
                    {q.userAnswer || "None"}
                  </Text>
                </Text>
                {!q.isCorrect ? (
                  <Text style={styles.breakdownRight}>Correct answer: {q.correctAnswer}</Text>
                ) : null}
              </View>
            ))}
          </View>

          <View style={styles.mcqNavRow}>
            <TouchableOpacity
              style={styles.retakeBtn}
              onPress={() => {
                setSubmittedResult(null);
                setUserAnswers({});
                setCurrentQuestionIdx(0);
              }}
              activeOpacity={0.8}
            >
              <Text style={styles.retakeText}>Retake Quiz</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.nextBtn}
              onPress={() => setActiveTab("setup")}
              activeOpacity={0.85}
            >
              <Text style={styles.nextBtnText}>Create New Quiz</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* ==================== QUESTIONS MODE + AI ASSISTANT ==================== */}
      {currentQuiz.mode === "question" ? (
        <View style={[styles.questionGrid, isTablet && styles.questionGridTablet]}>
          {/* Questions List */}
          <View style={[styles.questionsCard, isTablet && { flex: 1.5 }]}>
            <View style={styles.qHeaderRow}>
              <FileText size={16} color={COLORS.violet} />
              <Text style={styles.qHeaderTitle}>Study Questions ({questions.length})</Text>
            </View>

            <View style={styles.qList}>
              {questions.map((q, idx) => (
                <View key={idx} style={styles.qItemCard}>
                  <View style={styles.qItemTop}>
                    <View style={styles.qNumBadge}>
                      <Text style={styles.qNumText}>{idx + 1}</Text>
                    </View>
                    <Text style={styles.qItemText}>{q.question}</Text>
                  </View>

                  <TouchableOpacity
                    style={styles.getAnswerBtn}
                    onPress={() =>
                      handleAskAssistant(
                        `Give step-by-step answer for Question ${idx + 1}: ${q.question}`
                      )
                    }
                    activeOpacity={0.8}
                  >
                    <Lightbulb size={13} color={COLORS.violet} />
                    <Text style={styles.getAnswerText}>Get Answer</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>

          {/* AI Assistant Chat */}
          <View style={[styles.chatCard, isTablet && { flex: 1 }]}>
            <View style={styles.chatHeader}>
              <MessageSquare size={16} color={COLORS.violet} />
              <View>
                <Text style={styles.chatTitle}>AI Assistant</Text>
                <Text style={styles.chatSub}>Tap "Get Answer" or ask below</Text>
              </View>
            </View>

            <ScrollView
              style={styles.chatList}
              contentContainerStyle={{ gap: 10, paddingBottom: 8 }}
              nestedScrollEnabled
            >
              {chatMessages.map((msg, i) => {
                const isUser = msg.sender === "user";
                return (
                  <View
                    key={i}
                    style={[styles.bubbleRow, isUser ? styles.bubbleRowUser : styles.bubbleRowAi]}
                  >
                    <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAi]}>
                      <Text style={isUser ? styles.bubbleTextUser : styles.bubbleTextAi}>
                        {msg.text}
                      </Text>
                    </View>
                  </View>
                );
              })}

              {sendingChat ? (
                <View style={styles.bubbleRowAi}>
                  <View style={[styles.bubble, styles.bubbleAi, styles.thinkingRow]}>
                    <ActivityIndicator size="small" color={COLORS.violet} />
                    <Text style={styles.thinkingText}>AI is answering...</Text>
                  </View>
                </View>
              ) : null}
            </ScrollView>

            <View style={styles.chatInputRow}>
              <TextInput
                value={chatInput}
                onChangeText={setChatInput}
                placeholder="Type your question..."
                placeholderTextColor={COLORS.inkSoft}
                style={styles.chatInput}
                returnKeyType="send"
                onSubmitEditing={handleSendChatForm}
              />
              <TouchableOpacity
                style={[styles.sendBtn, (sendingChat || !chatInput.trim()) && styles.disabledBtn]}
                disabled={sendingChat || !chatInput.trim()}
                onPress={handleSendChatForm}
                activeOpacity={0.85}
              >
                <Send size={15} color={COLORS.paperRaised} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 16 },
  headerBar: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  badgeRow: { flexDirection: "row", gap: 6, marginBottom: 4 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { fontFamily: FONTS.sansBold, fontSize: fs(10) },
  quizTitle: { fontFamily: FONTS.display, fontSize: fs(16.5), color: COLORS.ink },
  newQuizBtn: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  newQuizText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.ink },

  // MCQ
  mcqCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 18,
    ...SHADOWS.xs,
  },
  progressWrap: { marginBottom: 18 },
  progressHead: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  progressText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.inkSoft },
  progressTrack: {
    height: 9,
    backgroundColor: COLORS.paper,
    borderRadius: 99,
    borderWidth: 1,
    borderColor: COLORS.line,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: COLORS.violet, borderRadius: 99 },
  questionText: {
    fontFamily: FONTS.display,
    fontSize: fs(16.5),
    color: COLORS.ink,
    lineHeight: fs(24),
    marginBottom: 18,
  },
  optionsList: { gap: 10, marginBottom: 20 },
  optionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 13,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
  },
  optionBtnActive: {
    backgroundColor: COLORS.violetTint,
    borderColor: COLORS.violet,
  },
  letterBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
    justifyContent: "center",
  },
  letterBoxActive: { backgroundColor: COLORS.violet, borderColor: COLORS.violet },
  letterText: { fontFamily: FONTS.sansBold, fontSize: fs(12), color: COLORS.inkSoft },
  letterTextActive: { color: COLORS.paperRaised },
  optionText: { flex: 1, fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.ink, lineHeight: fs(19) },
  optionTextActive: { color: COLORS.violet },
  mcqNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: 14,
  },
  prevBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
  },
  prevBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.inkSoft },
  nextBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.violet,
  },
  submitBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.mint,
    minWidth: 140,
    alignItems: "center",
  },
  nextBtnText: { fontFamily: FONTS.sansBold, fontSize: fs(12), color: COLORS.paperRaised },
  disabledBtn: { opacity: 0.45 },

  // Results
  scoreBox: {
    backgroundColor: COLORS.paper,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 20,
    alignItems: "center",
    marginBottom: 18,
  },
  scoreHeading: { fontFamily: FONTS.display, fontSize: fs(19), color: COLORS.ink, marginTop: 8 },
  scoreSub: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft, marginTop: 3 },
  pctBadge: {
    marginTop: 10,
    backgroundColor: COLORS.violet,
    paddingHorizontal: 18,
    paddingVertical: 6,
    borderRadius: 10,
  },
  pctText: { fontFamily: FONTS.sansBold, fontSize: fs(15), color: COLORS.paperRaised },
  breakdownHeading: { fontFamily: FONTS.display, fontSize: fs(14.5), color: COLORS.ink, marginBottom: 10 },
  breakdownList: { gap: 10, marginBottom: 18 },
  breakdownCard: { padding: 13, borderRadius: RADIUS.sm, borderWidth: 1, gap: 4 },
  breakdownCorrect: { backgroundColor: COLORS.mintTint, borderColor: "rgba(53, 183, 140, 0.35)" },
  breakdownWrong: { backgroundColor: COLORS.coralTint, borderColor: "rgba(255, 122, 92, 0.35)" },
  breakdownQ: { fontFamily: FONTS.sansBold, fontSize: fs(12.5), color: COLORS.ink },
  breakdownAns: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft },
  breakdownRight: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.mint },
  retakeBtn: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
  },
  retakeText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.ink },

  // Questions Mode + AI Chat
  questionGrid: { gap: 16 },
  questionGridTablet: { flexDirection: "row", alignItems: "flex-start" },
  questionsCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 16,
  },
  qHeaderRow: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 },
  qHeaderTitle: { fontFamily: FONTS.display, fontSize: fs(15), color: COLORS.ink },
  qList: { gap: 10 },
  qItemCard: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    padding: 13,
    gap: 10,
  },
  qItemTop: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  qNumBadge: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  qNumText: { fontFamily: FONTS.sansBold, fontSize: fs(11.5), color: COLORS.violet },
  qItemText: { flex: 1, fontFamily: FONTS.sansSemi, fontSize: fs(13), color: COLORS.ink, lineHeight: fs(19) },
  getAnswerBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.violetTint,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },
  getAnswerText: { fontFamily: FONTS.sansBold, fontSize: fs(11.5), color: COLORS.violet },

  chatCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  chatHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingBottom: 10,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  chatTitle: { fontFamily: FONTS.display, fontSize: fs(14), color: COLORS.ink },
  chatSub: { fontFamily: FONTS.sans, fontSize: fs(11), color: COLORS.inkSoft },
  chatList: { maxHeight: 300, minHeight: 160 },
  bubbleRow: { flexDirection: "row" },
  bubbleRowUser: { justifyContent: "flex-end" },
  bubbleRowAi: { justifyContent: "flex-start" },
  bubble: { maxWidth: "88%", padding: 11, borderRadius: 14 },
  bubbleUser: { backgroundColor: COLORS.violet, borderBottomRightRadius: 4 },
  bubbleAi: {
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderBottomLeftRadius: 4,
  },
  bubbleTextUser: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.paperRaised, lineHeight: fs(18) },
  bubbleTextAi: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.ink, lineHeight: fs(18) },
  thinkingRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  thinkingText: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft },
  chatInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  chatInput: {
    flex: 1,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontFamily: FONTS.sans,
    fontSize: fs(12.5),
    color: COLORS.ink,
  },
  sendBtn: {
    backgroundColor: COLORS.violet,
    padding: 10,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
});
