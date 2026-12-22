import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import type { BusinessListItem } from "@/types";

interface Props {
  business: BusinessListItem;
}

export default function BusinessCard({ business }: Props) {
  const router = useRouter();

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/business/${business.slug}`)}
      activeOpacity={0.85}
    >
      <View style={styles.logoPlaceholder}>
        <Text style={styles.logoText}>{business.name[0]}</Text>
      </View>
      <View style={styles.info}>
        <View style={styles.nameRow}>
          <Text style={styles.name} numberOfLines={1}>{business.name}</Text>
          {business.is_verified && <Text style={styles.verified}>✓</Text>}
        </View>
        {business.category && (
          <Text style={styles.category}>{business.category.name}</Text>
        )}
        {business.tagline && (
          <Text style={styles.tagline} numberOfLines={1}>{business.tagline}</Text>
        )}
        {business.avg_rating ? (
          <Text style={styles.rating}>⭐ {Number(business.avg_rating).toFixed(1)} ({business.review_count})</Text>
        ) : (
          <Text style={styles.noReview}>No reviews yet</Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: "#fff", borderRadius: 12, flexDirection: "row", padding: 12, gap: 12, borderWidth: 1, borderColor: "#e5e7eb" },
  logoPlaceholder: { width: 52, height: 52, borderRadius: 10, backgroundColor: "#dcfce7", alignItems: "center", justifyContent: "center" },
  logoText: { fontSize: 22, fontWeight: "700", color: "#16a34a" },
  info: { flex: 1 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  name: { fontSize: 15, fontWeight: "600", color: "#111827", flex: 1 },
  verified: { color: "#16a34a", fontSize: 14, fontWeight: "700" },
  category: { fontSize: 11, color: "#16a34a", backgroundColor: "#f0fdf4", alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginTop: 3 },
  tagline: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  rating: { fontSize: 12, color: "#6b7280", marginTop: 4 },
  noReview: { fontSize: 11, color: "#d1d5db", marginTop: 4 },
});
