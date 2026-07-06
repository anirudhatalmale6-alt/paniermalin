import { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius } from "../../src/utils/theme";
import { api } from "../../src/api/client";
import { useAuth } from "../../src/context/AuthContext";

export default function HistoryScreen() {
  const { user } = useAuth();
  const [comparisons, setComparisons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadHistory(); }, []);

  async function loadHistory() {
    try {
      const { comparisons: data } = await api.comparisons.history();
      setComparisons(data);
    } catch {
      setComparisons([]);
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Historique</Text>
        {!user?.isPremium && (
          <View style={styles.limitBadge}>
            <Ionicons name="lock-closed" size={10} color={colors.textMuted} />
            <Text style={styles.limitText}>5 derniers (Premium = illimite)</Text>
          </View>
        )}
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {comparisons.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="time-outline" size={48} color={colors.textLight} />
            <Text style={styles.emptyTitle}>Aucun historique</Text>
            <Text style={styles.emptyText}>Vos comparaisons apparaitront ici</Text>
          </View>
        ) : (
          comparisons.map((comp) => (
            <View key={comp.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardDate}>
                  <Ionicons name="calendar-outline" size={14} color={colors.textMuted} />
                  <Text style={styles.dateText}>{formatDate(comp.createdAt)}</Text>
                </View>
                <View style={styles.modeBadge}>
                  <Text style={styles.modeBadgeText}>{comp.mode === "multi" ? "Multi" : "Standard"}</Text>
                </View>
              </View>

              <View style={styles.cardBody}>
                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Meilleur prix</Text>
                  <Text style={styles.statValue}>{Number(comp.bestTotal).toFixed(2)} EUR</Text>
                  {comp.bestStore && <Text style={styles.statStore}>{comp.bestStore.name}</Text>}
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Economie</Text>
                  <Text style={[styles.statValue, { color: colors.primary }]}>{Number(comp.savings).toFixed(2)} EUR</Text>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statBox}>
                  <Text style={styles.statLabel}>Articles</Text>
                  <Text style={styles.statValue}>{comp.itemCount}</Text>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.md },
  title: { fontSize: 22, fontWeight: "800", color: colors.text },
  limitBadge: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: spacing.xs },
  limitText: { fontSize: 11, color: colors.textMuted },
  content: { paddingHorizontal: spacing.xl, paddingBottom: 100 },

  emptyState: { alignItems: "center", paddingTop: 80 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: colors.textSecondary, marginTop: spacing.lg },
  emptyText: { fontSize: 13, color: colors.textMuted, marginTop: spacing.xs },

  card: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, overflow: "hidden" },
  cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  cardDate: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  dateText: { fontSize: 12, color: colors.textMuted, fontWeight: "500" },
  modeBadge: { backgroundColor: colors.primaryBg, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  modeBadgeText: { fontSize: 10, fontWeight: "600", color: colors.primary },

  cardBody: { flexDirection: "row", padding: spacing.lg },
  statBox: { flex: 1, alignItems: "center" },
  statLabel: { fontSize: 10, color: colors.textMuted, fontWeight: "500", marginBottom: 4 },
  statValue: { fontSize: 16, fontWeight: "800", color: colors.text },
  statStore: { fontSize: 10, color: colors.textSecondary, marginTop: 2 },
  statDivider: { width: 1, backgroundColor: colors.borderLight, marginVertical: -spacing.lg },
});
