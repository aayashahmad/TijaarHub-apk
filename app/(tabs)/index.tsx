import { useEffect, useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, TextInput, FlatList, ActivityIndicator, RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Search, MapPin, Star, ArrowRight } from "lucide-react-native";
import { api } from "@/services/api";

const CATEGORIES = [
  { icon: "🏏", label: "Cricket Bats", slug: "cricket-bat-manufacturing" },
  { icon: "🍎", label: "Fruit Processing", slug: "fruit-processing-packaging" },
  { icon: "🪵", label: "Wood & Timber", slug: "wood-timber-industry" },
  { icon: "🧣", label: "Pashmina", slug: "pashmina-woollen-textiles" },
  { icon: "⚙️", label: "Engineering", slug: "engineering-fabrication" },
  { icon: "📦", label: "Packaging", slug: "packaging-materials" },
  { icon: "❄️", label: "Cold Storage", slug: "cold-storage-logistics" },
  { icon: "🏭", label: "Food Processing", slug: "food-processing" },
];

export default function HomeScreen() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchFeatured = async () => {
    try {
      const r = await api.get("/businesses?page=1&per_page=6&is_verified=true");
      setBusinesses(r.data.items || []);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchFeatured(); }, []);

  const handleSearch = () => {
    if (search.trim()) router.push(`/(tabs)/search?q=${encodeURIComponent(search.trim())}`);
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchFeatured(); }} tintColor="#16a34a" />}
    >
      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroTag}>Lassipora Industrial Estate</Text>
        <Text style={styles.heroTitle}>Find Verified{"\n"}Industrial Suppliers</Text>
        <Text style={styles.heroSub}>Kashmir's B2B industrial marketplace</Text>
        <View style={styles.searchRow}>
          <Search size={18} color="#9ca3af" style={{ marginLeft: 12 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search businesses, products..."
            placeholderTextColor="#9ca3af"
            value={search}
            onChangeText={setSearch}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
            <Text style={styles.searchBtnText}>Search</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Categories */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Browse Industries</Text>
        <View style={styles.catGrid}>
          {CATEGORIES.map((c) => (
            <TouchableOpacity
              key={c.slug}
              style={styles.catCard}
              onPress={() => router.push(`/(tabs)/search?category=${c.slug}`)}
            >
              <Text style={styles.catIcon}>{c.icon}</Text>
              <Text style={styles.catLabel}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Featured Businesses */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Verified Businesses</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)/search")}>
            <Text style={styles.seeAll}>See all</Text>
          </TouchableOpacity>
        </View>
        {loading ? (
          <ActivityIndicator color="#16a34a" style={{ marginTop: 20 }} />
        ) : (
          businesses.map((biz) => (
            <TouchableOpacity
              key={biz.id}
              style={styles.bizCard}
              onPress={() => router.push(`/business/${biz.slug}`)}
            >
              <View style={styles.bizAvatar}>
                <Text style={styles.bizAvatarText}>{(biz.name || "B")[0].toUpperCase()}</Text>
              </View>
              <View style={styles.bizInfo}>
                <View style={styles.bizNameRow}>
                  <Text style={styles.bizName} numberOfLines={1}>{biz.name}</Text>
                  {biz.is_verified && (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedText}>✓ Verified</Text>
                    </View>
                  )}
                </View>
                {biz.tagline && <Text style={styles.bizTagline} numberOfLines={1}>{biz.tagline}</Text>}
                <View style={styles.bizMeta}>
                  {biz.city && (
                    <View style={styles.metaChip}>
                      <MapPin size={11} color="#6b7280" />
                      <Text style={styles.metaText}>{biz.city}</Text>
                    </View>
                  )}
                  {biz.rating > 0 && (
                    <View style={styles.metaChip}>
                      <Star size={11} color="#f59e0b" fill="#f59e0b" />
                      <Text style={styles.metaText}>{Number(biz.rating).toFixed(1)}</Text>
                    </View>
                  )}
                </View>
              </View>
              <ArrowRight size={16} color="#9ca3af" />
            </TouchableOpacity>
          ))
        )}
        {!loading && businesses.length === 0 && (
          <Text style={styles.emptyText}>No businesses yet. Check back soon!</Text>
        )}
      </View>

      {/* CTA */}
      <TouchableOpacity style={styles.ctaCard} onPress={() => router.push("/(auth)/register")}>
        <Text style={styles.ctaTitle}>Own a factory in Lassipora?</Text>
        <Text style={styles.ctaSub}>Register your business free and reach thousands of buyers</Text>
        <View style={styles.ctaBtn}>
          <Text style={styles.ctaBtnText}>List Your Business →</Text>
        </View>
      </TouchableOpacity>

      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  hero: { backgroundColor: "#14532d", padding: 24, paddingTop: 60 },
  heroTag: { color: "#86efac", fontSize: 12, fontWeight: "600", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 },
  heroTitle: { color: "#fff", fontSize: 28, fontWeight: "800", lineHeight: 34, marginBottom: 6 },
  heroSub: { color: "#bbf7d0", fontSize: 14, marginBottom: 20 },
  searchRow: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, overflow: "hidden" },
  searchInput: { flex: 1, paddingHorizontal: 10, paddingVertical: 12, fontSize: 14, color: "#111" },
  searchBtn: { backgroundColor: "#16a34a", paddingHorizontal: 16, paddingVertical: 12 },
  searchBtnText: { color: "#fff", fontWeight: "700", fontSize: 13 },
  section: { paddingHorizontal: 16, paddingTop: 24 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  sectionTitle: { fontSize: 17, fontWeight: "700", color: "#111827", marginBottom: 12 },
  seeAll: { color: "#16a34a", fontSize: 13, fontWeight: "600" },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  catCard: { width: "22%", backgroundColor: "#fff", borderRadius: 12, padding: 10, alignItems: "center", borderWidth: 1, borderColor: "#f3f4f6" },
  catIcon: { fontSize: 24, marginBottom: 4 },
  catLabel: { fontSize: 10, color: "#374151", textAlign: "center", fontWeight: "500" },
  bizCard: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#f3f4f6" },
  bizAvatar: { width: 46, height: 46, borderRadius: 10, backgroundColor: "#dcfce7", alignItems: "center", justifyContent: "center", marginRight: 12 },
  bizAvatarText: { fontSize: 20, fontWeight: "700", color: "#16a34a" },
  bizInfo: { flex: 1 },
  bizNameRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 2 },
  bizName: { fontSize: 14, fontWeight: "700", color: "#111827", flex: 1 },
  verifiedBadge: { backgroundColor: "#dcfce7", borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1 },
  verifiedText: { fontSize: 10, color: "#16a34a", fontWeight: "600" },
  bizTagline: { fontSize: 12, color: "#6b7280", marginBottom: 4 },
  bizMeta: { flexDirection: "row", gap: 8 },
  metaChip: { flexDirection: "row", alignItems: "center", gap: 3 },
  metaText: { fontSize: 11, color: "#6b7280" },
  emptyText: { textAlign: "center", color: "#9ca3af", marginTop: 20, fontSize: 14 },
  ctaCard: { margin: 16, backgroundColor: "#16a34a", borderRadius: 16, padding: 20, marginTop: 8 },
  ctaTitle: { color: "#fff", fontSize: 17, fontWeight: "700", marginBottom: 6 },
  ctaSub: { color: "#bbf7d0", fontSize: 13, lineHeight: 18, marginBottom: 16 },
  ctaBtn: { backgroundColor: "#fff", borderRadius: 8, paddingVertical: 10, alignItems: "center" },
  ctaBtnText: { color: "#16a34a", fontWeight: "700", fontSize: 14 },
});
