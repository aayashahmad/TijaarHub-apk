import { useState, useEffect, useCallback } from "react";
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, ActivityIndicator, RefreshControl,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Search, MapPin, Star, SlidersHorizontal, X } from "lucide-react-native";
import { api } from "@/services/api";

export default function SearchScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ q?: string; category?: string }>();
  const [query, setQuery] = useState(params.q || "");
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const fetchBusinesses = useCallback(async (q: string, pg: number, verified: boolean) => {
    setLoading(true);
    try {
      const params: Record<string, string | number | boolean> = { page: pg, per_page: 20 };
      if (q) params.q = q;
      if (verified) params.is_verified = true;
      const r = await api.get("/businesses", { params });
      const data = r.data;
      if (pg === 1) setBusinesses(data.items || []);
      else setBusinesses((prev) => [...prev, ...(data.items || [])]);
      setTotal(data.total || 0);
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    setPage(1);
    fetchBusinesses(query, 1, verifiedOnly);
  }, [query, verifiedOnly]);

  useEffect(() => {
    if (params.q) setQuery(params.q);
  }, [params.q]);

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <View style={styles.header}>
        <View style={styles.searchRow}>
          <Search size={16} color="#9ca3af" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search businesses..."
            placeholderTextColor="#9ca3af"
            value={query}
            onChangeText={setQuery}
            returnKeyType="search"
            autoCapitalize="none"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery("")}>
              <X size={16} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, verifiedOnly && styles.filterBtnActive]}
          onPress={() => setVerifiedOnly((v) => !v)}
        >
          <SlidersHorizontal size={16} color={verifiedOnly ? "#16a34a" : "#6b7280"} />
        </TouchableOpacity>
      </View>

      {verifiedOnly && (
        <View style={styles.filterChip}>
          <Text style={styles.filterChipText}>✓ Verified only</Text>
          <TouchableOpacity onPress={() => setVerifiedOnly(false)}>
            <X size={12} color="#16a34a" />
          </TouchableOpacity>
        </View>
      )}

      {/* Results */}
      <FlatList
        data={businesses}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16, paddingTop: 8 }}
        ListHeaderComponent={
          <Text style={styles.resultCount}>
            {loading ? "Searching..." : `${total} businesses found`}
          </Text>
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyTitle}>No businesses found</Text>
              <Text style={styles.emptySub}>Try a different search term</Text>
            </View>
          ) : null
        }
        ListFooterComponent={loading ? <ActivityIndicator color="#16a34a" style={{ marginVertical: 16 }} /> : null}
        onEndReached={() => {
          if (!loading && businesses.length < total) {
            const nextPage = page + 1;
            setPage(nextPage);
            fetchBusinesses(query, nextPage, verifiedOnly);
          }
        }}
        onEndReachedThreshold={0.3}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/business/${item.slug}`)}
          >
            <View style={styles.cardAvatar}>
              <Text style={styles.cardAvatarText}>{(item.name || "B")[0].toUpperCase()}</Text>
            </View>
            <View style={styles.cardBody}>
              <View style={styles.cardNameRow}>
                <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
                {item.is_verified && <Text style={styles.verifiedDot}>●</Text>}
              </View>
              {item.category_name && (
                <View style={styles.catBadge}>
                  <Text style={styles.catBadgeText}>{item.category_name}</Text>
                </View>
              )}
              <View style={styles.cardMeta}>
                {item.city && (
                  <View style={styles.metaItem}>
                    <MapPin size={11} color="#6b7280" />
                    <Text style={styles.metaText}>{item.city}</Text>
                  </View>
                )}
                {item.rating > 0 && (
                  <View style={styles.metaItem}>
                    <Star size={11} color="#f59e0b" fill="#f59e0b" />
                    <Text style={styles.metaText}>{Number(item.rating).toFixed(1)} ({item.review_count || 0})</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  header: { flexDirection: "row", alignItems: "center", gap: 10, padding: 16, paddingTop: 56, backgroundColor: "#fff", borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  searchRow: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#f3f4f6", borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  searchInput: { flex: 1, fontSize: 14, color: "#111827" },
  filterBtn: { padding: 10, borderRadius: 10, backgroundColor: "#f3f4f6" },
  filterBtnActive: { backgroundColor: "#dcfce7" },
  filterChip: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#dcfce7", marginHorizontal: 16, marginTop: 8, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20, alignSelf: "flex-start" },
  filterChipText: { color: "#16a34a", fontSize: 12, fontWeight: "600" },
  resultCount: { fontSize: 12, color: "#6b7280", marginBottom: 10 },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#f3f4f6" },
  cardAvatar: { width: 44, height: 44, borderRadius: 10, backgroundColor: "#dcfce7", alignItems: "center", justifyContent: "center", marginRight: 12 },
  cardAvatarText: { fontSize: 18, fontWeight: "700", color: "#16a34a" },
  cardBody: { flex: 1 },
  cardNameRow: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 4 },
  cardName: { fontSize: 14, fontWeight: "700", color: "#111827", flex: 1 },
  verifiedDot: { color: "#16a34a", fontSize: 10 },
  catBadge: { backgroundColor: "#f0fdf4", borderRadius: 4, paddingHorizontal: 6, paddingVertical: 2, marginBottom: 4, alignSelf: "flex-start" },
  catBadgeText: { fontSize: 10, color: "#16a34a", fontWeight: "500" },
  cardMeta: { flexDirection: "row", gap: 12 },
  metaItem: { flexDirection: "row", alignItems: "center", gap: 3 },
  metaText: { fontSize: 11, color: "#6b7280" },
  emptyState: { alignItems: "center", paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#374151", marginBottom: 6 },
  emptySub: { fontSize: 13, color: "#9ca3af" },
});
