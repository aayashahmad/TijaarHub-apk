import { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { ShoppingBag, ArrowDownLeft, ArrowUpRight } from "lucide-react-native";
import { api } from "@/services/api";

const STATUS_COLOR: Record<string, { bg: string; text: string }> = {
  draft: { bg: "#f3f4f6", text: "#6b7280" },
  awaiting_acceptance: { bg: "#fef3c7", text: "#d97706" },
  confirmed: { bg: "#dbeafe", text: "#2563eb" },
  processing: { bg: "#ede9fe", text: "#7c3aed" },
  dispatched: { bg: "#cffafe", text: "#0891b2" },
  delivered: { bg: "#dcfce7", text: "#16a34a" },
  completed: { bg: "#dcfce7", text: "#15803d" },
  cancelled: { bg: "#fef2f2", text: "#ef4444" },
};

export default function DashboardOrdersScreen() {
  const [tab, setTab] = useState<"sales" | "purchases">("sales");
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async (t: string) => {
    setLoading(true);
    try {
      const r = await api.get(`/orders/${t === "sales" ? "sales" : "purchases"}`);
      setOrders(r.data?.items || r.data || []);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(tab); }, [tab]);

  const acceptOrder = async (id: number) => {
    try {
      await api.patch(`/orders/${id}/accept`);
      fetchOrders(tab);
      Alert.alert("Order Accepted", "The seller has been notified.");
    } catch { Alert.alert("Error", "Failed to accept order"); }
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, tab === "sales" && styles.tabActive]} onPress={() => setTab("sales")}>
          <ArrowDownLeft size={15} color={tab === "sales" ? "#16a34a" : "#6b7280"} />
          <Text style={[styles.tabText, tab === "sales" && styles.tabTextActive]}>Sales</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, tab === "purchases" && styles.tabActive]} onPress={() => setTab("purchases")}>
          <ArrowUpRight size={15} color={tab === "purchases" ? "#16a34a" : "#6b7280"} />
          <Text style={[styles.tabText, tab === "purchases" && styles.tabTextActive]}>Purchases</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color="#16a34a" style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <ShoppingBag size={48} color="#d1d5db" />
              <Text style={styles.emptyTitle}>No {tab} yet</Text>
            </View>
          }
          renderItem={({ item }) => {
            const sc = STATUS_COLOR[item.status] || { bg: "#f3f4f6", text: "#6b7280" };
            return (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <Text style={styles.orderId}>#{item.id}</Text>
                  <View style={[styles.badge, { backgroundColor: sc.bg }]}>
                    <Text style={[styles.badgeText, { color: sc.text }]}>{item.status?.replace(/_/g, " ")}</Text>
                  </View>
                </View>
                <Text style={styles.bizName}>
                  {tab === "sales" ? `Buyer: ${item.buyer_name || "Customer"}` : `From: ${item.seller_name || "Supplier"}`}
                </Text>
                {item.total_amount && (
                  <Text style={styles.amount}>Total: ₹{Number(item.total_amount).toLocaleString()}</Text>
                )}
                {item.status === "awaiting_acceptance" && tab === "purchases" && (
                  <TouchableOpacity style={styles.acceptBtn} onPress={() => acceptOrder(item.id)}>
                    <Text style={styles.acceptBtnText}>Accept Order</Text>
                  </TouchableOpacity>
                )}
              </View>
            );
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  tabs: { flexDirection: "row", backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#f3f4f6", padding: 4 },
  tab: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, paddingVertical: 12, borderRadius: 8 },
  tabActive: { backgroundColor: "#f0fdf4" },
  tabText: { fontSize: 14, fontWeight: "600", color: "#6b7280" },
  tabTextActive: { color: "#16a34a" },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#f3f4f6" },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  orderId: { fontSize: 13, fontWeight: "700", color: "#6b7280" },
  badge: { borderRadius: 6, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: "700", textTransform: "capitalize" },
  bizName: { fontSize: 14, fontWeight: "700", color: "#111827", marginBottom: 4 },
  amount: { fontSize: 15, fontWeight: "800", color: "#16a34a", marginBottom: 8 },
  acceptBtn: { backgroundColor: "#16a34a", borderRadius: 8, padding: 10, alignItems: "center" },
  acceptBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  empty: { alignItems: "center", paddingTop: 80 },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#374151", marginTop: 12 },
});
