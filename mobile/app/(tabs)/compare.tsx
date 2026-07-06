import { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius } from "../../src/utils/theme";
import { api } from "../../src/api/client";
import { useAuth } from "../../src/context/AuthContext";
import { ComparisonResult } from "../../src/types";

const RADIUS_OPTIONS = [5, 10, 20, 30, 50];

export default function CompareScreen() {
  const { user, refreshUser } = useAuth();
  const [selectedRadius, setSelectedRadius] = useState(10);
  const [mode, setMode] = useState<"single" | "multi">("single");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<ComparisonResult[] | null>(null);
  const [savings, setSavings] = useState(0);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [expandedStore, setExpandedStore] = useState<string | null>(null);

  const maxRadius = user?.isPremium ? 50 : 10;

  async function handleCompare() {
    if (!user) return;

    const lat = user.defaultLat || 48.8566;
    const lng = user.defaultLng || 2.3522;

    setLoading(true);
    try {
      const lists = await api.lists.getAll();
      if (!lists.lists.length || !lists.lists[0].items?.length) {
        Alert.alert("Liste vide", "Ajoutez des produits a votre liste avant de comparer");
        return;
      }

      const data = await api.comparisons.compare({
        lat, lng,
        radius: Math.min(selectedRadius, maxRadius),
        listId: lists.lists[0].id,
        mode,
      });

      setResults(data.stores);
      setSavings(data.savings);
      setRemaining(data.remaining);
      refreshUser();
    } catch (err: any) {
      Alert.alert("Erreur", err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Comparer les prix</Text>
        <Text style={styles.subtitle}>Trouvez le supermarche le moins cher pour votre liste</Text>

        {/* Radius Picker */}
        <Text style={styles.sectionLabel}>Rayon de recherche</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.radiusRow}>
          {RADIUS_OPTIONS.map((r) => {
            const locked = r > maxRadius;
            return (
              <TouchableOpacity
                key={r}
                style={[styles.radiusBtn, selectedRadius === r && styles.radiusBtnActive, locked && styles.radiusBtnLocked]}
                onPress={() => !locked && setSelectedRadius(r)}
              >
                <Text style={[styles.radiusBtnText, selectedRadius === r && styles.radiusBtnTextActive, locked && styles.radiusBtnTextLocked]}>
                  {r} km
                </Text>
                {locked && <Ionicons name="lock-closed" size={10} color={colors.textMuted} />}
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Mode */}
        <Text style={styles.sectionLabel}>Mode de comparaison</Text>
        <View style={styles.modeRow}>
          <TouchableOpacity style={[styles.modeBtn, mode === "single" && styles.modeBtnActive]} onPress={() => setMode("single")}>
            <Ionicons name="storefront" size={20} color={mode === "single" ? colors.white : colors.textSecondary} />
            <Text style={[styles.modeBtnText, mode === "single" && styles.modeBtnTextActive]}>Un seul magasin</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.modeBtn, mode === "multi" && styles.modeBtnActive, !user?.isPremium && styles.modeBtnLocked]}
            onPress={() => user?.isPremium ? setMode("multi") : Alert.alert("Premium", "Le mode multi-magasins est reserve aux utilisateurs Premium")}
          >
            <Ionicons name="grid" size={20} color={mode === "multi" ? colors.white : colors.textSecondary} />
            <Text style={[styles.modeBtnText, mode === "multi" && styles.modeBtnTextActive]}>Multi-magasins</Text>
            {!user?.isPremium && <Ionicons name="lock-closed" size={12} color={colors.textMuted} style={{ marginLeft: 4 }} />}
          </TouchableOpacity>
        </View>

        {/* Compare Button */}
        <TouchableOpacity style={[styles.compareBtn, loading && { opacity: 0.6 }]} onPress={handleCompare} disabled={loading}>
          {loading ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              <Ionicons name="search" size={20} color={colors.white} />
              <Text style={styles.compareBtnText}>Lancer la comparaison</Text>
            </>
          )}
        </TouchableOpacity>

        {/* Results */}
        {results && (
          <View style={styles.resultsSection}>
            {/* Summary */}
            <View style={styles.summaryCard}>
              <View style={styles.summaryLeft}>
                <Ionicons name="trophy" size={20} color={colors.accent} />
                <View>
                  <Text style={styles.summaryLabel}>Meilleur prix</Text>
                  <Text style={styles.summaryStore}>{results[0]?.storeName}</Text>
                </View>
              </View>
              <View>
                <Text style={styles.summaryTotal}>{results[0]?.total.toFixed(2)} EUR</Text>
                <Text style={styles.summarySavings}>Economie: {savings.toFixed(2)} EUR</Text>
              </View>
            </View>

            {remaining !== null && (
              <Text style={styles.remainingText}>Il vous reste {remaining} comparaison{remaining !== 1 ? "s" : ""} gratuite{remaining !== 1 ? "s" : ""}</Text>
            )}

            {/* Store Rankings */}
            {results.map((store, i) => (
              <TouchableOpacity
                key={store.storeId}
                style={[styles.storeCard, i === 0 && styles.storeCardBest]}
                onPress={() => setExpandedStore(expandedStore === store.storeId ? null : store.storeId)}
                activeOpacity={0.7}
              >
                <View style={styles.storeHeader}>
                  <View style={[styles.rankBadge, i === 0 && styles.rankBadgeBest]}>
                    <Text style={[styles.rankText, i === 0 && styles.rankTextBest]}>{i + 1}</Text>
                  </View>
                  <View style={styles.storeInfo}>
                    <View style={styles.storeNameRow}>
                      <Text style={styles.storeName}>{store.storeName}</Text>
                      {i === 0 && <View style={styles.cheapBadge}><Text style={styles.cheapBadgeText}>MOINS CHER</Text></View>}
                    </View>
                    <Text style={styles.storeAddress}>{store.address} - {store.distance} km</Text>
                    <Text style={styles.storeAvail}>{store.availableCount} dispo / {store.missingCount} manquant{store.missingCount !== 1 ? "s" : ""}</Text>
                  </View>
                  <View style={styles.storePrice}>
                    <Text style={[styles.storePriceText, i === 0 && { color: colors.primary }]}>{store.total.toFixed(2)} EUR</Text>
                    {i > 0 && <Text style={styles.storeDiff}>+{(store.total - results[0].total).toFixed(2)}</Text>}
                  </View>
                  <Ionicons name={expandedStore === store.storeId ? "chevron-up" : "chevron-down"} size={18} color={colors.textMuted} />
                </View>

                {expandedStore === store.storeId && (
                  <View style={styles.storeItems}>
                    {store.items.map((item) => (
                      <View key={item.productId} style={styles.itemRow}>
                        <Text style={styles.itemName} numberOfLines={1}>{item.productName} x{item.quantity}</Text>
                        {item.available ? (
                          <Text style={styles.itemPrice}>{(item.price! * item.quantity).toFixed(2)} EUR</Text>
                        ) : (
                          <Text style={styles.itemMissing}>Indisponible</Text>
                        )}
                      </View>
                    ))}
                  </View>
                )}
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 100 },
  title: { fontSize: 22, fontWeight: "800", color: colors.text },
  subtitle: { fontSize: 13, color: colors.textSecondary, marginTop: 4, marginBottom: spacing.xl },
  sectionLabel: { fontSize: 14, fontWeight: "700", color: colors.text, marginBottom: spacing.sm },
  radiusRow: { marginBottom: spacing.xl },
  radiusBtn: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, marginRight: spacing.sm, flexDirection: "row", alignItems: "center", gap: 4 },
  radiusBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  radiusBtnLocked: { opacity: 0.5 },
  radiusBtnText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  radiusBtnTextActive: { color: colors.white },
  radiusBtnTextLocked: { color: colors.textMuted },
  modeRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.xl },
  modeBtn: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, paddingVertical: 14, borderRadius: radius.md, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  modeBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  modeBtnLocked: { opacity: 0.6 },
  modeBtnText: { fontSize: 13, fontWeight: "600", color: colors.textSecondary },
  modeBtnTextActive: { color: colors.white },
  compareBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 16, marginBottom: spacing.xl },
  compareBtnText: { fontSize: 16, fontWeight: "700", color: colors.white },

  resultsSection: {},
  summaryCard: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.primaryBg, borderRadius: radius.lg, padding: spacing.lg, marginBottom: spacing.md },
  summaryLeft: { flexDirection: "row", alignItems: "center", gap: spacing.md },
  summaryLabel: { fontSize: 11, color: colors.textMuted },
  summaryStore: { fontSize: 16, fontWeight: "700", color: colors.text },
  summaryTotal: { fontSize: 18, fontWeight: "800", color: colors.primary, textAlign: "right" },
  summarySavings: { fontSize: 11, color: colors.primary, fontWeight: "600", textAlign: "right" },
  remainingText: { fontSize: 12, color: colors.textMuted, textAlign: "center", marginBottom: spacing.lg },

  storeCard: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.sm, overflow: "hidden" },
  storeCardBest: { borderColor: colors.primary, borderWidth: 2 },
  storeHeader: { flexDirection: "row", alignItems: "center", padding: spacing.lg, gap: spacing.md },
  rankBadge: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.borderLight, justifyContent: "center", alignItems: "center" },
  rankBadgeBest: { backgroundColor: colors.primary },
  rankText: { fontSize: 14, fontWeight: "800", color: colors.textSecondary },
  rankTextBest: { color: colors.white },
  storeInfo: { flex: 1 },
  storeNameRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  storeName: { fontSize: 14, fontWeight: "700", color: colors.text },
  cheapBadge: { backgroundColor: colors.primaryBg, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  cheapBadgeText: { fontSize: 9, fontWeight: "700", color: colors.primary },
  storeAddress: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  storeAvail: { fontSize: 10, color: colors.textMuted, marginTop: 1 },
  storePrice: { alignItems: "flex-end" },
  storePriceText: { fontSize: 16, fontWeight: "800", color: colors.text },
  storeDiff: { fontSize: 11, color: colors.danger, fontWeight: "600" },
  storeItems: { borderTopWidth: 1, borderTopColor: colors.borderLight, padding: spacing.lg, paddingTop: spacing.md },
  itemRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 4 },
  itemName: { flex: 1, fontSize: 12, color: colors.textSecondary },
  itemPrice: { fontSize: 12, fontWeight: "600", color: colors.text },
  itemMissing: { fontSize: 11, color: colors.danger, fontWeight: "500" },
});
