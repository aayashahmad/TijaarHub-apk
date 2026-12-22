import { View, Text, StyleSheet, FlatList, TouchableOpacity } from "react-native";
import { Bell, MessageSquare, ShoppingBag, CheckCircle } from "lucide-react-native";
import { useAuthStore } from "@/store/auth";
import { useRouter } from "expo-router";

const SAMPLE_NOTIFICATIONS = [
  { id: 1, type: "enquiry", title: "New enquiry received", body: "Rahul Singh asked about your Cricket Bats", time: "2m ago", read: false },
  { id: 2, type: "order", title: "Order #ORD-001 confirmed", body: "Your order has been confirmed by Kashmir Willow Bat Works", time: "1h ago", read: false },
  { id: 3, type: "system", title: "Business verified!", body: "Your business has been approved. You can now receive orders.", time: "2d ago", read: true },
];

const ICON_MAP: Record<string, any> = {
  enquiry: MessageSquare,
  order: ShoppingBag,
  system: CheckCircle,
};

const COLOR_MAP: Record<string, string> = {
  enquiry: "#7c3aed",
  order: "#d97706",
  system: "#16a34a",
};

export default function NotificationsScreen() {
  const { user } = useAuthStore();
  const router = useRouter();

  if (!user) {
    return (
      <View style={styles.center}>
        <Bell size={48} color="#d1d5db" />
        <Text style={styles.emptyTitle}>Sign in for notifications</Text>
        <TouchableOpacity style={styles.signInBtn} onPress={() => router.push("/(auth)/login")}>
          <Text style={styles.signInText}>Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Notifications</Text>
        <TouchableOpacity>
          <Text style={styles.markAll}>Mark all read</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={SAMPLE_NOTIFICATIONS}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16 }}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        ListEmptyComponent={
          <View style={styles.center}>
            <Bell size={48} color="#d1d5db" />
            <Text style={styles.emptyTitle}>No notifications yet</Text>
          </View>
        }
        renderItem={({ item }) => {
          const Icon = ICON_MAP[item.type] || Bell;
          const color = COLOR_MAP[item.type] || "#6b7280";
          return (
            <TouchableOpacity style={[styles.card, !item.read && styles.cardUnread]}>
              <View style={[styles.iconBox, { backgroundColor: color + "15" }]}>
                <Icon size={20} color={color} />
              </View>
              <View style={styles.cardBody}>
                <View style={styles.cardTop}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  {!item.read && <View style={styles.dot} />}
                </View>
                <Text style={styles.cardBody2} numberOfLines={2}>{item.body}</Text>
                <Text style={styles.cardTime}>{item.time}</Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, paddingTop: 56, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  headerTitle: { fontSize: 20, fontWeight: "800", color: "#111827" },
  markAll: { fontSize: 13, color: "#16a34a", fontWeight: "600" },
  card: { flexDirection: "row", backgroundColor: "#fff", borderRadius: 12, padding: 14, borderWidth: 1, borderColor: "#f3f4f6" },
  cardUnread: { borderColor: "#dcfce7", backgroundColor: "#f0fdf4" },
  iconBox: { width: 42, height: 42, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 12 },
  cardBody: { flex: 1 },
  cardTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 3 },
  cardTitle: { fontSize: 13, fontWeight: "700", color: "#111827", flex: 1 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#16a34a", marginLeft: 8 },
  cardBody2: { fontSize: 12, color: "#6b7280", lineHeight: 16, marginBottom: 4 },
  cardTime: { fontSize: 11, color: "#9ca3af" },
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingTop: 80 },
  emptyTitle: { fontSize: 16, color: "#9ca3af", marginTop: 12, fontWeight: "500" },
  signInBtn: { marginTop: 16, backgroundColor: "#16a34a", paddingHorizontal: 24, paddingVertical: 10, borderRadius: 8 },
  signInText: { color: "#fff", fontWeight: "700" },
});
