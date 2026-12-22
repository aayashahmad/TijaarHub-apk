import { useState, useEffect } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, Alert, ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthStore } from "@/store/auth";
import { api } from "@/services/api";
import type { Enquiry } from "@/types";

const STATUS_COLORS: Record<string, string> = {
  open: "#dbeafe",
  read: "#f3f4f6",
  responded: "#dcfce7",
  closed: "#f3f4f6",
};
const STATUS_TEXT: Record<string, string> = {
  open: "#1d4ed8",
  read: "#6b7280",
  responded: "#15803d",
  closed: "#9ca3af",
};

export default function DashboardEnquiriesScreen() {
  const { user } = useAuthStore();
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [reply, setReply] = useState("");
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchEnquiries = async () => {
    setIsLoading(true);
    try {
      const r = await api.get("/enquiries/my-business");
      setEnquiries(r.data || []);
    } catch {}
    finally { setIsLoading(false); }
  };

  useEffect(() => { fetchEnquiries(); }, []);

  const sendReply = async () => {
    if (!selected || !reply.trim()) return;
    setSending(true);
    try {
      await api.patch(`/enquiries/${selected.id}/respond`, { response: reply.trim() });
      Alert.alert("Sent", "Response sent successfully");
      setSelected(null);
      setReply("");
      fetchEnquiries();
    } catch { Alert.alert("Error", "Failed to send response"); }
    finally { setSending(false); }
  };

  if (!user) return null;

  if (selected) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.detailHeader}>
          <TouchableOpacity onPress={() => setSelected(null)} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[selected.status] }]}>
            <Text style={[styles.statusText, { color: STATUS_TEXT[selected.status] }]}>{selected.status}</Text>
          </View>
        </View>

        <View style={styles.detailContent}>
          <Text style={styles.senderName}>{selected.sender_name}</Text>
          {selected.sender_email && <Text style={styles.senderContact}>{selected.sender_email}</Text>}
          {selected.sender_phone && <Text style={styles.senderContact}>{selected.sender_phone}</Text>}
          {selected.subject && <Text style={styles.subject}>{selected.subject}</Text>}
          <View style={styles.messageBox}>
            <Text style={styles.messageText}>{selected.message}</Text>
          </View>

          {selected.response ? (
            <View style={styles.responseBox}>
              <Text style={styles.responseLabel}>Your Response</Text>
              <Text style={styles.responseText}>{selected.response}</Text>
            </View>
          ) : (
            <View style={styles.replySection}>
              <Text style={styles.replyLabel}>Reply</Text>
              <TextInput
                style={styles.replyInput}
                value={reply}
                onChangeText={setReply}
                placeholder="Type your response..."
                placeholderTextColor="#9ca3af"
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              <TouchableOpacity
                style={[styles.sendBtn, (!reply.trim() || sending) && styles.sendBtnDisabled]}
                onPress={sendReply}
                disabled={!reply.trim() || sending}
              >
                {sending
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Text style={styles.sendBtnText}>Send Response</Text>}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Enquiries</Text>
        <Text style={styles.count}>{enquiries.length} total</Text>
      </View>

      {isLoading ? (
        <ActivityIndicator size="large" color="#16a34a" style={{ marginTop: 40 }} />
      ) : !enquiries.length ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No enquiries yet</Text>
          <Text style={styles.emptySubtext}>They'll appear here when buyers contact you</Text>
        </View>
      ) : (
        <FlatList
          data={enquiries}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => setSelected(item)}>
              <View style={styles.cardTop}>
                <Text style={styles.cardSender}>{item.sender_name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[item.status] }]}>
                  <Text style={[styles.statusText, { color: STATUS_TEXT[item.status] }]}>{item.status}</Text>
                </View>
              </View>
              {item.subject && <Text style={styles.cardSubject} numberOfLines={1}>{item.subject}</Text>}
              <Text style={styles.cardMessage} numberOfLines={2}>{item.message}</Text>
              <Text style={styles.cardDate}>{new Date(item.created_at).toLocaleDateString()}</Text>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  header: { backgroundColor: "#fff", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#e5e7eb", flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 18, fontWeight: "700", color: "#111827" },
  count: { fontSize: 13, color: "#9ca3af" },
  card: { backgroundColor: "#fff", borderRadius: 12, padding: 14, borderWidth: 1, borderColor: "#e5e7eb" },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 4 },
  cardSender: { fontSize: 14, fontWeight: "600", color: "#111827", flex: 1 },
  statusBadge: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontSize: 11, fontWeight: "600" },
  cardSubject: { fontSize: 13, color: "#374151", marginBottom: 3 },
  cardMessage: { fontSize: 12, color: "#6b7280" },
  cardDate: { fontSize: 11, color: "#d1d5db", marginTop: 6 },
  empty: { flex: 1, alignItems: "center", justifyContent: "center", padding: 32 },
  emptyText: { fontSize: 16, fontWeight: "600", color: "#374151" },
  emptySubtext: { fontSize: 13, color: "#9ca3af", textAlign: "center", marginTop: 6 },
  detailHeader: { backgroundColor: "#fff", flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#e5e7eb" },
  backBtn: { padding: 4 },
  backText: { color: "#16a34a", fontSize: 15, fontWeight: "600" },
  detailContent: { flex: 1, padding: 16, gap: 12 },
  senderName: { fontSize: 18, fontWeight: "700", color: "#111827" },
  senderContact: { fontSize: 13, color: "#16a34a" },
  subject: { fontSize: 15, fontWeight: "600", color: "#374151" },
  messageBox: { backgroundColor: "#f9fafb", borderRadius: 10, padding: 14 },
  messageText: { fontSize: 14, color: "#4b5563", lineHeight: 22 },
  responseBox: { backgroundColor: "#f0fdf4", borderRadius: 10, padding: 14, borderWidth: 1, borderColor: "#bbf7d0" },
  responseLabel: { fontSize: 11, fontWeight: "700", color: "#15803d", marginBottom: 4 },
  responseText: { fontSize: 14, color: "#374151" },
  replySection: { gap: 8 },
  replyLabel: { fontSize: 13, fontWeight: "600", color: "#374151" },
  replyInput: { backgroundColor: "#fff", borderRadius: 10, padding: 12, fontSize: 14, color: "#111", borderWidth: 1, borderColor: "#e5e7eb", height: 100 },
  sendBtn: { backgroundColor: "#16a34a", borderRadius: 10, paddingVertical: 13, alignItems: "center" },
  sendBtnDisabled: { opacity: 0.5 },
  sendBtnText: { color: "#fff", fontWeight: "700", fontSize: 14 },
});
