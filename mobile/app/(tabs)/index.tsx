import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../../src/context/AuthContext";
import { colors, spacing, radius } from "../../src/utils/theme";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const firstName = user?.firstName || "Utilisateur";
  const savings = Number(user?.totalSavings || 0).toFixed(2);
  const isPremium = user?.isPremium;
  const comparisonsLeft = isPremium ? null : 10 - (user?.comparisonsUsedThisMonth || 0);

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Bonjour {firstName} !</Text>
            <Text style={styles.subGreeting}>Pret a economiser ?</Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/(tabs)/profile")} style={styles.avatarBtn}>
            <Ionicons name="person-circle" size={40} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Savings Card */}
        <View style={styles.savingsCard}>
          <View style={styles.savingsIcon}>
            <Ionicons name="wallet" size={24} color={colors.white} />
          </View>
          <View style={styles.savingsContent}>
            <Text style={styles.savingsLabel}>Economies totales</Text>
            <Text style={styles.savingsAmount}>{savings} EUR</Text>
          </View>
          {!isPremium && (
            <View style={styles.freeBadge}>
              <Text style={styles.freeBadgeText}>Gratuit</Text>
            </View>
          )}
          {isPremium && (
            <View style={styles.premiumBadge}>
              <Ionicons name="star" size={12} color={colors.accent} />
              <Text style={styles.premiumBadgeText}>Premium</Text>
            </View>
          )}
        </View>

        {/* Comparisons counter */}
        {!isPremium && comparisonsLeft !== null && (
          <View style={styles.counterCard}>
            <Ionicons name="analytics" size={20} color={colors.primary} />
            <Text style={styles.counterText}>
              Il vous reste <Text style={styles.counterBold}>{comparisonsLeft} comparaison{comparisonsLeft !== 1 ? "s" : ""}</Text> gratuite{comparisonsLeft !== 1 ? "s" : ""} ce mois-ci
            </Text>
          </View>
        )}

        {/* Quick Actions */}
        <Text style={styles.sectionTitle}>Actions rapides</Text>
        <View style={styles.actionsGrid}>
          <ActionCard icon="list" label="Ma liste" sublabel="Creer ou modifier" color="#3b82f6" onPress={() => router.push("/(tabs)/list")} />
          <ActionCard icon="bar-chart" label="Comparer" sublabel="Trouver le moins cher" color={colors.primary} onPress={() => router.push("/(tabs)/compare")} />
          <ActionCard icon="time" label="Historique" sublabel="Voir mes recherches" color="#8b5cf6" onPress={() => router.push("/(tabs)/history")} />
          <ActionCard icon="location" label="Magasins" sublabel="Autour de moi" color="#f59e0b" onPress={() => router.push("/(tabs)/compare")} />
        </View>

        {/* Premium CTA */}
        {!isPremium && (
          <TouchableOpacity style={styles.premiumCta}>
            <View style={styles.premiumCtaLeft}>
              <Ionicons name="star" size={24} color={colors.accent} />
              <View style={styles.premiumCtaText}>
                <Text style={styles.premiumCtaTitle}>Passez Premium</Text>
                <Text style={styles.premiumCtaDesc}>Comparaisons illimitees, multi-magasins, alertes prix</Text>
              </View>
            </View>
            <View style={styles.premiumCtaPrice}>
              <Text style={styles.premiumCtaPriceText}>3,99 EUR/mois</Text>
            </View>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function ActionCard({ icon, label, sublabel, color, onPress }: { icon: string; label: string; sublabel: string; color: string; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.actionCard} onPress={onPress} activeOpacity={0.7}>
      <View style={[styles.actionIcon, { backgroundColor: color + "15" }]}>
        <Ionicons name={icon as any} size={22} color={color} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
      <Text style={styles.actionSublabel}>{sublabel}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: 100 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: spacing.lg, marginBottom: spacing.xl },
  greeting: { fontSize: 24, fontWeight: "800", color: colors.text },
  subGreeting: { fontSize: 14, color: colors.textSecondary, marginTop: 2 },
  avatarBtn: {},

  savingsCard: { flexDirection: "row", alignItems: "center", backgroundColor: colors.primary, borderRadius: radius.xl, padding: spacing.xl, marginBottom: spacing.lg },
  savingsIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.2)", justifyContent: "center", alignItems: "center", marginRight: spacing.lg },
  savingsContent: { flex: 1 },
  savingsLabel: { fontSize: 12, color: "rgba(255,255,255,0.8)", fontWeight: "600" },
  savingsAmount: { fontSize: 28, fontWeight: "800", color: colors.white, marginTop: 2 },
  freeBadge: { backgroundColor: "rgba(255,255,255,0.2)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  freeBadgeText: { fontSize: 11, color: colors.white, fontWeight: "600" },
  premiumBadge: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "rgba(255,255,255,0.2)", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  premiumBadgeText: { fontSize: 11, color: colors.white, fontWeight: "600" },

  counterCard: { flexDirection: "row", alignItems: "center", gap: spacing.sm, backgroundColor: colors.primaryBg, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.xl },
  counterText: { flex: 1, fontSize: 13, color: colors.textSecondary, lineHeight: 18 },
  counterBold: { fontWeight: "700", color: colors.primary },

  sectionTitle: { fontSize: 18, fontWeight: "700", color: colors.text, marginBottom: spacing.lg },

  actionsGrid: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, marginBottom: spacing.xl },
  actionCard: { width: "47%", backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.border },
  actionIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: "center", alignItems: "center", marginBottom: spacing.sm },
  actionLabel: { fontSize: 14, fontWeight: "700", color: colors.text },
  actionSublabel: { fontSize: 11, color: colors.textMuted, marginTop: 2 },

  premiumCta: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", backgroundColor: colors.accentLight, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: "#fde68a" },
  premiumCtaLeft: { flexDirection: "row", alignItems: "center", flex: 1, gap: spacing.md },
  premiumCtaText: { flex: 1 },
  premiumCtaTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
  premiumCtaDesc: { fontSize: 11, color: colors.textSecondary, marginTop: 2 },
  premiumCtaPrice: { backgroundColor: colors.accent, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  premiumCtaPriceText: { fontSize: 12, fontWeight: "700", color: colors.white },
});
