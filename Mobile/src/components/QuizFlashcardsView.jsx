import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Layers,
  RotateCcw,
  Shuffle,
} from "lucide-react-native";
import { COLORS, FONTS, RADIUS, SHADOWS, fs } from "../constants/theme";

// 1-to-1 match of Frontend/src/Components/dashboard/student/FlashcardsView.jsx
export default function QuizFlashcardsView({ deck, onBack }) {
  const [cards, setCards] = useState(deck?.flashcards || []);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownMap, setKnownMap] = useState({});

  const current = cards[index];
  const knownCount = Object.values(knownMap).filter(Boolean).length;
  const progressPct = cards.length > 0 ? Math.round((knownCount / cards.length) * 100) : 0;

  const goTo = (nextIdx) => {
    setFlipped(false);
    setIndex(nextIdx);
  };

  const handleShuffle = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setCards(shuffled);
    setIndex(0);
    setFlipped(false);
    setKnownMap({});
  };

  const markCard = (known) => {
    setKnownMap((prev) => ({ ...prev, [index]: known }));
    if (index < cards.length - 1) {
      goTo(index + 1);
    }
  };

  if (!current) {
    return (
      <View style={styles.emptyCard}>
        <Text style={styles.emptyText}>No flashcards found.</Text>
        <TouchableOpacity onPress={onBack} style={{ marginTop: 12 }}>
          <Text style={styles.backLink}>Back to Setup</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.75}>
          <ArrowLeft size={15} color={COLORS.violet} />
          <Text style={styles.backLink}>Back to Setup</Text>
        </TouchableOpacity>

        <View style={styles.deckTitleRow}>
          <Layers size={14} color={COLORS.violet} />
          <Text style={styles.deckTitle} numberOfLines={1}>
            {deck?.chapterName || deck?.subjectName || "Flashcards"}
          </Text>
        </View>

        <TouchableOpacity onPress={handleShuffle} style={styles.shuffleBtn} activeOpacity={0.8}>
          <Shuffle size={13} color={COLORS.ink} />
          <Text style={styles.shuffleText}>Shuffle</Text>
        </TouchableOpacity>
      </View>

      {/* Mastery Progress */}
      <View style={styles.progressCard}>
        <View style={styles.progressHead}>
          <Text style={styles.progressLabel}>
            Card {index + 1} of {cards.length}
          </Text>
          <Text style={styles.progressMastered}>
            {knownCount}/{cards.length} mastered ({progressPct}%)
          </Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>
      </View>

      {/* Interactive Flip Card */}
      <TouchableOpacity
        activeOpacity={0.92}
        onPress={() => setFlipped((prev) => !prev)}
        style={[styles.flipCard, flipped ? styles.flipCardBack : styles.flipCardFront]}
      >
        <View style={[styles.sidePill, flipped ? styles.backPill : styles.frontPill]}>
          <Text style={[styles.sidePillText, flipped ? styles.backPillText : styles.frontPillText]}>
            {flipped ? "ANSWER" : "QUESTION / CONCEPT"}
          </Text>
        </View>

        <Text style={flipped ? styles.backText : styles.frontText}>
          {flipped ? current.back : current.front}
        </Text>

        <Text style={flipped ? styles.flipHintBack : styles.flipHintFront}>
          {flipped ? "Tap card to flip back" : "Tap card to flip & see answer"}
        </Text>
      </TouchableOpacity>

      {/* Controls */}
      <View style={styles.controlsRow}>
        <View style={styles.navArrows}>
          <TouchableOpacity
            onPress={() => goTo(Math.max(0, index - 1))}
            disabled={index === 0}
            style={[styles.arrowBtn, index === 0 && styles.disabledBtn]}
            activeOpacity={0.8}
          >
            <ChevronLeft size={18} color={COLORS.ink} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => goTo(Math.min(cards.length - 1, index + 1))}
            disabled={index === cards.length - 1}
            style={[styles.arrowBtn, index === cards.length - 1 && styles.disabledBtn]}
            activeOpacity={0.8}
          >
            <ChevronRight size={18} color={COLORS.ink} />
          </TouchableOpacity>
        </View>

        <View style={styles.markBtns}>
          <TouchableOpacity
            onPress={() => markCard(false)}
            style={styles.reviewBtn}
            activeOpacity={0.8}
          >
            <RotateCcw size={14} color={COLORS.coral} />
            <Text style={styles.reviewBtnText}>Review Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => markCard(true)}
            style={styles.gotItBtn}
            activeOpacity={0.85}
          >
            <CircleCheck size={14} color={COLORS.paperRaised} />
            <Text style={styles.gotItBtnText}>Got It</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  emptyCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 28,
    alignItems: "center",
  },
  emptyText: { fontFamily: FONTS.sans, fontSize: fs(13), color: COLORS.inkSoft },
  topBar: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  backBtn: { flexDirection: "row", alignItems: "center", gap: 5 },
  backLink: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.violet },
  deckTitleRow: { flexDirection: "row", alignItems: "center", gap: 6, flexShrink: 1 },
  deckTitle: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.ink, maxWidth: 140 },
  shuffleBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: COLORS.paper,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  shuffleText: { fontFamily: FONTS.sansSemi, fontSize: fs(11.5), color: COLORS.ink },
  progressCard: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
    borderRadius: RADIUS.md,
    padding: 14,
  },
  progressHead: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  progressLabel: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft },
  progressMastered: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.mint },
  progressTrack: { height: 8, backgroundColor: COLORS.paper, borderRadius: 99, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: COLORS.mint, borderRadius: 99 },
  flipCard: {
    minHeight: 260,
    borderRadius: RADIUS.lg,
    padding: 22,
    justifyContent: "space-between",
    ...SHADOWS.sm,
  },
  flipCardFront: {
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  flipCardBack: {
    backgroundColor: COLORS.ink,
  },
  sidePill: {
    alignSelf: "flex-start",
    paddingHorizontal: 11,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  frontPill: { backgroundColor: COLORS.violetTint },
  backPill: { backgroundColor: "rgba(53, 183, 140, 0.22)" },
  sidePillText: { fontFamily: FONTS.sansBold, fontSize: fs(10.5), letterSpacing: 0.6 },
  frontPillText: { color: COLORS.violet },
  backPillText: { color: COLORS.mint },
  frontText: {
    fontFamily: FONTS.display,
    fontSize: fs(19),
    color: COLORS.ink,
    textAlign: "center",
    lineHeight: fs(26),
    marginVertical: 16,
  },
  backText: {
    fontFamily: FONTS.sans,
    fontSize: fs(14.5),
    color: COLORS.paper,
    textAlign: "center",
    lineHeight: fs(22),
    marginVertical: 16,
  },
  flipHintFront: { fontFamily: FONTS.sans, fontSize: fs(11.5), color: COLORS.inkSoft, textAlign: "center" },
  flipHintBack: { fontFamily: FONTS.sans, fontSize: fs(11.5), color: "rgba(255,255,255,0.6)", textAlign: "center" },
  controlsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  navArrows: { flexDirection: "row", gap: 8 },
  arrowBtn: {
    padding: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.paperRaised,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  disabledBtn: { opacity: 0.4 },
  markBtns: { flexDirection: "row", gap: 8 },
  reviewBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.coralTint,
    paddingHorizontal: 13,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
  },
  reviewBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.coral },
  gotItBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.mint,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.sm,
  },
  gotItBtnText: { fontFamily: FONTS.sansSemi, fontSize: fs(12), color: COLORS.paperRaised },
});
