import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Menu } from "lucide-react-native";
import { COLORS, FONTS } from "../constants/theme";
import SidebarDrawer from "./SidebarDrawer";

// Matches Frontend StudentLayOut / TeacherLayout mobile top header + slide-in Sidebar
export default function TopBar({ navigation, activeRoute = "Home" }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <>
      <View style={styles.bar}>
        <Text style={styles.brand}>StowRack Study</Text>
        <TouchableOpacity
          onPress={() => setDrawerOpen(true)}
          style={styles.menuBtn}
          accessibilityLabel="Open menu"
          activeOpacity={0.7}
        >
          <Menu size={22} color={COLORS.ink} />
        </TouchableOpacity>
      </View>

      <SidebarDrawer
        visible={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        navigation={navigation}
        activeRoute={activeRoute}
      />
    </>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: COLORS.paperRaised,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.line,
  },
  brand: {
    fontFamily: FONTS.display,
    fontSize: 19,
    color: COLORS.ink,
  },
  menuBtn: {
    padding: 4,
  },
});
