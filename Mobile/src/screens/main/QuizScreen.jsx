import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";
import * as DocumentPicker from "expo-document-picker";
import {
  Check,
  ChevronDown,
  File,
  History,
  Layers,
  MessageSquare,
  Plus,
  RotateCcw,
  Sparkles,
  Target,
  Trash2,
  X,
  XCircle,
} from "lucide-react-native";
import api from "../../api/axios";
import { useToast } from "../../context/ToastContext";
import TopBar from "../../components/TopBar";
import QuizActiveView from "../../components/QuizActiveView";
import QuizFlashcardsView from "../../components/QuizFlashcardsView";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

const HISTORY_LIMIT = 6;
const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25MB matching backend quizRoutes.js

const DIFFICULTIES = [
  { id: "easy", label: "Easy", color: COLORS.mint },
  { id: "medium", label: "Medium", color: COLORS.violet },
  { id: "difficult", label: "Difficult", color: COLORS.coral },
];

const MODES = [
  { id: "mcq", label: "MCQs Mode", icon: Target, desc: "Multiple choice with score test" },
  { id: "question", label: "Questions Only", icon: MessageSquare, desc: "Study questions + AI Assistant" },
  { id: "flashcards", label: "Flashcards", icon: Layers, desc: "Flip cards for fast recall" },
];

const QUESTION_COUNTS = [5, 10, 15, 20];

// Reusable inline dropdown matching Frontend <select>
function InlineDropdown({ label, placeholder, valueLabel, open, onToggle, disabled, children }) {
  return (
    <View style={{ flex: 1 }}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TouchableOpacity
        style={[
          styles.dropdownBtn,
          open && styles.dropdownBtnOpen,
          disabled && styles.disabledBtn,
        ]}
        disabled={disabled}
        onPress={onToggle}
        activeOpacity={0.8}
      >
        <Text
          style={[styles.dropdownText, !valueLabel && { color: COLORS.inkSoft }]}
          numberOfLines={1}
        >
          {valueLabel || placeholder}
        </Text>
        <ChevronDown
          size={16}
          color={open ? COLORS.violet : COLORS.inkSoft}
          style={open ? { transform: [{ rotate: "180deg" }] } : undefined}
        />
      </TouchableOpacity>
      {open ? <View style={styles.dropdownMenu}>{children}</View> : null}
    </View>
  );
}

