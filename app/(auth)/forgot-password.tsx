import { useState } from "react";
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, Alert, ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { authApi } from "@/services/api";

type Step = "email" | "otp" | "newpass";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [loading, setLoading] = useState(false);

  const stepIdx = ["email", "otp", "newpass"].indexOf(step);

  async function handleRequestOTP() {
    if (!email) return;
    setLoading(true);
    try {
      await authApi.forgotPassword(email);
      Alert.alert("Code Sent", "Check your phone or email for the 6-digit code.");
      setStep("otp");
    } catch (err: any) {
      Alert.alert("Error", err?.response?.data?.detail || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOTP() {
    if (otp.length !== 6) {
      Alert.alert("Error", "Enter the 6-digit code");
      return;
    }
    setLoading(true);
    try {
      await authApi.verifyOtp(email, otp);
      Alert.alert("Verified", "Now set your new password.");
      setStep("newpass");
    } catch (err: any) {
      Alert.alert("Error", err?.response?.data?.detail || "Invalid code");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword() {
    if (password.length < 8) {
      Alert.alert("Error", "Password must be at least 8 characters");
      return;
    }
    if (password !== confirmPw) {
      Alert.alert("Error", "Passwords don't match");
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword(email, otp, password);
      Alert.alert("Done", "Password changed! You can now log in.", [
        { text: "Go to Login", onPress: () => router.replace("/(auth)/login") },
      ]);
    } catch (err: any) {
      Alert.alert("Error", err?.response?.data?.detail || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={s.container}
    >
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.card}>
          <Text style={s.title}>Reset Password</Text>
          <Text style={s.subtitle}>
            {step === "email" && "Enter your email to get a reset code"}
            {step === "otp" && "Enter the 6-digit code we sent you"}
            {step === "newpass" && "Choose a new password"}
          </Text>

          {/* Step dots */}
          <View style={s.dots}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={[s.dot, i <= stepIdx && s.dotActive]} />
            ))}
          </View>

          {/* Step 1: Email */}
          {step === "email" && (
            <>
              <TextInput
                style={s.input}
                placeholder="Email address"
                placeholderTextColor="#9ca3af"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={[s.btn, loading && s.btnOff]}
                onPress={handleRequestOTP}
                disabled={loading}
              >
                <Text style={s.btnText}>{loading ? "Sending..." : "Send Reset Code"}</Text>
              </TouchableOpacity>
            </>
          )}

          {/* Step 2: OTP */}
          {step === "otp" && (
            <>
              <TextInput
                style={[s.input, s.otpInput]}
                placeholder="••••••"
                placeholderTextColor="#9ca3af"
                value={otp}
                onChangeText={(t) => setOtp(t.replace(/\D/g, "").slice(0, 6))}
                keyboardType="number-pad"
                maxLength={6}
              />
              <Text style={s.hint}>Sent to {email}</Text>
              <TouchableOpacity
                style={[s.btn, (loading || otp.length !== 6) && s.btnOff]}
                onPress={handleVerifyOTP}
                disabled={loading || otp.length !== 6}
              >
                <Text style={s.btnText}>{loading ? "Verifying..." : "Verify Code"}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setStep("email"); setOtp(""); }}>
                <Text style={s.linkText}>Didn't get it? Go back</Text>
              </TouchableOpacity>
            </>
          )}

          {/* Step 3: New Password */}
          {step === "newpass" && (
            <>
              <TextInput
                style={s.input}
                placeholder="New password (min 8 chars)"
                placeholderTextColor="#9ca3af"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
              <TextInput
                style={s.input}
                placeholder="Confirm password"
                placeholderTextColor="#9ca3af"
                value={confirmPw}
                onChangeText={setConfirmPw}
                secureTextEntry
              />
              <TouchableOpacity
                style={[s.btn, loading && s.btnOff]}
                onPress={handleResetPassword}
                disabled={loading}
              >
                <Text style={s.btnText}>{loading ? "Updating..." : "Set New Password"}</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity onPress={() => router.back()} style={{ marginTop: 20 }}>
            <Text style={s.linkText}>← Back to Login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  scroll: { flexGrow: 1, justifyContent: "center", padding: 20 },
  card: {
    backgroundColor: "#fff", borderRadius: 20, padding: 28,
    shadowColor: "#000", shadowOpacity: 0.05, shadowRadius: 10, elevation: 2,
  },
  title: { fontSize: 24, fontWeight: "700", color: "#111827", textAlign: "center" },
  subtitle: { fontSize: 14, color: "#6b7280", textAlign: "center", marginTop: 4, marginBottom: 16 },
  dots: { flexDirection: "row", justifyContent: "center", gap: 8, marginBottom: 20 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: "#e5e7eb" },
  dotActive: { backgroundColor: "#16a34a" },
  input: {
    backgroundColor: "#f3f4f6", borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 13,
    fontSize: 15, color: "#111", marginBottom: 12,
  },
  otpInput: { textAlign: "center", fontSize: 24, letterSpacing: 12, fontFamily: Platform.OS === "ios" ? "Menlo" : "monospace" },
  hint: { fontSize: 12, color: "#9ca3af", textAlign: "center", marginBottom: 12 },
  btn: { backgroundColor: "#16a34a", borderRadius: 12, paddingVertical: 15, alignItems: "center", marginTop: 4 },
  btnOff: { opacity: 0.6 },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  linkText: { color: "#16a34a", fontSize: 14, textAlign: "center", marginTop: 16 },
});
