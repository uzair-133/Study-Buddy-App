import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { COLORS, FONTS } from "../constants/theme";

// Matches Frontend StudentLayOut / TeacherLayout mobile top header
export default function TopBar({ right }) {
  return (
    <View style={styles.bar}>
      <Text style={styles.brand}>StowRack Study</Text>
      {right || null}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.paperRaised,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  brand: {
    fontFamily: FONTS.display,
    fontSize: 18,
    color: COLORS.ink,
  },
});
