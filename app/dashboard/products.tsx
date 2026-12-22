import { useState, useEffect } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, TextInput, Modal, ScrollView,
} from "react-native";
import { Plus, Package, Edit, Trash2, X } from "lucide-react-native";
import { api } from "@/services/api";
import { useAuthStore } from "@/store/auth";

export default function DashboardProductsScreen() {
  const { user } = useAuthStore();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [bizId, setBizId] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: "", description: "", unit_price: "", unit: "piece",
    min_order_qty: "1", category: "",
  });

  const fetchAll = async () => {
    setLoading(true);
    try {
      const bizRes = await api.get("/businesses/my");
      const biz = bizRes.data?.[0];
      if (!biz) { setLoading(false); return; }
      setBizId(biz.id);
      const r = await api.get(`/products?business_id=${biz.id}&page=1&per_page=50`);
      setProducts(r.data.items || []);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAll(); }, []);

  const saveProduct = async () => {
    if (!form.name || !bizId) return;
    setSaving(true);
    try {
      await api.post("/products", {
        business_id: bizId,
        name: form.name,
        description: form.description,
        unit_price: form.unit_price ? parseFloat(form.unit_price) : null,
        unit: form.unit,
        min_order_qty: parseInt(form.min_order_qty) || 1,
        category: form.category,
      });
      setModalVisible(false);
      setForm({ name: "", description: "", unit_price: "", unit: "piece", min_order_qty: "1", category: "" });
      fetchAll();
    } catch {
      Alert.alert("Error", "Failed to save product");
    } finally { setSaving(false); }
  };

  const deleteProduct = (id: number) => {
    Alert.alert("Delete Product", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        try { await api.delete(`/products/${id}`); fetchAll(); }
        catch { Alert.alert("Error", "Failed to delete"); }
      }},
    ]);
  };

  if (loading) return <ActivityIndicator color="#16a34a" style={{ flex: 1, marginTop: 60 }} />;

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ padding: 16 }}
        ListHeaderComponent={
          <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
            <Plus size={18} color="#fff" />
            <Text style={styles.addBtnText}>Add Product</Text>
          </TouchableOpacity>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Package size={48} color="#d1d5db" />
            <Text style={styles.emptyTitle}>No products yet</Text>
            <Text style={styles.emptySub}>Tap "Add Product" to list your first item</Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardLeft}>
              <View style={styles.iconBox}>
                <Package size={20} color="#16a34a" />
              </View>
              <View style={styles.cardInfo}>
                <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
                <Text style={styles.productPrice}>
                  {item.unit_price ? `₹${item.unit_price}/${item.unit}` : "Request a Quote"}
                </Text>
                {item.category_name && <Text style={styles.productCat}>{item.category_name}</Text>}
              </View>
            </View>
            <View style={styles.cardActions}>
              <TouchableOpacity style={styles.actionBtn} onPress={() => deleteProduct(item.id)}>
                <Trash2 size={16} color="#ef4444" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Add Product</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <X size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody}>
            {[
              { label: "Product Name *", key: "name", placeholder: "e.g. Kashmir Willow Bat" },
              { label: "Description", key: "description", placeholder: "What is this product?" },
              { label: "Price (₹) — leave empty for RFQ", key: "unit_price", placeholder: "2800", keyboardType: "numeric" },
              { label: "Unit", key: "unit", placeholder: "piece / kg / bag / pack" },
              { label: "Min. Order Quantity", key: "min_order_qty", placeholder: "1", keyboardType: "numeric" },
            ].map((field) => (
              <View key={field.key} style={styles.formGroup}>
                <Text style={styles.label}>{field.label}</Text>
                <TextInput
                  style={styles.input}
                  placeholder={field.placeholder}
                  placeholderTextColor="#9ca3af"
                  value={(form as any)[field.key]}
                  onChangeText={(v) => setForm((f) => ({ ...f, [field.key]: v }))}
                  keyboardType={(field as any).keyboardType || "default"}
                />
              </View>
            ))}
          </ScrollView>
          <View style={styles.modalFooter}>
            <TouchableOpacity
              style={[styles.saveBtn, (saving || !form.name) && styles.saveBtnDisabled]}
              onPress={saveProduct}
              disabled={saving || !form.name}
            >
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveBtnText}>Save Product</Text>}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f9fafb" },
  addBtn: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, backgroundColor: "#16a34a", borderRadius: 12, padding: 14, marginBottom: 16 },
  addBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: "#fff", borderRadius: 12, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: "#f3f4f6" },
  cardLeft: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  iconBox: { width: 42, height: 42, backgroundColor: "#f0fdf4", borderRadius: 10, alignItems: "center", justifyContent: "center" },
  cardInfo: { flex: 1 },
  productName: { fontSize: 14, fontWeight: "700", color: "#111827" },
  productPrice: { fontSize: 13, color: "#16a34a", fontWeight: "600", marginTop: 2 },
  productCat: { fontSize: 11, color: "#6b7280", marginTop: 2 },
  cardActions: { flexDirection: "row", gap: 8 },
  actionBtn: { padding: 8, backgroundColor: "#fef2f2", borderRadius: 8 },
  empty: { alignItems: "center", paddingTop: 60 },
  emptyTitle: { fontSize: 16, fontWeight: "700", color: "#374151", marginTop: 12 },
  emptySub: { fontSize: 13, color: "#9ca3af", marginTop: 4, textAlign: "center" },
  modal: { flex: 1, backgroundColor: "#fff" },
  modalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", padding: 16, borderBottomWidth: 1, borderBottomColor: "#f3f4f6" },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#111827" },
  modalBody: { flex: 1, padding: 16 },
  formGroup: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 },
  input: { backgroundColor: "#f9fafb", borderWidth: 1, borderColor: "#e5e7eb", borderRadius: 10, padding: 12, fontSize: 14, color: "#111827" },
  modalFooter: { padding: 16, borderTopWidth: 1, borderTopColor: "#f3f4f6" },
  saveBtn: { backgroundColor: "#16a34a", borderRadius: 12, padding: 15, alignItems: "center" },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
});
