import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius } from "../../src/utils/theme";
import { useAuth } from "../../src/context/AuthContext";

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    Alert.alert("Deconnexion", "Voulez-vous vous deconnecter ?", [
      { text: "Annuler", style: "cancel" },
      { text: "Deconnecter", style: "destructive", onPress: async () => { await logout(); router.replace("/auth/login"); } },
    ]);
  }

  const savings = Number(user?.totalSavings || 0).toFixed(2);
  const comparisons = user?.comparisonsUsedThisMonth || 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.avatarBox}>
            <Ionicons name="person" size={32} color={colors.white} />
          </View>
          <Text style={styles.profileName}>{user?.firstName || ""} {user?.lastName || ""}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
          <View style={[styles.typeBadge, user?.isPremium && styles.typeBadgePremium]}>
            {user?.isPremium && <Ionicons name="star" size={12} color={colors.accent} />}
            <Text style={[styles.typeBadgeText, user?.isPremium && styles.typeBadgeTextPremium]}>
              {user?.isPremium ? "Premium" : "Gratuit"}
            </Text>
          </View>
        </View>

        {/* Savings Highlight */}
        <View style={styles.savingsCard}>
          <Ionicons name="wallet" size={28} color={colors.primary} />
          <View style={styles.savingsInfo}>
            <Text style={styles.savingsLabel}>Economies depuis votre inscription</Text>
            <Text style={styles.savingsAmount}>{savings} EUR</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{comparisons}</Text>
            <Text style={styles.statLabel}>Comparaisons ce mois</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{user?.defaultRadius || 10} km</Text>
            <Text style={styles.statLabel}>Rayon de recherche</Text>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menu}>
          <MenuItem icon="person-outline" label="Modifier le profil" onPress={() => {}} />
          <MenuItem icon="location-outline" label="Adresse par defaut" onPress={() => {}} />
          <MenuItem icon="notifications-outline" label="Alertes de prix" locked={!user?.isPremium} onPress={() => {}} />
          <MenuItem icon="star-outline" label={user?.isPremium ? "Gerer l'abonnement" : "Passer Premium"} highlight={!user?.isPremium} onPress={() => {}} />
        </View>

        <View style={styles.menu}>
          <MenuItem icon="help-circle-outline" label="Aide & FAQ" onPress={() => {}} />
          <MenuItem icon="document-text-outline" label="Conditions d'utilisation" onPress={() => {}} />
          <MenuItem icon="shield-checkmark-outline" label="Politique de confidentialite" onPress={() => {}} />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text style={styles.logoutText}>Se deconnecter</Text>
        </TouchableOpacity>

        <Text style={styles.version}>PanierMalin v1.0.0</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

function MenuItem({ icon, label, onPress, locked, highlight }: { icon: string; label: string; onPress: () => void; locked?: boolean; highlight?: boolean }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <Ionicons name={icon as any} size={20} color={highlight ? colors.accent : colors.textSecondary} />
      <Text style={[styles.menuItemText, highlight && { color: colors.accent, fontWeight: "700" }]}>{label}</Text>
      {locked && <Ionicons name="lock-closed" size={14} color={colors.textMuted} style={{ marginRight: spacing.xs }} />}
      <Ionicons name="chevron-forward" size={16} color={colors.textLight} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: 100 },

  profileCard: { alignItems: "center", backgroundColor: colors.card, borderRadius: radius.xl, padding: spacing.xxl, marginBottom: spacing.lg, borderWidth: 1, borderColor: colors.border },
  avatarBox: { width: 64, height: 64, borderRadius: 20, backgroundColor: colors.primary, justifyContent: "center", alignItems: "center", marginBottom: spacing.md },
  profileName: { fontSize: 20, fontWeight: "800", color: colors.text },
  profileEmail: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  typeBadge: { flexDirection: "row", alignItems: "center", gap: 4, marginTop: spacing.md, backgroundColor: colors.borderLight, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  typeBadgePremium: { backgroundColor: colors.accentLight },
  typeBadgeText: { fontSize: 12, fontWeight: "600", color: colors.textSecondary },
  typeBadgeTextPremium: { color: colors.accent },

  savingsCard: { flexDirection: "row", alignItems: "center", gap: spacing.lg, backgroundColor: colors.primaryBg, borderRadius: radius.lg, padding: spacing.xl, marginBottom: spacing.lg },
  savingsInfo: { flex: 1 },
  savingsLabel: { fontSize: 12, color: colors.textSecondary },
  savingsAmount: { fontSize: 24, fontWeight: "800", color: colors.primary, marginTop: 2 },

  statsRow: { flexDirection: "row", gap: spacing.md, marginBottom: spacing.xl },
  statCard: { flex: 1, backgroundColor: colors.card, borderRadius: radius.lg, padding: spacing.lg, alignItems: "center", borderWidth: 1, borderColor: colors.border },
  statNumber: { fontSize: 22, fontWeight: "800", color: colors.text },
  statLabel: { fontSize: 10, color: colors.textMuted, marginTop: 4, textAlign: "center" },

  menu: { backgroundColor: colors.card, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.lg, overflow: "hidden" },
  menuItem: { flexDirection: "row", alignItems: "center", paddingVertical: 14, paddingHorizontal: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.borderLight, gap: spacing.md },
  menuItemText: { flex: 1, fontSize: 14, fontWeight: "500", color: colors.text },

  logoutBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: spacing.sm, paddingVertical: 14, marginBottom: spacing.lg },
  logoutText: { fontSize: 15, fontWeight: "600", color: colors.danger },

  version: { textAlign: "center", fontSize: 12, color: colors.textLight },
});