// 1-to-1 match of Frontend/src/Pages/Dashboard/Student/StudentQuiz.jsx
export default function QuizScreen({ navigation, route }) {
  const toast = useToast();
  const { horizontalPadding, maxContentWidth, isTablet } = useResponsive();

  // Tabs: 'setup' | 'quiz' | 'flashcards' | 'history'
  const [activeTab, setActiveTab] = useState("setup");

  // Setup state
  const [subjects, setSubjects] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedChapter, setSelectedChapter] = useState("");
  const [selectedMaterial, setSelectedMaterial] = useState("");
  const [openDropdown, setOpenDropdown] = useState(null); // 'subject' | 'chapter' | 'material' | null
  const [customFile, setCustomFile] = useState(null);
  const [customText, setCustomText] = useState("");
  const [difficulty, setDifficulty] = useState("medium");
  const [mode, setMode] = useState("mcq");
  const [questionCount, setQuestionCount] = useState(10);

  // Loading & Error
  const [loading, setLoading] = useState(false);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [error, setError] = useState("");

  // Active Quiz & Flashcards
  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [flashcardsDeck, setFlashcardsDeck] = useState(null);
  const [userAnswers, setUserAnswers] = useState({});
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  // AI Assistant Chat (Questions Mode)
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);

  // History state
  const [quizHistory, setQuizHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);
  const [historyTotalPages, setHistoryTotalPages] = useState(1);
  const [totalQuizCount, setTotalQuizCount] = useState(0);

  const fetchSubjects = useCallback(async () => {
    try {
      const res = await api.get("/api/subject/getSubject");
      const list = res.data?.subject || res.data?.subjects || [];
      setSubjects(Array.isArray(list) ? list : []);
    } catch (_) {
      // ignore initial error
    }
  }, []);

  const fetchQuizHistory = useCallback(async (page = 1) => {
    try {
      setLoadingHistory(true);
      const res = await api.get(`/api/quiz/history?page=${page}&limit=${HISTORY_LIMIT}`);
      setQuizHistory(res.data?.quizzes || []);
      setHistoryTotalPages(res.data?.totalPages || 1);
      setTotalQuizCount(res.data?.totalQuiz || 0);
    } catch (_) {
      // ignore history error
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchSubjects();
      fetchQuizHistory(historyPage);
    }, [fetchSubjects, fetchQuizHistory, historyPage])
  );

  // Fetch Chapters when Subject changes
  useEffect(() => {
    if (!selectedSubject) {
      setChapters([]);
      setSelectedChapter("");
      setMaterials([]);
      setSelectedMaterial("");
      return;
    }
    const loadChapters = async () => {
      setLoadingChapters(true);
      try {
        const res = await api.get(`/api/chapter/getchapter/${selectedSubject}`);
        const list = res.data?.chapter || res.data?.chapters || [];
        setChapters(Array.isArray(list) ? list : []);
      } catch (_) {
        setChapters([]);
      } finally {
        setLoadingChapters(false);
      }
    };
    loadChapters();
  }, [selectedSubject]);

  // Fetch Materials when Chapter changes
  useEffect(() => {
    if (!selectedChapter) {
      setMaterials([]);
      setSelectedMaterial("");
      return;
    }
    const loadMaterials = async () => {
      try {
        const res = await api.get("/api/material/materials", {
          params: { chapterId: selectedChapter, limit: 50 },
        });
        setMaterials(res.data?.materials || []);
      } catch (_) {
        setMaterials([]);
      }
    };
    loadMaterials();
    setSelectedMaterial("");
  }, [selectedChapter]);

  const handleOpenFreshQuiz = useCallback((quiz) => {
    setCurrentQuiz(quiz);
    setUserAnswers({});
    setCurrentQuestionIdx(0);
    setSubmittedResult(null);

    if (quiz.mode === "question") {
      setChatMessages([
        {
          sender: "ai",
          text: `Hello! I am your AI Study Assistant. Here are your ${quiz.questions?.length || 0} generated questions. Tap "Get Answer" on any question or ask me anything below!`,
        },
      ]);
    }
    setActiveTab("quiz");
  }, []);

  const handleViewSavedQuiz = useCallback((quiz) => {
    setCurrentQuiz(quiz);
    setCurrentQuestionIdx(0);
    setUserAnswers({});

    if (quiz.mode === "mcq" && quiz.status === "completed") {
      setSubmittedResult({
        score: quiz.score,
        totalQuestions: quiz.totalQuestions,
        quiz,
      });
      const preFilled = {};
      quiz.questions?.forEach((q, idx) => {
        if (q.userAnswer) preFilled[idx] = q.userAnswer;
      });
      setUserAnswers(preFilled);
    } else {
      setSubmittedResult(null);
    }

    if (quiz.mode === "question") {
      setChatMessages([
        {
          sender: "ai",
          text: `Loaded saved quiz. Tap "Get Answer" on any question or ask any question in chat!`,
        },
      ]);
    }
    setActiveTab("quiz");
  }, []);

  // Listen to incoming route params from Dashboard QuizGeneratorCard or SmartPrepScreen
  useEffect(() => {
    const params = route?.params;
    if (!params) return;

    if (params.initialFlashcards?.flashcards?.length) {
      setFlashcardsDeck(params.initialFlashcards);
      setActiveTab("flashcards");
    } else if (params.initialQuiz?.questions?.length) {
      handleOpenFreshQuiz(params.initialQuiz);
    } else if (params.generatedQuiz?.questions?.length) {
      handleOpenFreshQuiz(params.generatedQuiz);
    } else if (params.openQuizId) {
      api
        .get(`/api/quiz/${params.openQuizId}`)
        .then((res) => {
          if (res.data?.success && res.data?.quiz) {
            handleViewSavedQuiz(res.data.quiz);
          }
        })
        .catch(() => {});
    }

    if (params.preselectedSubject !== undefined) setSelectedSubject(params.preselectedSubject || "");
    if (params.preselectedChapter !== undefined) setSelectedChapter(params.preselectedChapter || "");
    if (params.preselectedDifficulty) setDifficulty(params.preselectedDifficulty);
    if (params.preselectedMode) setMode(params.preselectedMode);
    if (params.preselectedCount) setQuestionCount(params.preselectedCount);
    if (params.error) setError(params.error);
  }, [route?.params, handleOpenFreshQuiz, handleViewSavedQuiz]);

  // Pick PDF / Study Notes file
  const handlePickFile = async () => {
    setOpenDropdown(null);
    try {
      const picked = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/jpeg", "image/png", "image/webp", "text/plain"],
        copyToCacheDirectory: true,
      });
      if (picked.canceled || !picked.assets?.length) return;
      const file = picked.assets[0];
      if (file.size && file.size > MAX_FILE_BYTES) {
        setError("File size exceeds 25MB limit.");
        return;
      }
      setCustomFile(file);
      setError("");
    } catch (_) {
      setError("Could not open file picker. Please try again.");
    }
  };

  // Generate Quiz or Flashcards via Gemini backend
  const handleGenerateQuiz = async () => {
    setOpenDropdown(null);
    setLoading(true);
    setError("");

    try {
      const endpoint = mode === "flashcards" ? "/api/quiz/flashcards" : "/api/quiz/generate";
      let res;

      if (customFile) {
        const formData = new FormData();
        if (selectedSubject) formData.append("subjectId", selectedSubject);
        if (selectedChapter) formData.append("chapterId", selectedChapter);
        if (selectedMaterial) formData.append("materialId", selectedMaterial);
        formData.append("difficulty", difficulty);
        formData.append("mode", mode);
        formData.append("questionCount", String(questionCount));
        if (customText.trim()) formData.append("content", customText.trim());
        formData.append("file", {
          uri: customFile.uri,
          name: customFile.name || "notes.pdf",
          type: customFile.mimeType || "application/pdf",
        });

        res = await api.post(endpoint, formData, {
          headers: { "Content-Type": "multipart/form-data" },
          timeout: 60000,
        });
      } else {
        res = await api.post(
          endpoint,
          {
            subjectId: selectedSubject || undefined,
            chapterId: selectedChapter || undefined,
            materialId: selectedMaterial || undefined,
            difficulty,
            mode,
            questionCount,
            content: customText.trim() || undefined,
          },
          { timeout: 60000 }
        );
      }

      if (mode === "flashcards") {
        if (res.data?.success && res.data?.flashcards?.length > 0) {
          setFlashcardsDeck(res.data);
          setActiveTab("flashcards");
        } else {
          setError("Failed to generate flashcards. Please try again.");
        }
        return;
      }

      if (res.data?.success && res.data?.quiz) {
        handleOpenFreshQuiz(res.data.quiz);
        fetchQuizHistory(1);
      } else {
        setError("Failed to generate quiz. Please try again.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Failed to generate quiz. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectOption = (qIdx, optionText) => {
    if (submittedResult) return;
    setUserAnswers((prev) => ({ ...prev, [qIdx]: optionText }));
  };

  const handleSubmitQuiz = async () => {
    if (!currentQuiz) return;
    setSubmittingQuiz(true);
    setError("");
    try {
      const formattedAnswers = (currentQuiz.questions || []).map((q, idx) => ({
        questionId: q._id,
        index: idx,
        selectedAnswer: userAnswers[idx] || "",
      }));

      const res = await api.post(`/api/quiz/submit/${currentQuiz._id}`, {
        answers: formattedAnswers,
      });

      if (res.data?.success) {
        setSubmittedResult(res.data);
        setCurrentQuiz(res.data.quiz);
        fetchQuizHistory(historyPage);
      }
    } catch (_) {
      setError("Failed to submit quiz results.");
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const handleAskAssistant = async (queryText) => {
    if (!queryText || sendingChat) return;
    setChatMessages((prev) => [...prev, { sender: "user", text: queryText }]);
    setSendingChat(true);

    try {
      const questionsText = currentQuiz?.questions
        ?.map((q, i) => `${i + 1}. ${q.question}`)
        .join("\n");

      const res = await api.post(
        "/api/quiz/ask-assistant",
        { questionsText, userQuery: queryText },
        { timeout: 60000 }
      );

      if (res.data?.success && res.data?.answer) {
        setChatMessages((prev) => [...prev, { sender: "ai", text: res.data.answer }]);
      } else {
        setChatMessages((prev) => [
          ...prev,
          { sender: "ai", text: "Sorry, I couldn't fetch an answer right now. Please try again." },
        ]);
      }
    } catch (_) {
      setChatMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "I'm having trouble answering right now. Please check your connection or try again.",
        },
      ]);
    } finally {
      setSendingChat(false);
    }
  };

  const handleSendChatForm = () => {
    if (!chatInput.trim()) return;
    const txt = chatInput.trim();
    setChatInput("");
    handleAskAssistant(txt);
  };

  const handleDeleteQuiz = (id) => {
    toast.confirm({
      title: "Delete Quiz",
      message: "Remove this quiz from your history?",
      confirmText: "Delete",
      variant: "danger",
      onConfirm: async () => {
        try {
          await api.delete(`/api/quiz/${id}`);
          toast.success("Quiz deleted.");
          if (currentQuiz?._id === id) {
            setCurrentQuiz(null);
            setActiveTab("setup");
          }
          if (quizHistory.length === 1 && historyPage > 1) {
            setHistoryPage((prev) => prev - 1);
          } else {
            fetchQuizHistory(historyPage);
          }
        } catch (_) {
          toast.error("Could not delete quiz.");
        }
      },
    });
  };

  const subjectLabel = subjects.find((s) => s._id === selectedSubject)?.title || "";
  const chapterLabel = chapters.find((c) => c._id === selectedChapter)?.title || "";
  const materialObj = materials.find((m) => m._id === selectedMaterial);
  const materialLabel = materialObj ? `${materialObj.fileName} (${materialObj.category})` : "";

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="AI Quiz" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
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
          showsVerticalScrollIndicator={false}
        >
          {/* Top Header Banner matching StudentQuiz.jsx */}
          <View style={[styles.headerBanner, isTablet && styles.headerBannerTablet]}>
            <View style={{ flex: 1 }}>
              <View style={styles.titleRow}>
                <Sparkles size={20} color={COLORS.violet} />
                <Text style={styles.pageTitle}>AI Quiz Generator</Text>
              </View>
              <Text style={styles.pageSubtitle}>
                Create instant practice MCQs, flashcards, or study questions from your subjects or
                PDF notes.
              </Text>
            </View>

            {/* Navigation Tabs */}
            <View style={styles.tabsWrap}>
              <TouchableOpacity
                style={[styles.tabBtn, activeTab === "setup" && styles.tabBtnActive]}
                onPress={() => setActiveTab("setup")}
                activeOpacity={0.8}
              >
                <Text style={[styles.tabText, activeTab === "setup" && styles.tabTextActive]}>
                  + Create Quiz
                </Text>
              </TouchableOpacity>

              {currentQuiz ? (
                <TouchableOpacity
                  style={[styles.tabBtn, activeTab === "quiz" && styles.tabBtnActive]}
                  onPress={() => setActiveTab("quiz")}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.tabText, activeTab === "quiz" && styles.tabTextActive]}>
                    Active Quiz
                  </Text>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={[styles.tabBtn, activeTab === "history" && styles.tabBtnActive]}
                onPress={() => {
                  setActiveTab("history");
                  fetchQuizHistory(historyPage);
                }}
                activeOpacity={0.8}
              >
                <Text style={[styles.tabText, activeTab === "history" && styles.tabTextActive]}>
                  History ({totalQuizCount || quizHistory.length})
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Error Banner */}
          {error ? (
            <View style={styles.errorBanner}>
              <View style={styles.errorLeft}>
                <XCircle size={17} color={COLORS.coral} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
              <TouchableOpacity onPress={() => setError("")} style={{ padding: 4 }}>
                <X size={15} color={COLORS.coral} />
              </TouchableOpacity>
            </View>
          ) : null}

          {/* ==================== TAB 1: SETUP FORM ==================== */}
          {activeTab === "setup" ? (
            <View style={styles.setupCard}>
              {/* Step 1: Subject / Chapter / File / Custom Topic */}
              <View style={styles.stepBlock}>
                <Text style={styles.stepTitle}>1. Select Subject & Chapter OR Upload PDF</Text>

                <View style={[styles.twoCol, isTablet && styles.twoColTablet]}>
                  <InlineDropdown
                    label="Subject"
                    placeholder="-- Choose Subject (Optional) --"
                    valueLabel={subjectLabel}
                    open={openDropdown === "subject"}
                    onToggle={() =>
                      setOpenDropdown((prev) => (prev === "subject" ? null : "subject"))
                    }
                  >
                    <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                      <TouchableOpacity
                        style={[styles.optRow, !selectedSubject && styles.optRowActive]}
                        onPress={() => {
                          setSelectedSubject("");
                          setSelectedChapter("");
                          setOpenDropdown(null);
                        }}
                      >
                        <Text style={[styles.optText, !selectedSubject && styles.optTextActive]}>
                          -- Choose Subject (Optional) --
                        </Text>
                        {!selectedSubject ? <Check size={14} color={COLORS.violet} /> : null}
                      </TouchableOpacity>
                      {subjects.map((s) => {
                        const active = selectedSubject === s._id;
                        return (
                          <TouchableOpacity
                            key={s._id}
                            style={[styles.optRow, active && styles.optRowActive]}
                            onPress={() => {
                              setSelectedSubject(s._id);
                              setSelectedChapter("");
                              setOpenDropdown(null);
                            }}
                          >
                            <Text
                              style={[styles.optText, active && styles.optTextActive]}
                              numberOfLines={1}
                            >
                              {s.title}
                            </Text>
                            {active ? <Check size={14} color={COLORS.violet} /> : null}
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </InlineDropdown>

                  <InlineDropdown
                    label="Chapter"
                    placeholder={
                      loadingChapters ? "Loading chapters..." : "-- Choose Chapter (Optional) --"
                    }
                    valueLabel={chapterLabel}
                    disabled={!selectedSubject || loadingChapters}
                    open={openDropdown === "chapter"}
                    onToggle={() =>
                      setOpenDropdown((prev) => (prev === "chapter" ? null : "chapter"))
                    }
                  >
                    <ScrollView style={{ maxHeight: 200 }} nestedScrollEnabled>
                      <TouchableOpacity
                        style={[styles.optRow, !selectedChapter && styles.optRowActive]}
                        onPress={() => {
                          setSelectedChapter("");
                          setOpenDropdown(null);
                        }}
                      >
                        <Text style={[styles.optText, !selectedChapter && styles.optTextActive]}>
                          -- Choose Chapter (Optional) --
                        </Text>
                        {!selectedChapter ? <Check size={14} color={COLORS.violet} /> : null}
                      </TouchableOpacity>
                      {chapters.map((c) => {
                        const active = selectedChapter === c._id;
                        return (
                          <TouchableOpacity
                            key={c._id}
                            style={[styles.optRow, active && styles.optRowActive]}
                            onPress={() => {
                              setSelectedChapter(c._id);
                              setOpenDropdown(null);
                            }}
                          >
                            <Text
                              style={[styles.optText, active && styles.optTextActive]}
                              numberOfLines={1}
                            >
                              {c.title}
                            </Text>
                            {active ? <Check size={14} color={COLORS.violet} /> : null}
                          </TouchableOpacity>
                        );
                      })}
                    </ScrollView>
                  </InlineDropdown>
                </View>

                {selectedChapter && materials.length > 0 ? (
                  <View style={{ marginTop: 10 }}>
                    <InlineDropdown
                      label="Specific Topic / File (Optional)"
                      placeholder="-- Latest Chapter Material --"
                      valueLabel={materialLabel}
                      open={openDropdown === "material"}
                      onToggle={() =>
                        setOpenDropdown((prev) => (prev === "material" ? null : "material"))
                      }
                    >
                      <ScrollView style={{ maxHeight: 180 }} nestedScrollEnabled>
                        <TouchableOpacity
                          style={[styles.optRow, !selectedMaterial && styles.optRowActive]}
                          onPress={() => {
                            setSelectedMaterial("");
                            setOpenDropdown(null);
                          }}
                        >
                          <Text style={[styles.optText, !selectedMaterial && styles.optTextActive]}>
                            -- Latest Chapter Material --
                          </Text>
                          {!selectedMaterial ? <Check size={14} color={COLORS.violet} /> : null}
                        </TouchableOpacity>
                        {materials.map((m) => {
                          const active = selectedMaterial === m._id;
                          return (
                            <TouchableOpacity
                              key={m._id}
                              style={[styles.optRow, active && styles.optRowActive]}
                              onPress={() => {
                                setSelectedMaterial(m._id);
                                setOpenDropdown(null);
                              }}
                            >
                              <Text
                                style={[styles.optText, active && styles.optTextActive]}
                                numberOfLines={1}
                              >
                                {m.fileName} ({m.category})
                              </Text>
                              {active ? <Check size={14} color={COLORS.violet} /> : null}
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    </InlineDropdown>
                  </View>
                ) : null}

                {/* Direct File Upload */}
                <View style={{ marginTop: 12 }}>
                  {!customFile ? (
                    <TouchableOpacity
                      style={styles.uploadDashBtn}
                      onPress={handlePickFile}
                      activeOpacity={0.8}
                    >
                      <Plus size={15} color={COLORS.violet} />
                      <Text style={styles.uploadDashText}>
                        Upload PDF / Study Notes File Directly
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <View style={styles.fileChip}>
                      <View style={styles.fileChipLeft}>
                        <File size={15} color={COLORS.mint} />
                        <Text style={styles.fileChipName} numberOfLines={1}>
                          {customFile.name}
                        </Text>
                      </View>
                      <TouchableOpacity onPress={() => setCustomFile(null)} style={{ padding: 4 }}>
                        <X size={15} color={COLORS.coral} />
                      </TouchableOpacity>
                    </View>
                  )}
                </View>

                {/* Custom Topic Input */}
                <TextInput
                  value={customText}
                  onChangeText={setCustomText}
                  placeholder="Or type custom topic (e.g. Organic Chemistry, Newton's Laws)..."
                  placeholderTextColor={COLORS.inkSoft}
                  style={styles.topicInput}
                />
              </View>

              {/* Step 2: Difficulty */}
              <View style={styles.stepBlock}>
                <Text style={styles.stepTitle}>2. Select Difficulty</Text>
                <View style={styles.diffRow}>
                  {DIFFICULTIES.map((item) => {
                    const active = difficulty === item.id;
                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.diffBtn,
                          active && { backgroundColor: item.color, borderColor: item.color },
                        ]}
                        onPress={() => setDifficulty(item.id)}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.diffText, active && { color: COLORS.paperRaised }]}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Step 3: Quiz Format */}
              <View style={styles.stepBlock}>
                <Text style={styles.stepTitle}>3. Select Quiz Format</Text>
                <View style={[styles.modeGrid, isTablet && styles.modeGridTablet]}>
                  {MODES.map((item) => {
                    const Icon = item.icon;
                    const active = mode === item.id;
                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[
                          styles.modeCard,
                          active && styles.modeCardActive,
                          isTablet && { flex: 1 },
                        ]}
                        onPress={() => setMode(item.id)}
                        activeOpacity={0.85}
                      >
                        <Icon size={19} color={active ? COLORS.paperRaised : COLORS.violet} />
                        <View style={{ flex: 1 }}>
                          <Text
                            style={[styles.modeLabel, active && { color: COLORS.paperRaised }]}
                          >
                            {item.label}
                          </Text>
                          <Text
                            style={[
                              styles.modeDesc,
                              active && { color: "rgba(255,255,255,0.85)" },
                            ]}
                          >
                            {item.desc}
                          </Text>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Step 4: Number of Questions */}
              <View style={styles.stepBlock}>
                <Text style={styles.stepTitle}>4. Number of Questions</Text>
                <View style={styles.countRow}>
                  {QUESTION_COUNTS.map((num) => {
                    const active = questionCount === num;
                    return (
                      <TouchableOpacity
                        key={num}
                        style={[styles.countChip, active && styles.countChipActive]}
                        onPress={() => setQuestionCount(num)}
                        activeOpacity={0.8}
                      >
                        <Text style={[styles.countText, active && styles.countTextActive]}>
                          {num} Qs
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Generate CTA */}
              <TouchableOpacity
                style={[styles.generateBtn, loading && styles.disabledBtn]}
                disabled={loading}
                onPress={handleGenerateQuiz}
                activeOpacity={0.85}
              >
                {loading ? (
                  <>
                    <ActivityIndicator size="small" color={COLORS.paperRaised} />
                    <Text style={styles.generateBtnText}>
                      {mode === "flashcards" ? "Generating Flashcards..." : "Generating Quiz..."}
                    </Text>
                  </>
                ) : (
                  <>
                    <Sparkles size={16} color={COLORS.paperRaised} />
                    <Text style={styles.generateBtnText}>
                      {mode === "flashcards" ? "Generate Flashcards Now" : "Generate Quiz Now"}
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          ) : null}

          {/* ==================== TAB 2: ACTIVE QUIZ ==================== */}
          {activeTab === "quiz" && currentQuiz ? (
            <QuizActiveView
              currentQuiz={currentQuiz}
              setActiveTab={setActiveTab}
              userAnswers={userAnswers}
              currentQuestionIdx={currentQuestionIdx}
              setCurrentQuestionIdx={setCurrentQuestionIdx}
              submittedResult={submittedResult}
              submittingQuiz={submittingQuiz}
              handleSelectOption={handleSelectOption}
              handleSubmitQuiz={handleSubmitQuiz}
              setSubmittedResult={setSubmittedResult}
              setUserAnswers={setUserAnswers}
              chatMessages={chatMessages}
              chatInput={chatInput}
              setChatInput={setChatInput}
              sendingChat={sendingChat}
              handleAskAssistant={handleAskAssistant}
              handleSendChatForm={handleSendChatForm}
              isTablet={isTablet}
            />
          ) : null}

          {/* ==================== TAB 2B: FLASHCARDS ==================== */}
          {activeTab === "flashcards" && flashcardsDeck ? (
            <QuizFlashcardsView deck={flashcardsDeck} onBack={() => setActiveTab("setup")} />
          ) : null}

          {/* ==================== TAB 3: HISTORY ==================== */}
          {activeTab === "history" ? (
            <View style={styles.historyCard}>
              <View style={styles.historyHead}>
                <View style={styles.titleRow}>
                  <History size={16} color={COLORS.violet} />
                  <Text style={styles.historyTitle}>Quiz History</Text>
                </View>
                <TouchableOpacity
                  style={styles.refreshBtn}
                  onPress={() => fetchQuizHistory(historyPage)}
                  activeOpacity={0.75}
                >
                  <RotateCcw size={15} color={COLORS.violet} />
                </TouchableOpacity>
              </View>

              {loadingHistory ? (
                <View style={styles.historyLoader}>
                  <ActivityIndicator size="small" color={COLORS.violet} />
                  <Text style={styles.mutedText}>Loading quiz history...</Text>
                </View>
              ) : quizHistory.length === 0 ? (
                <View style={styles.historyLoader}>
                  <Text style={styles.mutedText}>No quizzes found.</Text>
                </View>
              ) : (
                <>
                  <View style={{ gap: 10 }}>
                    {quizHistory.map((q) => (
                      <TouchableOpacity
                        key={q._id}
                        style={styles.historyItem}
                        onPress={() => handleViewSavedQuiz(q)}
                        activeOpacity={0.82}
                      >
                        <View style={{ flex: 1 }}>
                          <View style={styles.historyBadges}>
                            <View style={[styles.hBadge, { backgroundColor: COLORS.violetTint }]}>
                              <Text style={[styles.hBadgeText, { color: COLORS.violet }]}>
                                {q.mode === "mcq" ? "MCQ" : "Questions"}
                              </Text>
                            </View>
                            <View style={[styles.hBadge, { backgroundColor: COLORS.mintTint }]}>
                              <Text style={[styles.hBadgeText, { color: COLORS.mint }]}>
                                {q.difficulty}
                              </Text>
                            </View>
                            {q.mode === "mcq" && q.status === "completed" ? (
                              <View style={[styles.hBadge, { backgroundColor: "#F3E8FF" }]}>
                                <Text style={[styles.hBadgeText, { color: "#7E22CE" }]}>
                                  Score: {q.score}/{q.totalQuestions}
                                </Text>
                              </View>
                            ) : null}
                          </View>

                          <Text style={styles.hItemTitle} numberOfLines={1}>
                            {q.chapterName || q.subjectName || "Quiz"}
                          </Text>
                          <Text style={styles.hItemMeta}>
                            {new Date(q.createdAt).toLocaleDateString()} •{" "}
                            {q.questionCount || q.questions?.length || 0} Questions
                          </Text>
                        </View>

                        <View style={styles.hItemActions}>
                          <TouchableOpacity
                            style={styles.hViewBtn}
                            onPress={() => handleViewSavedQuiz(q)}
                          >
                            <Text style={styles.hViewText}>View</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.hDelBtn}
                            onPress={() => handleDeleteQuiz(q._id)}
                          >
                            <Trash2 size={15} color={COLORS.coral} />
                          </TouchableOpacity>
                        </View>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {historyTotalPages > 1 ? (
                    <View style={styles.paginationRow}>
                      <TouchableOpacity
                        style={[styles.pageBtn, historyPage === 1 && styles.disabledBtn]}
                        disabled={historyPage === 1}
                        onPress={() => setHistoryPage((p) => Math.max(p - 1, 1))}
                      >
                        <Text style={styles.pageBtnText}>Prev</Text>
                      </TouchableOpacity>

                      {Array.from({ length: historyTotalPages }, (_, i) => {
                        const pageNum = i + 1;
                        const active = historyPage === pageNum;
                        return (
                          <TouchableOpacity
                            key={pageNum}
                            style={[styles.pageNumBtn, active && styles.pageNumBtnActive]}
                            onPress={() => setHistoryPage(pageNum)}
                          >
                            <Text style={[styles.pageNumText, active && styles.pageNumTextActive]}>
                              {pageNum}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}

                      <TouchableOpacity
                        style={[
                          styles.pageBtn,
                          historyPage === historyTotalPages && styles.disabledBtn,
                        ]}
                        disabled={historyPage === historyTotalPages}
                        onPress={() => setHistoryPage((p) => Math.min(p + 1, historyTotalPages))}
                      >
                        <Text style={styles.pageBtnText}>Next</Text>
                      </TouchableOpacity>
                    </View>
                  ) : null}
                </>
              )}
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { flexGrow: 1, paddingTop: SPACING.md, paddingBottom: 32, gap: 16 },

  headerBanner: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 18,
    gap: 14,
    ...SHADOWS.xs,
  },
  headerBannerTablet: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  pageTitle: { fontFamily: FONTS.display, fontSize: fs(20), color: COLORS.ink },
  pageSubtitle: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft, marginTop: 4 },

  tabsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    backgroundColor: COLORS.paper,
    padding: 5,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignSelf: "flex-start",
  },
  tabBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 9 },
  tabBtnActive: { backgroundColor: COLORS.violet },
  tabText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.inkSoft },
  tabTextActive: { color: COLORS.paperRaised },

  errorBanner: {
    backgroundColor: COLORS.coralTint,
    borderWidth: 1,
    borderColor: "rgba(255, 122, 92, 0.35)",
    borderRadius: RADIUS.sm,
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  errorLeft: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  errorText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.coral, flex: 1 },

  // Setup Form
  setupCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 18,
    gap: 20,
    ...SHADOWS.xs,
  },
  stepBlock: { gap: 8 },
  stepTitle: { fontFamily: FONTS.display, fontSize: fs(15.5), color: COLORS.ink },
  twoCol: { gap: 10 },
  twoColTablet: { flexDirection: "row" },
  fieldLabel: { fontFamily: FONTS.sansSemi, fontSize: fs(11.5), color: COLORS.inkSoft, marginBottom: 4 },
  dropdownBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.paper,
    borderWidth: 1.5,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 13,
    paddingVertical: 11,
    gap: 8,
  },
  dropdownBtnOpen: { borderColor: COLORS.violet, backgroundColor: COLORS.paperRaised },
  dropdownText: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.ink, flex: 1 },
  dropdownMenu: {
    marginTop: 5,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    padding: 4,
    ...SHADOWS.sm,
  },
  optRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  optRowActive: { backgroundColor: COLORS.violetTint },
  optText: { fontFamily: FONTS.sansSemi, fontSize: fs(12.5), color: COLORS.ink, flex: 1 },
  optTextActive: { color: COLORS.violet },

  uploadDashBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    paddingVertical: 13,
    paddingHorizontal: 14,
    borderRadius: RADIUS.sm,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
  },
  uploadDashText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.violet },
  fileChip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 11,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.mintTint,
    borderWidth: 1,
    borderColor: "rgba(53, 183, 140, 0.35)",
  },
  fileChipLeft: { flexDirection: "row", alignItems: "center", gap: 8, flex: 1 },
  fileChipName: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.ink, flex: 1 },
  topicInput: {
    marginTop: 10,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontFamily: FONTS.sans,
    fontSize: fs(12.5),
    color: COLORS.ink,
  },

  diffRow: { flexDirection: "row", gap: 10 },
  diffBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
    alignItems: "center",
  },
  diffText: { fontFamily: FONTS.sansBold, fontSize: fs(12.5), color: COLORS.inkSoft },

  modeGrid: { gap: 10 },
  modeGridTablet: { flexDirection: "row" },
  modeCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
  },
  modeCardActive: { backgroundColor: COLORS.violet, borderColor: COLORS.violet },
  modeLabel: { fontFamily: FONTS.sansBold, fontSize: fs(13), color: COLORS.ink },
  modeDesc: { fontFamily: FONTS.sans, fontSize: fs(11), color: COLORS.inkSoft, marginTop: 2 },

  countRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  countChip: {
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.paper,
  },
  countChipActive: { backgroundColor: COLORS.ink, borderColor: COLORS.ink },
  countText: { fontFamily: FONTS.sansBold, fontSize: fs(12), color: COLORS.inkSoft },
  countTextActive: { color: COLORS.paperRaised },

  generateBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: COLORS.violet,
    paddingVertical: 14,
    borderRadius: RADIUS.sm,
    ...SHADOWS.sm,
  },
  generateBtnText: { fontFamily: FONTS.sansBold, fontSize: fs(13.5), color: COLORS.paperRaised },
  disabledBtn: { opacity: 0.5 },

  // History
  historyCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 16,
    ...SHADOWS.xs,
  },
  historyHead: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  historyTitle: { fontFamily: FONTS.display, fontSize: fs(15.5), color: COLORS.ink },
  refreshBtn: { padding: 6, borderRadius: 8, backgroundColor: COLORS.paper },
  historyLoader: { paddingVertical: 28, alignItems: "center", gap: 8 },
  mutedText: { fontFamily: FONTS.sans, fontSize: fs(12.5), color: COLORS.inkSoft },
  historyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.sm,
    padding: 13,
  },
  historyBadges: { flexDirection: "row", flexWrap: "wrap", gap: 6, marginBottom: 4 },
  hBadge: { paddingHorizontal: 7, paddingVertical: 2.5, borderRadius: 6 },
  hBadgeText: { fontFamily: FONTS.sansBold, fontSize: fs(10), textTransform: "uppercase" },
  hItemTitle: { fontFamily: FONTS.display, fontSize: fs(14), color: COLORS.ink },
  hItemMeta: { fontFamily: FONTS.sans, fontSize: fs(11), color: COLORS.inkSoft, marginTop: 2 },
  hItemActions: { flexDirection: "row", alignItems: "center", gap: 6 },
  hViewBtn: {
    backgroundColor: COLORS.violet,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },
  hViewText: { fontFamily: FONTS.sansBold, fontSize: fs(11.5), color: COLORS.paperRaised },
  hDelBtn: { padding: 7, borderRadius: 9, backgroundColor: COLORS.coralTint },
  paginationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
  },
  pageBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  pageBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.ink },
  pageNumBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.paper,
    borderWidth: 1,
    borderColor: COLORS.line,
    alignItems: "center",
    justifyContent: "center",
  },
  pageNumBtnActive: { backgroundColor: COLORS.violet, borderColor: COLORS.violet },
  pageNumText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.ink },
  pageNumTextActive: { color: COLORS.paperRaised },
});
