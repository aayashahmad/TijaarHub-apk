import { View, Text, ScrollView, TouchableOpacity, Linking, StyleSheet, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { businessApi } from "@/services/api";
import type { Business } from "@/types";

export default function BusinessDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();

  const { data: biz, isLoading } = useQuery({
    queryKey: ["business", slug],
    queryFn: () => businessApi.get(slug).then((r) => r.data as Business),
  });

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <ActivityIndicator size="large" color="#16a34a" style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  if (!biz) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.notFound}>Business not found</Text>
      </SafeAreaView>
    );
  }

  const primaryPhone = biz.contacts.find((c) => c.type === "phone" && c.is_primary) || biz.contacts.find((c) => c.type === "phone");
  const whatsapp = biz.contacts.find((c) => c.type === "whatsapp");

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        {/* Cover / Logo */}
        <View style={styles.coverPlaceholder}>
          <Text style={styles.coverInitial}>{biz.name[0]}</Text>
        </View>

        <View style={styles.content}>
          {/* Name + verified */}
          <View style={styles.nameRow}>
            <Text style={styles.name}>{biz.name}</Text>
            {biz.is_verified && (
              <View style={styles.verifiedBadge}>
                <Text style={styles.verifiedText}>✓ Verified</Text>
              </View>
            )}
          </View>

          {biz.category && (
            <View style={styles.categoryChip}>
              <Text style={styles.categoryText}>{biz.category.name}</Text>
            </View>
          )}

          {biz.tagline && <Text style={styles.tagline}>{biz.tagline}</Text>}

          {/* Contact buttons */}
          <View style={styles.contactButtons}>
            {primaryPhone && (
              <TouchableOpacity
                style={[styles.contactBtn, styles.phoneBtn]}
                onPress={() => Linking.openURL(`tel:${primaryPhone.value}`)}
              >
                <Text style={styles.contactBtnText}>📞 Call</Text>
              </TouchableOpacity>
            )}
            {whatsapp && (
              <TouchableOpacity
                style={[styles.contactBtn, styles.waBtn]}
                onPress={() => Linking.openURL(`https://wa.me/${whatsapp.value.replace(/\D/g, "")}`)}
              >
                <Text style={styles.contactBtnText}>💬 WhatsApp</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.contactBtn, styles.enquiryBtn]}
              onPress={() => router.push(`/enquiry/${biz.id}`)}
            >
              <Text style={styles.contactBtnText}>✉️ Enquiry</Text>
            </TouchableOpacity>
          </View>

          {/* Description */}
          {biz.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About</Text>
              <Text style={styles.description}>{biz.description}</Text>
            </View>
          )}

          {/* Products */}
          {biz.products.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Products & Services</Text>
              {biz.products.map((p) => (
                <View key={p.id} style={styles.productCard}>
                  <Text style={styles.productName}>{p.name}</Text>
                  {p.description && <Text style={styles.productDesc}>{p.description}</Text>}
                  {p.min_order && <Text style={styles.productMeta}>Min order: {p.min_order}</Text>}
                </View>
              ))}
            </View>
          )}

          {/* Location */}
          {biz.location && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Location</Text>
              <Text style={styles.locationText}>
                {[biz.location.area, biz.location.address, biz.location.city, biz.location.district]
                  .filter(Boolean).join(", ")}
              </Text>
            </View>
          )}

          {/* Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Details</Text>
            {biz.year_established && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Established</Text>
                <Text style={styles.detailValue}>{biz.year_established}</Text>
              </View>
            )}
            {biz.employee_count && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Employees</Text>
                <Text style={styles.detailValue}>{biz.employee_count}</Text>
              </View>
            )}
            {biz.avg_rating !== undefined && biz.review_count > 0 && (
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Rating</Text>
                <Text style={styles.detailValue}>⭐ {Number(biz.avg_rating).toFixed(1)} ({biz.review_count} reviews)</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  coverPlaceholder: { height: 180, backgroundColor: "#dcfce7", alignItems: "center", justifyContent: "center" },
  coverInitial: { fontSize: 60, fontWeight: "700", color: "#16a34a" },
  content: { padding: 16 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" },
  name: { fontSize: 22, fontWeight: "700", color: "#111827", flex: 1 },
  verifiedBadge: { backgroundColor: "#dcfce7", borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
  verifiedText: { color: "#15803d", fontSize: 11, fontWeight: "700" },
  categoryChip: { backgroundColor: "#f3f4f6", borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4, alignSelf: "flex-start", marginTop: 6 },
  categoryText: { fontSize: 12, color: "#374151" },
  tagline: { fontSize: 14, color: "#6b7280", marginTop: 6 },
  contactButtons: { flexDirection: "row", gap: 8, marginTop: 16, marginBottom: 8 },
  contactBtn: { flex: 1, borderRadius: 10, paddingVertical: 12, alignItems: "center" },
  phoneBtn: { backgroundColor: "#16a34a" },
  waBtn: { backgroundColor: "#25d366" },
  enquiryBtn: { backgroundColor: "#3b82f6" },
  contactBtnText: { color: "#fff", fontWeight: "600", fontSize: 13 },
  section: { marginTop: 20, paddingTop: 16, borderTopWidth: 1, borderTopColor: "#f3f4f6" },
  sectionTitle: { fontSize: 15, fontWeight: "700", color: "#111827", marginBottom: 10 },
  description: { fontSize: 14, color: "#4b5563", lineHeight: 22 },
  productCard: { backgroundColor: "#f9fafb", borderRadius: 10, padding: 12, marginBottom: 8 },
  productName: { fontSize: 14, fontWeight: "600", color: "#111827" },
  productDesc: { fontSize: 13, color: "#6b7280", marginTop: 3 },
  productMeta: { fontSize: 12, color: "#9ca3af", marginTop: 3 },
  locationText: { fontSize: 14, color: "#4b5563" },
  detailRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 },
  detailLabel: { fontSize: 14, color: "#6b7280" },
  detailValue: { fontSize: 14, color: "#111827", fontWeight: "500" },
  notFound: { textAlign: "center", marginTop: 60, color: "#9ca3af", fontSize: 16 },
});
