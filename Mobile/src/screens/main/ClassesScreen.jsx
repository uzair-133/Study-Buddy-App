import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Users } from "lucide-react-native";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import TopBar from "../../components/TopBar";
import FadeInView from "../../components/FadeInView";
import { useResponsive } from "../../utils/responsive";
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING, fs } from "../../constants/theme";

export default function ClassesScreen({ navigation }) {
  const { user } = useAuth();
  const { horizontalPadding, maxContentWidth } = useResponsive();
  const isTeacher = user?.role === "teacher";
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadClasses = useCallback(async () => {
    try {
      const endpoint = isTeacher ? "/api/class/getMyClass" : "/api/class/getJoinedClass";
      const res = await api.get(endpoint);
      const list =
        res.data?.data || res.data?.classes || res.data?.joinedClasses || res.data?.myClasses || [];
      setClasses(Array.isArray(list) ? list : []);
    } catch (err) {
      console.warn("Failed to load classes:", err.message);
    } finally {
      setLoading(false);
    }
  }, [isTeacher]);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  const containerStyle = {
    paddingHorizontal: horizontalPadding,
    maxWidth: maxContentWidth,
    width: "100%",
    alignSelf: "center",
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Classes" />
      <View style={[styles.header, containerStyle]}>
        <Text style={styles.title}>{isTeacher ? "My Classes" : "Joined Classes"}</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.violet} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={classes}
          keyExtractor={(item, idx) => item._id || item.classId?._id || String(idx)}
          contentContainerStyle={[styles.list, containerStyle]}
          onRefresh={loadClasses}
          refreshing={loading}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>
                {isTeacher
                  ? "You haven't created any classes yet."
                  : "You haven't joined any classes yet."}
              </Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const cls = item.classId || item;
            return (
              <FadeInView delay={Math.min(index * 50, 200)} distance={12}>
                <View style={styles.card}>
                  <View style={styles.iconBox}>
                    <Users size={17} color={COLORS.violet} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {cls.name || cls.title || "Untitled Class"}
                    </Text>
                    {cls.joinCode ? (
                      <Text style={styles.cardMeta}>Join Code: {cls.joinCode}</Text>
                    ) : null}
                  </View>
                </View>
              </FadeInView>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  header: { paddingTop: SPACING.md, paddingBottom: SPACING.sm },
  title: { fontFamily: FONTS.display, fontSize: fs(20), color: COLORS.ink },
  list: { paddingBottom: 24 },
  emptyCard: {
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 20,
    marginTop: 12,
    alignItems: "center",
  },
  emptyText: { fontFamily: FONTS.sans, textAlign: "center", color: COLORS.inkSoft, fontSize: fs(13) },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.paperRaised,
    borderRadius: RADIUS.md,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 10,
    gap: 12,
    ...SHADOWS.xs,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontFamily: FONTS.sansBold, fontSize: fs(14), color: COLORS.ink },
  cardMeta: { fontFamily: FONTS.sans, fontSize: fs(12), color: COLORS.inkSoft, marginTop: 2 },
});
