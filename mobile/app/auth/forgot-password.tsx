import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";
import { api } from "../../src/api/client";
import { colors, spacing, radius } from "../../src/utils/theme";
import { Ionicons } from "@expo/vector-icons";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const router = useRouter();

  async function handleSubmit() {
    if (!email.trim()) { Alert.alert("Erreur", "Email requis"); return; }
    setLoading(true);
    try {
      await api.auth.forgotPassword(email.trim());
      setSent(true);
    } catch (err: any) {
      Alert.alert("Erreur", err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={24} color={colors.text} />
      </TouchableOpacity>

      <Text style={styles.title}>Mot de passe oublie</Text>

      {sent ? (
        <View style={styles.sentBox}>
          <Ionicons name="checkmark-circle" size={48} color={colors.primary} />
          <Text style={styles.sentText}>Si un compte existe avec cet email, vous recevrez un lien de reinitialisation.</Text>
          <TouchableOpacity style={styles.btn} onPress={() => router.back()}>
            <Text style={styles.btnText}>Retour a la connexion</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <Text style={styles.subtitle}>Entrez votre email pour recevoir un lien de reinitialisation.</Text>
          <View style={styles.inputGroup}>
            <Ionicons name="mail-outline" size={20} color={colors.textMuted} style={styles.inputIcon} />
            <TextInput style={styles.input} placeholder="Email" placeholderTextColor={colors.textLight} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          </View>
          <TouchableOpacity style={[styles.btn, loading && { opacity: 0.6 }]} onPress={handleSubmit} disabled={loading}>
            <Text style={styles.btnText}>{loading ? "Envoi..." : "Envoyer"}</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing.xl, paddingTop: 60 },
  backBtn: { marginBottom: spacing.xl },
  title: { fontSize: 28, fontWeight: "800", color: colors.text, marginBottom: spacing.sm },
  subtitle: { fontSize: 14, color: colors.textSecondary, marginBottom: 32 },
  inputGroup: { flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.xl, paddingHorizontal: spacing.lg },
  inputIcon: { marginRight: spacing.sm },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: colors.text },
  btn: { backgroundColor: colors.primary, borderRadius: radius.md, paddingVertical: 16, alignItems: "center" },
  btnText: { color: colors.white, fontSize: 16, fontWeight: "700" },
  sentBox: { alignItems: "center", marginTop: 40, gap: 16 },
  sentText: { fontSize: 15, color: colors.textSecondary, textAlign: "center", lineHeight: 22 },
});
