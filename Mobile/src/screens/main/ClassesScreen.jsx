import React, { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Users } from "lucide-react-native";
import api from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import TopBar from "../../components/TopBar";
import { COLORS, FONTS, RADIUS, SPACING } from "../../constants/theme";

export default function ClassesScreen({ navigation }) {
  const { user } = useAuth();
  const isTeacher = user?.role === "teacher";
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadClasses = useCallback(async () => {
    try {
      const endpoint = isTeacher ? "/api/class/getMyClass" : "/api/class/getJoinedClass";
      const res = await api.get(endpoint);
      const list = res.data?.data || res.data?.classes || res.data?.joinedClasses || res.data?.myClasses || [];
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

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <TopBar navigation={navigation} activeRoute="Classes" />
      <View style={styles.header}>
        <Text style={styles.title}>{isTeacher ? "My Classes" : "Joined Classes"}</Text>
      </View>

      {loading ? (
        <ActivityIndicator color={COLORS.violet} style={{ marginTop: 32 }} />
      ) : (
        <FlatList
          data={classes}
          keyExtractor={(item, idx) => item._id || item.classId?._id || String(idx)}
          contentContainerStyle={styles.list}
          onRefresh={loadClasses}
          refreshing={loading}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {isTeacher ? "You haven't created any classes yet." : "You haven't joined any classes yet."}
            </Text>
          }
          renderItem={({ item }) => {
            const cls = item.classId || item;
            return (
              <View style={styles.card}>
                <View style={styles.iconBox}>
                  <Users size={18} color={COLORS.violet} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>{cls.name || cls.title || "Untitled Class"}</Text>
                  {cls.joinCode ? (
                    <Text style={styles.cardMeta}>Join Code: {cls.joinCode}</Text>
                  ) : null}
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  header: { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.sm },
  title: { fontFamily: FONTS.display, fontSize: 24, color: COLORS.ink },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: 24 },
  emptyText: { fontFamily: FONTS.sans, textAlign: "center", color: COLORS.inkSoft, marginTop: 40, fontSize: 14 },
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
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.violetTint,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTitle: { fontFamily: FONTS.sansBold, fontSize: 15, color: COLORS.ink },
  cardMeta: { fontFamily: FONTS.sans, fontSize: 12, color: COLORS.inkSoft, marginTop: 2 },
});
