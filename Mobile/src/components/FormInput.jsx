import React, { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { COLORS, FONTS, FONT_SIZE, RADIUS } from "../constants/theme";

// Matches Frontend `.input-field`:
// px-4 py-2.5 border border-line rounded-xl bg-paper/70 text-ink text-sm
// focus: border-violet + ring-2 ring-violet/30
export default function FormInput({
  label,
  labelRight,
  rightAccessory,
  style,
  inputStyle,
  ...inputProps
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.group, style]}>
      {label ? (
        <View style={styles.labelRow}>
          <Text style={styles.label}>{label}</Text>
          {labelRight || null}
        </View>
      ) : null}

      <View style={[styles.ring, focused && styles.ringFocused]}>
        <View style={[styles.field, focused && styles.fieldFocused]}>
          <TextInput
            placeholderTextColor={COLORS.inkSoft}
            {...inputProps}
            onFocus={(e) => {
              setFocused(true);
              inputProps.onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              inputProps.onBlur?.(e);
            }}
            style={[styles.input, inputStyle]}
          />
          {rightAccessory || null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  labelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontFamily: FONTS.sansSemi, fontSize: FONT_SIZE.sm, color: COLORS.ink },
  ring: {
    borderRadius: RADIUS.sm + 3,
    borderWidth: 3,
    borderColor: "transparent",
    margin: -3,
  },
  ringFocused: { borderColor: "rgba(108, 79, 214, 0.30)" },
  field: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: "rgba(241, 238, 251, 0.7)",
    borderRadius: RADIUS.sm,
  },
  fieldFocused: { borderColor: COLORS.violet },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontFamily: FONTS.sans,
    fontSize: FONT_SIZE.sm,
    color: COLORS.ink,
  },
});
