import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useAppStore } from "../../store/useAppStore";
import { MainStackParamList, Product } from "../../types";
import {
  COLORS,
  FONTS,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from "../../utils/theme";
import { formatCurrency } from "../../utils/formatters";
import EmptyState from "../../components/common/EmptyState";

type Nav = StackNavigationProp<MainStackParamList>;

const CATEGORIES = [
  "All",
  "Electronics",
  "Software",
  "Furniture",
  "Networking",
];

export default function ProductsScreen() {
  const navigation = useNavigation<Nav>();
  const { products, settings, deleteProduct } = useAppStore();
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const sym = settings.currencySymbol;

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchesQuery =
        !query ||
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.hsn?.includes(query);
      const matchesCat =
        activeCategory === "All" || p.category === activeCategory;
      return matchesQuery && matchesCat;
    });
  }, [products, query, activeCategory]);

  const handleDelete = (product: Product) => {
    Alert.alert("Delete Product", `Remove "${product.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => deleteProduct(product.id),
      },
    ]);
  };

  const renderItem = ({ item, index }: { item: Product; index: number }) => (
    <Animated.View entering={FadeInDown.delay(index * 50).springify()}>
      <TouchableOpacity
        style={styles.card}
        onPress={() =>
          navigation.navigate("AddProduct", { productId: item.id })
        }
        activeOpacity={0.85}
      >
        {/* Icon */}
        <LinearGradient
          colors={COLORS.gradients.primary as [string, string]}
          style={styles.productIcon}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="cube-outline" size={18} color="#fff" />
        </LinearGradient>

        {/* Info */}
        <View style={styles.info}>
          <Text style={styles.productName} numberOfLines={1}>
            {item.name}
          </Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText}>{item.category}</Text>
            {item.hsn ? (
              <Text style={styles.metaText}>HSN: {item.hsn}</Text>
            ) : null}
            <View
              style={[
                styles.gstChip,
                {
                  backgroundColor:
                    item.gstRate >= 18 ? "#EF444420" : "#10B98120",
                },
              ]}
            >
              <Text
                style={[
                  styles.gstChipText,
                  { color: item.gstRate >= 18 ? "#EF4444" : "#10B981" },
                ]}
              >
                GST {item.gstRate}%
              </Text>
            </View>
          </View>
        </View>

        {/* Price & actions */}
        <View style={styles.right}>
          <Text style={styles.price}>{formatCurrency(item.price, sym)}</Text>
          <Text style={styles.priceUnit}>per unit</Text>
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => handleDelete(item)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="trash-outline" size={14} color={COLORS.danger} />
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <LinearGradient colors={["#0F1629", "#1C2333"]} style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Products</Text>
            <Text style={styles.headerSub}>{products.length} items</Text>
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate("AddProduct", {})}
          >
            <LinearGradient
              colors={COLORS.gradients.primary as [string, string]}
              style={styles.addBtnInner}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Ionicons name="add" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={16} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products or HSN..."
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={setQuery}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery("")}>
              <Ionicons
                name="close-circle"
                size={16}
                color={COLORS.textMuted}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Category filter */}
        <FlatList
          data={CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(i) => i}
          contentContainerStyle={styles.categories}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.catChip,
                item === activeCategory && styles.catChipActive,
              ]}
              onPress={() => setActiveCategory(item)}
            >
              <Text
                style={[
                  styles.catText,
                  item === activeCategory && styles.catTextActive,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </LinearGradient>

      <FlatList
        data={filtered}
        keyExtractor={(p) => p.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="cube-outline"
            title="No products found"
            subtitle={
              query
                ? "Try adjusting your search"
                : "Add your first product or service"
            }
            actionLabel={query ? undefined : "Add Product"}
            onAction={
              query ? undefined : () => navigation.navigate("AddProduct", {})
            }
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0E1A" },
  header: {
    paddingTop: 56,
    paddingBottom: SPACING.md,
    paddingHorizontal: SPACING.base,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.md,
  },
  headerTitle: {
    color: "#fff",
    fontSize: FONTS.sizes["2xl"],
    fontWeight: FONTS.weights.bold,
  },
  headerSub: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    marginTop: 2,
  },
  addBtn: { borderRadius: BORDER_RADIUS.md, overflow: "hidden" },
  addBtnInner: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.07)",
    borderRadius: BORDER_RADIUS.lg,
    paddingHorizontal: SPACING.md,
    paddingVertical: 10,
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    marginBottom: SPACING.md,
  },
  searchInput: { flex: 1, color: "#fff", fontSize: FONTS.sizes.sm },
  categories: { gap: SPACING.sm, paddingBottom: SPACING.sm },
  catChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  catChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  catText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    fontWeight: "600",
  },
  catTextActive: { color: "#fff" },
  list: { padding: SPACING.base, gap: SPACING.sm, paddingBottom: 100 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#12192B",
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.base,
    gap: SPACING.md,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    ...SHADOWS.dark.sm,
  },
  productIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  info: { flex: 1, gap: 6 },
  productName: { color: "#fff", fontSize: FONTS.sizes.base, fontWeight: "600" },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    flexWrap: "wrap",
  },
  metaText: { color: COLORS.textMuted, fontSize: 10 },
  gstChip: { borderRadius: 10, paddingHorizontal: 6, paddingVertical: 2 },
  gstChipText: { fontSize: 9, fontWeight: "700" },
  right: { alignItems: "flex-end", gap: 2 },
  price: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.base,
    fontWeight: "800",
  },
  priceUnit: { color: COLORS.textMuted, fontSize: 10 },
  deleteBtn: { marginTop: 6 },
});
