import { useEffect } from "react";
import { View, ActivityIndicator, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import { useAuth } from "../src/context/AuthContext";
import { colors } from "../src/utils/theme";
import { Ionicons } from "@expo/vector-icons";

export default function SplashScreen() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (user) {
        router.replace("/(tabs)");
      } else {
        router.replace("/auth/login");
      }
    }
  }, [loading, user]);

  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
        <Ionicons name="cart" size={48} color={colors.white} />
      </View>
      <Text style={styles.title}>PanierMalin</Text>
      <Text style={styles.subtitle}>Comparez, economisez !</Text>
      <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.bg },
  logoBox: { width: 80, height: 80, borderRadius: 24, backgroundColor: colors.primary, justifyContent: "center", alignItems: "center", marginBottom: 16 },
  title: { fontSize: 32, fontWeight: "800", color: colors.text, marginBottom: 4 },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 40 },
  loader: { marginTop: 20 },
});
