import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ScrollView, Alert, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { enquiryApi } from "@/services/api";
// eslint-disable-next-line @typescript-eslint/no-unused-vars

const TYPES = [
  { value: "general", label: "General" },
  { value: "quotation", label: "Request Quotation" },
  { value: "partnership", label: "Partnership" },
];

export default function SendEnquiryScreen() {
  const { businessId, businessName } = useLocalSearchParams<{ businessId: string; businessName: string }>();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({
    sender_name: "",
    sender_email: "",
    sender_phone: "",
    subject: "",
    message: "",
    type: "general",
  });

  const set = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }));

  const handleSend = async () => {
    if (!form.sender_name.trim() || !form.message.trim()) {
      Alert.alert("Required", "Please fill in your name and message");
      return;
    }
    setLoading(true);
    try {
      await enquiryApi.send({ ...form, business_id: Number(businessId) });
      setSent(true);
    } catch {
      Alert.alert("Error", "Failed to send enquiry. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.successBox}>
          <Text style={styles.successIcon}>✓</Text>
          <Text style={styles.successTitle}>Enquiry Sent!</Text>
          <Text style={styles.successSubtext}>
            {businessName} has been notified and will get back to you.
          </Text>
          <TouchableOpacity style={styles.doneBtn} onPress={() => router.back()}>
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Enquiry to</Text>
        <Text style={styles.bizName}>{businessName || `Business #${businessId}`}</Text>

        {/* Type selector */}
        <View style={styles.typeRow}>
          {TYPES.map((t) => (
            <TouchableOpacity
              key={t.value}
              style={[styles.typeChip, form.type === t.value && styles.typeChipActive]}
              onPress={() => set("type", t.value)}
            >
              <Text style={[styles.typeChipText, form.type === t.value && styles.typeChipTextActive]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <FieldInput label="Your Name *" value={form.sender_name} onChangeText={(v) => set("sender_name", v)} placeholder="Ahmad Khan" />
        <FieldInput label="Email" value={form.sender_email} onChangeText={(v) => set("sender_email", v)} placeholder="you@example.com" keyboardType="email-address" />
        <FieldInput label="Phone" value={form.sender_phone} onChangeText={(v) => set("sender_phone", v)} placeholder="+91 94..." keyboardType="phone-pad" />
        <FieldInput label="Subject" value={form.subject} onChangeText={(v) => set("subject", v)} placeholder="e.g. Bulk order enquiry" />

        <View>
          <Text style={styles.label}>Message *</Text>
          <TextInput
            style={[styles.input, styles.textarea]}
            value={form.message}
            onChangeText={(v) => set("message", v)}
            placeholder="Describe what you need..."
            placeholderTextColor="#9ca3af"
            multiline
            numberOfLines={5}
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          style={[styles.sendBtn, loading && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={loading}
        >
          {loading
            ? <ActivityIndicator color="#fff" />
            : <Text style={styles.sendBtnText}>Send Enquiry</Text>}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

function FieldInput({
  label, value, onChangeText, placeholder, keyboardType,
}: {
  label: string; value: string; onChangeText: (v: string) => void;
  placeholder?: string; keyboardType?: "default" | "email-address" | "phone-pad";
}) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9ca3af"
        keyboardType={keyboardType ?? "default"}
        autoCapitalize="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  scroll: { padding: 16, gap: 14 },
  title: { fontSize: 13, color: "#6b7280", fontWeight: "500" },
  bizName: { fontSize: 20, fontWeight: "700", color: "#111827", marginBottom: 4 },
  typeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  typeChip: { borderWidth: 1.5, borderColor: "#e5e7eb", borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  typeChipActive: { borderColor: "#16a34a", backgroundColor: "#f0fdf4" },
  typeChipText: { fontSize: 13, color: "#6b7280" },
  typeChipTextActive: { color: "#16a34a", fontWeight: "600" },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 5 },
  input: { backgroundColor: "#fff", borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: "#111", borderWidth: 1, borderColor: "#e5e7eb" },
  textarea: { height: 110, paddingTop: 12 },
  sendBtn: { backgroundColor: "#16a34a", borderRadius: 12, paddingVertical: 15, alignItems: "center", marginTop: 8 },
  sendBtnDisabled: { opacity: 0.6 },
  sendBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  successBox: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  successIcon: { fontSize: 56, color: "#16a34a", marginBottom: 16 },
  successTitle: { fontSize: 22, fontWeight: "700", color: "#111827", marginBottom: 8 },
  successSubtext: { fontSize: 14, color: "#6b7280", textAlign: "center", marginBottom: 32 },
  doneBtn: { backgroundColor: "#16a34a", borderRadius: 12, paddingVertical: 14, paddingHorizontal: 48 },
  doneBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
