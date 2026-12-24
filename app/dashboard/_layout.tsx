import { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Stack, useRouter, usePathname } from "expo-router";
import { subscriptionApi } from "../../src/services/api";

export default function DashboardLayout() {
  const router = useRouter();
  const pathname = usePathname();
  const [gate, setGate] = useState<{ blocked: boolean; status: string | null; loading: boolean }>({
    blocked: false, status: null, loading: true,
  });

  useEffect(() => {
    subscriptionApi.myStatus().then(({ data }) => {
      if (data.subscription_required && !data.has_subscription) {
        setGate({ blocked: true, status: "none", loading: false });
      } else if (data.has_subscription && data.status === "expired") {
        setGate({ blocked: true, status: "expired", loading: false });
      } else {
        setGate({ blocked: false, status: data.status, loading: false });
      }
    }).catch(() => setGate({ blocked: false, status: null, loading: false }));
  }, [pathname]);

  const isSubPage = pathname.includes("/subscription");

  if (gate.loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f9fafb" }}>
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  if (gate.blocked && !isSubPage) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#f9fafb", padding: 24 }}>
        <View style={{
          backgroundColor: "#fef2f2", width: 72, height: 72, borderRadius: 20,
          justifyContent: "center", alignItems: "center", marginBottom: 20,
        }}>
          <Text style={{ fontSize: 32 }}>🔒</Text>
        </View>

        <Text style={{ fontSize: 20, fontWeight: "700", color: "#111827", marginBottom: 8, textAlign: "center" }}>
          {gate.status === "expired" ? "Subscription Expired" : "Subscription Required"}
        </Text>

        <Text style={{ fontSize: 14, color: "#6b7280", textAlign: "center", marginBottom: 24, lineHeight: 20 }}>
          {gate.status === "expired"
            ? "Your subscription has expired. Renew to continue managing your business."
            : "To access your dashboard, you need an active subscription. Start with a 30-day free trial."}
        </Text>

        <TouchableOpacity
          onPress={() => router.push("/dashboard/subscription")}
          style={{
            backgroundColor: "#16a34a", paddingVertical: 14, paddingHorizontal: 32,
            borderRadius: 12, width: "100%", alignItems: "center", marginBottom: 12,
          }}
        >
          <Text style={{ color: "#fff", fontWeight: "700", fontSize: 15 }}>
            {gate.status === "expired" ? "Renew Subscription" : "View Plans & Start Free Trial"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => router.push("/")}
          style={{
            borderWidth: 1, borderColor: "#e5e7eb", paddingVertical: 12,
            paddingHorizontal: 24, borderRadius: 12, width: "100%", alignItems: "center",
          }}
        >
          <Text style={{ color: "#6b7280", fontWeight: "600", fontSize: 14 }}>Go to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
