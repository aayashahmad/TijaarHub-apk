import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { useRouter } from "expo-router";
import { useAuthStore } from "@/store/auth";
import { authApi } from "@/services/api";

export default function RegisterScreen() {
  const [form, setForm] = useState({ email: "", full_name: "", password: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const router = useRouter();

  const handleRegister = async () => {
    if (!form.email || !form.full_name || !form.password) return;
    setLoading(true);
    try {
      await authApi.register(form);
      await login(form.email, form.password);
      router.replace("/(tabs)/profile");
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      Alert.alert("Registration Failed", msg || "Please try again");
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { key: "full_name", label: "Full Name", placeholder: "Ahmad Khan", secure: false, keyboard: "default" as const },
    { key: "email", label: "Email", placeholder: "you@example.com", secure: false, keyboard: "email-address" as const },
    { key: "phone", label: "Phone (optional)", placeholder: "+91 94...", secure: false, keyboard: "phone-pad" as const },
    { key: "password", label: "Password", placeholder: "Min 8 characters", secure: true, keyboard: "default" as const },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Create account</Text>
      <Text style={styles.subtitle}>Join TijaarHub</Text>

      {fields.map(({ key, label, placeholder, secure, keyboard }) => (
        <View key={key}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            style={styles.input}
            placeholder={placeholder}
            placeholderTextColor="#9ca3af"
            value={form[key as keyof typeof form]}
            onChangeText={(v) => setForm((f) => ({ ...f, [key]: v }))}
            secureTextEntry={secure}
            keyboardType={keyboard}
            autoCapitalize="none"
          />
        </View>
      ))}

      <TouchableOpacity style={[styles.btn, loading && styles.btnDisabled]} onPress={handleRegister} disabled={loading}>
        <Text style={styles.btnText}>{loading ? "Creating..." : "Create Account"}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.push("/(auth)/login")} style={styles.link}>
        <Text style={styles.linkText}>Already have an account? Sign in</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  content: { padding: 20, paddingTop: 40 },
  title: { fontSize: 24, fontWeight: "700", color: "#111827", textAlign: "center" },
  subtitle: { fontSize: 14, color: "#6b7280", textAlign: "center", marginTop: 4, marginBottom: 24 },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 },
  input: { backgroundColor: "#fff", borderRadius: 12, paddingHorizontal: 16, paddingVertical: 13, fontSize: 15, color: "#111", marginBottom: 14, borderWidth: 1, borderColor: "#e5e7eb" },
  btn: { backgroundColor: "#16a34a", borderRadius: 12, paddingVertical: 15, alignItems: "center", marginTop: 8 },
  btnDisabled: { opacity: 0.6 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  link: { marginTop: 20, alignItems: "center" },
  linkText: { color: "#16a34a", fontSize: 14 },
});
