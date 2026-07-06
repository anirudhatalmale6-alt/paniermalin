import { useState, useEffect, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, FlatList, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { colors, spacing, radius } from "../../src/utils/theme";
import { api } from "../../src/api/client";
import { Product, ShoppingListItem } from "../../src/types";

export default function ListScreen() {
  const [list, setList] = useState<any>(null);
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadList(); }, []);

  async function loadList() {
    try {
      const { lists } = await api.lists.getAll();
      if (lists.length > 0) {
        setList(lists[0]);
        setItems(lists[0].items || []);
      } else {
        const { list: newList } = await api.lists.create("Ma liste de courses");
        setList(newList);
        setItems([]);
      }
    } catch (err: any) {
      // API not connected yet - show empty state
      setList({ id: "demo", name: "Ma liste de courses" });
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  async function searchProducts(query: string) {
    setSearchQuery(query);
    if (query.trim().length < 2) { setSearchResults([]); return; }
    setSearching(true);
    try {
      const { products } = await api.products.search(query);
      setSearchResults(products);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  }

  async function addItem(product: Product) {
    if (!list) return;
    try {
      const { item } = await api.lists.addItem(list.id, product.id, 1);
      const existing = items.find((i) => i.productId === product.id);
      if (existing) {
        setItems(items.map((i) => (i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i)));
      } else {
        setItems([...items, item]);
      }
      setSearchQuery("");
      setSearchResults([]);
    } catch (err: any) {
      Alert.alert("Erreur", err.message);
    }
  }

  async function removeItem(itemId: string) {
    if (!list) return;
    try {
      await api.lists.removeItem(list.id, itemId);
      setItems(items.filter((i) => i.id !== itemId));
    } catch (err: any) {
      Alert.alert("Erreur", err.message);
    }
  }

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color={colors.primary} /></View>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Ma liste de courses</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{items.length} article{items.length !== 1 ? "s" : ""}</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Ajouter un produit..."
          placeholderTextColor={colors.textLight}
          value={searchQuery}
          onChangeText={searchProducts}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => { setSearchQuery(""); setSearchResults([]); }}>
            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <View style={styles.resultsBox}>
          {searchResults.slice(0, 8).map((product) => (
            <TouchableOpacity key={product.id} style={styles.resultItem} onPress={() => addItem(product)}>
              <View style={styles.resultInfo}>
                <Text style={styles.resultName} numberOfLines={1}>{product.name}</Text>
                <Text style={styles.resultBrand}>{product.brand} - {product.unit}</Text>
              </View>
              <View style={styles.addBtn}>
                <Ionicons name="add" size={18} color={colors.white} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* List Items */}
      <ScrollView style={styles.listContainer}>
        {items.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cart-outline" size={48} color={colors.textLight} />
            <Text style={styles.emptyTitle}>Liste vide</Text>
            <Text style={styles.emptyText}>Recherchez et ajoutez des produits pour commencer</Text>
          </View>
        ) : (
          items.map((item) => (
            <View key={item.id} style={styles.listItem}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName} numberOfLines={1}>{item.product?.name || "Produit"}</Text>
                <Text style={styles.itemDetail}>{item.product?.brand} - {item.product?.unit}</Text>
              </View>
              <View style={styles.qtyBox}>
                <Text style={styles.qtyText}>x{item.quantity}</Text>
              </View>
              <TouchableOpacity onPress={() => removeItem(item.id)} style={styles.removeBtn}>
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.md },
  title: { fontSize: 22, fontWeight: "800", color: colors.text },
  badge: { backgroundColor: colors.primaryBg, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 12, fontWeight: "600", color: colors.primary },

  searchBox: { flexDirection: "row", alignItems: "center", backgroundColor: colors.card, marginHorizontal: spacing.xl, borderRadius: radius.md, paddingHorizontal: spacing.lg, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md },
  searchInput: { flex: 1, paddingVertical: 12, marginLeft: spacing.sm, fontSize: 14, color: colors.text },

  resultsBox: { marginHorizontal: spacing.xl, backgroundColor: colors.card, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: spacing.md, overflow: "hidden" },
  resultItem: { flexDirection: "row", alignItems: "center", paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderLight },
  resultInfo: { flex: 1 },
  resultName: { fontSize: 14, fontWeight: "600", color: colors.text },
  resultBrand: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  addBtn: { width: 28, height: 28, borderRadius: 8, backgroundColor: colors.primary, justifyContent: "center", alignItems: "center" },

  listContainer: { flex: 1, paddingHorizontal: spacing.xl },
  emptyState: { alignItems: "center", paddingTop: 60 },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: colors.textSecondary, marginTop: spacing.lg },
  emptyText: { fontSize: 13, color: colors.textMuted, marginTop: spacing.xs, textAlign: "center" },

  listItem: { flexDirection: "row", alignItems: "center", backgroundColor: colors.card, borderRadius: radius.md, padding: spacing.lg, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border },
  itemInfo: { flex: 1 },
  itemName: { fontSize: 14, fontWeight: "600", color: colors.text },
  itemDetail: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  qtyBox: { backgroundColor: colors.primaryBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginRight: spacing.md },
  qtyText: { fontSize: 13, fontWeight: "700", color: colors.primary },
  removeBtn: { padding: spacing.xs },
});
