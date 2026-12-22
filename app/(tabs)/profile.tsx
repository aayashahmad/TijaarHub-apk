import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from "react-native";
import { useRouter } from "expo-router";
import { User, Building2, Package, MessageSquare, ShoppingBag, LogOut, ChevronRight, Settings, Shield } from "lucide-react-native";
import { useAuthStore } from "@/store/auth";

const OWNER_MENU = [
  { icon: Building2, label: "My Business", route: "/dashboard/business", color: "#16a34a" },
  { icon: Package, label: "My Products", route: "/dashboard/products", color: "#2563eb" },
  { icon: MessageSquare, label: "Enquiries", route: "/dashboard/enquiries", color: "#7c3aed" },
  { icon: ShoppingBag, label: "Orders", route: "/dashboard/orders", color: "#d97706" },
];

const GUEST_ACTIONS = [
  { icon: User, label: "Login to your account", route: "/(auth)/login", color: "#16a34a" },
  { icon: Building2, label: "Register as Business Owner", route: "/(auth)/register", color: "#2563eb" },
];

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: () => { logout(); router.replace("/(tabs)"); } },
    ]);
  };

  if (!user) {
    return (
      <ScrollView style={styles.container}>
        <View style={styles.header}>
          <View style={styles.guestAvatar}>
            <User size={40} color="#9ca3af" />
          </View>
          <Text style={styles.guestTitle}>Join TijaarHub</Text>
          <Text style={styles.guestSub}>Sign in to manage your business or place orders</Text>
        </View>
        <View style={styles.section}>
          {GUEST_ACTIONS.map((item) => (
            <TouchableOpacity key={item.label} style={styles.menuItem} onPress={() => router.push(item.route as any)}>
              <View style={[styles.menuIcon, { backgroundColor: item.color + "15" }]}>
                <item.icon size={20} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <ChevronRight size={16} color="#9ca3af" />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  }

  const isOwner = user.role === "owner" || user.role === "admin";
  const initials = (user.full_name || user.email || "U").split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <ScrollView style={styles.container}>
      {/* Profile header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <Text style={styles.name}>{user.full_name || "User"}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user.role?.toUpperCase() || "VISITOR"}</Text>
        </View>
      </View>

      {/* Owner menu */}
      {isOwner && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Business Management</Text>
          {OWNER_MENU.map((item) => (
            <TouchableOpacity key={item.label} style={styles.menuItem} onPress={() => router.push(item.route as any)}>
              <View style={[styles.menuIcon, { backgroundColor: item.color + "15" }]}>
                <item.icon size={20} color={item.color} />
              </View>
              <Text style={styles.menuLabel}>{item.label}</Text>
              <ChevronRight size={16} color="#9ca3af" />
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Admin */}
      {user.role === "admin" && (
        <View style={styles.section}>
          <TouchableOpacity style={[styles.menuItem, styles.adminItem]} onPress={() => Alert.alert("Admin Panel", "Open the web browser to access the Admin Panel at http://localhost:3000/admin")}>
            <View style={[styles.menuIcon, { backgroundColor: "#fef3c7" }]}>
              <Shield size={20} color="#d97706" />
            </View>
            <Text style={styles.menuLabel}>Admin Panel (Web)</Text>
            <ChevronRight size={16} color="#9ca3af" />
          </TouchableOpacity>
        </View>
      )}

      {/* Account */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Account</Text>
        <TouchableOpacity style={styles.menuItem} onPress={() => Alert.alert("Settings", "Settings coming soon")}>
          <View style={[styles.menuIcon, { backgroundColor: "#f3f4f6" }]}>
            <Settings size={20} color="#6b7280" />
          </View>
          <Text style={styles.menuLabel}>Settings</Text>
          <ChevronRight size={16} color="#9ca3af" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuItem} onPress={handleLogout}>
          <View style={[styles.menuIcon, { backgroundColor: "#fef2f2" }]}>
            <LogOut size={20} color="#ef4444" />
          </View>
          <Text style={[styles.menuLabel, { color: "#ef4444" }]}>Sign Out</Text>
          <ChevronRight size={16} color="#9ca3af" />
        </TouchableOpacity>
      </View>

      <Text style={styles.version}>TijaarHub v1.0.0 · Lassipora Industrial Estate</Text>
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  header: { backgroundColor: "#fff", padding: 24, paddingTop: 60, alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#16a34a", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  avatarText: { color: "#fff", fontSize: 28, fontWeight: "800" },
  guestAvatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: "#f3f4f6", alignItems: "center", justifyContent: "center", marginBottom: 12 },
  name: { fontSize: 20, fontWeight: "800", color: "#111827", marginBottom: 4 },
  email: { fontSize: 13, color: "#6b7280", marginBottom: 10 },
  roleBadge: { backgroundColor: "#dcfce7", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  roleText: { fontSize: 11, fontWeight: "700", color: "#16a34a", letterSpacing: 0.5 },
  guestTitle: { fontSize: 20, fontWeight: "800", color: "#111827", marginBottom: 6 },
  guestSub: { fontSize: 13, color: "#6b7280", textAlign: "center" },
  section: { margin: 16, marginBottom: 0, backgroundColor: "#fff", borderRadius: 16, overflow: "hidden", borderWidth: 1, borderColor: "#f3f4f6" },
  sectionTitle: { fontSize: 12, fontWeight: "700", color: "#6b7280", letterSpacing: 0.5, textTransform: "uppercase", padding: 14, paddingBottom: 6 },
  menuItem: { flexDirection: "row", alignItems: "center", padding: 14, borderTopWidth: 1, borderTopColor: "#f9fafb" },
  adminItem: { borderTopWidth: 0 },
  menuIcon: { width: 36, height: 36, borderRadius: 10, alignItems: "center", justifyContent: "center", marginRight: 12 },
  menuLabel: { flex: 1, fontSize: 14, fontWeight: "600", color: "#111827" },
  version: { textAlign: "center", color: "#9ca3af", fontSize: 11, marginTop: 24, marginBottom: 8 },
});
