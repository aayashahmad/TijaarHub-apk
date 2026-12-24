import React, { useEffect, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  TextInput, Alert, ActivityIndicator, StyleSheet, Linking,
} from "react-native";
import { Stack } from "expo-router";
import { subscriptionApi } from "../../src/services/api";

interface Plan {
  id: number;
  name: string;
  price: number;
  duration_days: number;
  features: string[];
}

interface SubStatus {
  has_subscription: boolean;
  status: string | null;
  plan_name: string | null;
  days_remaining: number | null;
  end_date: string | null;
  is_trial: boolean;
  can_add_products: boolean;
  max_products: number | null;
  current_products: number;
  subscription_required: boolean;
}

export default function SubscriptionScreen() {
  const [status, setStatus] = useState<SubStatus | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [showManual, setShowManual] = useState(false);
  const [manualRef, setManualRef] = useState("");
  const [manualMethod, setManualMethod] = useState("manual_upi");

  useEffect(() => { loadAll(); }, []);

  async function loadAll() {
    try {
      const [s, p] = await Promise.all([
        subscriptionApi.myStatus(),
        subscriptionApi.plans(),
      ]);
      setStatus(s.data);
      setPlans(p.data);
    } catch {
      Alert.alert("Error", "Could not load subscription info");
    } finally {
      setLoading(false);
    }
  }

  async function startTrial() {
    setActionLoading("trial");
    try {
      await subscriptionApi.startTrial();
      Alert.alert("Done", "30-day free trial started!");
      loadAll();
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.detail || "Could not start trial");
    } finally {
      setActionLoading("");
    }
  }

  async function submitManual() {
    if (!manualRef.trim()) {
      Alert.alert("Error", "Enter your transaction/reference number");
      return;
    }
    setActionLoading("manual");
    try {
      await subscriptionApi.submitManualPayment({
        plan_id: plans[0]?.id,
        method: manualMethod,
        reference: manualRef,
      });
      Alert.alert("Done", "Payment submitted! Admin will verify and activate your subscription.");
      setShowManual(false);
      setManualRef("");
      loadAll();
    } catch (err: any) {
      Alert.alert("Error", err.response?.data?.detail || "Could not submit");
    } finally {
      setActionLoading("");
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: "Subscription" }} />
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  const plan = plans[0];
  const hasActive = status?.has_subscription && (status.status === "active" || status.status === "trial");
  const isTrial = status?.is_trial;
  const daysLeft = status?.days_remaining || 0;

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen options={{ title: "Subscription" }} />

      {/* Status Banner */}
      <View style={[styles.banner, hasActive ? (isTrial ? styles.trialBanner : styles.activeBanner) : styles.noBanner]}>
        <Text style={styles.bannerTitle}>
          {hasActive ? (isTrial ? "Free Trial Active" : `${status?.plan_name} Active`) : "No Active Subscription"}
        </Text>
        <Text style={styles.bannerSub}>
          {hasActive
            ? `${daysLeft} days remaining`
            : status?.subscription_required
              ? `${status?.current_products || 0} / ${status?.max_products || 3} free products used`
              : "Subscription is optional — full access available"}
        </Text>
        {hasActive && (
          <View style={[styles.badge, isTrial ? styles.trialBadge : styles.activeBadge]}>
            <Text style={styles.badgeText}>{isTrial ? "TRIAL" : "ACTIVE"}</Text>
          </View>
        )}
      </View>

      {/* Plan */}
      {plan && (
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <Text style={styles.planName}>{plan.name}</Text>
            <View style={styles.priceRow}>
              <Text style={styles.priceAmount}>₹{plan.price}</Text>
              <Text style={styles.priceUnit}>/year</Text>
            </View>
            <Text style={styles.priceMonthly}>Just ₹{Math.round(plan.price / 12)}/month</Text>
          </View>

          <View style={styles.features}>
            {plan.features.map((f, i) => (
              <View key={i} style={styles.featureRow}>
                <Text style={styles.featureCheck}>✓</Text>
                <Text style={styles.featureText}>{f}</Text>
              </View>
            ))}
          </View>

          {(!hasActive || isTrial) && (
            <View style={styles.actions}>
              {!status?.has_subscription && (
                <TouchableOpacity
                  style={[styles.btn, styles.trialBtn]}
                  onPress={startTrial}
                  disabled={!!actionLoading}
                >
                  {actionLoading === "trial" ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.btnText}>Start 30-Day Free Trial</Text>
                  )}
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.btn, styles.manualBtn]}
                onPress={() => setShowManual(!showManual)}
              >
                <Text style={[styles.btnText, { color: "#374151" }]}>
                  Pay via UPI / Bank Transfer
                </Text>
              </TouchableOpacity>

              {showManual && (
                <View style={styles.manualForm}>
                  <Text style={styles.manualInfo}>
                    Send ₹{plan.price} to:
                  </Text>
                  <Text style={styles.manualDetail}>UPI: tijaarhub@upi</Text>
                  <Text style={styles.manualDetail}>Bank: J&K Bank — A/C: 0123456789</Text>
                  <Text style={styles.manualDetail}>IFSC: JAKA0PULWAM</Text>

                  <Text style={styles.inputLabel}>Transaction / Reference Number</Text>
                  <TextInput
                    style={styles.input}
                    value={manualRef}
                    onChangeText={setManualRef}
                    placeholder="e.g. UPI Ref: 435267891234"
                  />

                  <TouchableOpacity
                    style={[styles.btn, styles.submitBtn]}
                    onPress={submitManual}
                    disabled={!!actionLoading}
                  >
                    {actionLoading === "manual" ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={styles.btnText}>Submit for Approval</Text>
                    )}
                  </TouchableOpacity>
                </View>
              )}
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  banner: { margin: 16, padding: 16, borderRadius: 16, position: "relative" },
  activeBanner: { backgroundColor: "#dcfce7", borderWidth: 1, borderColor: "#86efac" },
  trialBanner: { backgroundColor: "#fef3c7", borderWidth: 1, borderColor: "#fcd34d" },
  noBanner: { backgroundColor: "#fef2f2", borderWidth: 1, borderColor: "#fca5a5" },
  bannerTitle: { fontSize: 16, fontWeight: "700", color: "#111827" },
  bannerSub: { fontSize: 13, color: "#4b5563", marginTop: 4 },
  badge: { position: "absolute", top: 12, right: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  activeBadge: { backgroundColor: "#16a34a" },
  trialBadge: { backgroundColor: "#d97706" },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "800" },
  planCard: { marginHorizontal: 16, backgroundColor: "#fff", borderRadius: 16, borderWidth: 1, borderColor: "#e5e7eb", overflow: "hidden" },
  planHeader: { backgroundColor: "#16a34a", padding: 20 },
  planName: { color: "#fff", fontSize: 20, fontWeight: "700" },
  priceRow: { flexDirection: "row", alignItems: "baseline", marginTop: 8 },
  priceAmount: { color: "#fff", fontSize: 32, fontWeight: "800" },
  priceUnit: { color: "#bbf7d0", fontSize: 14, marginLeft: 4 },
  priceMonthly: { color: "#bbf7d0", fontSize: 12, marginTop: 4 },
  features: { padding: 16 },
  featureRow: { flexDirection: "row", alignItems: "center", paddingVertical: 6 },
  featureCheck: { color: "#16a34a", fontWeight: "700", fontSize: 16, marginRight: 10, width: 20 },
  featureText: { color: "#374151", fontSize: 14 },
  actions: { padding: 16, borderTopWidth: 1, borderTopColor: "#f3f4f6", gap: 10 },
  btn: { paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  trialBtn: { backgroundColor: "#d97706" },
  manualBtn: { backgroundColor: "#f3f4f6", borderWidth: 1, borderColor: "#d1d5db" },
  submitBtn: { backgroundColor: "#2563eb" },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  manualForm: { backgroundColor: "#f9fafb", borderRadius: 12, padding: 14, borderWidth: 1, borderColor: "#e5e7eb" },
  manualInfo: { fontSize: 13, color: "#4b5563", fontWeight: "600", marginBottom: 6 },
  manualDetail: { fontSize: 12, color: "#6b7280", fontFamily: "monospace", marginBottom: 2 },
  inputLabel: { fontSize: 12, fontWeight: "600", color: "#374151", marginTop: 12, marginBottom: 4 },
  input: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#d1d5db", borderRadius: 8, padding: 10, fontSize: 14 },
});
