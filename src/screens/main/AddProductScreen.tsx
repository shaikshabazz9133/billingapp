import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useAppStore } from "../../store/useAppStore";
import { MainStackParamList } from "../../types";
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from "../../utils/theme";
import AppTextInput from "../../components/common/AppTextInput";
import GradientButton from "../../components/common/GradientButton";
import Header from "../../components/common/Header";

type Route = RouteProp<MainStackParamList, "AddProduct">;

const GST_RATES = [0, 5, 12, 18, 28];
const CATEGORIES = [
  "Electronics",
  "Software",
  "Furniture",
  "Networking",
  "Services",
  "Other",
];

export default function AddProductScreen() {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const { products, addProduct, updateProduct } = useAppStore();

  const existing = route.params?.productId
    ? products.find((p) => p.id === route.params.productId)
    : null;

  const [form, setForm] = useState({
    name: existing?.name ?? "",
    description: existing?.description ?? "",
    price: existing?.price ? String(existing.price) : "",
    gstRate: existing?.gstRate ?? 18,
    category: existing?.category ?? "Electronics",
    hsn: existing?.hsn ?? "",
    unit: existing?.unit ?? "pcs",
    stock: existing?.stock ? String(existing.stock) : "0",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (key: string) => (val: string | number) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Product name is required";
    if (!form.price.trim()) e.price = "Price is required";
    else if (isNaN(Number(form.price)) || Number(form.price) < 0)
      e.price = "Enter a valid price";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const data = {
        name: form.name,
        description: form.description,
        price: Number(form.price),
        gstRate: form.gstRate,
        category: form.category,
        hsn: form.hsn,
        unit: form.unit,
        stock: Number(form.stock) || 0,
      };
      if (existing) {
        updateProduct(existing.id, data);
      } else {
        addProduct(data);
      }
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <StatusBar style="light" />
      <Header title={existing ? "Edit Product" : "New Product"} showBack />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Product details */}
        <Animated.View entering={FadeInDown.springify()} style={styles.section}>
          <Text style={styles.sectionTitle}>Product Details</Text>
          <View style={styles.card}>
            <AppTextInput
              label="Product Name"
              placeholder="e.g. MacBook Pro 14"
              value={form.name}
              onChangeText={set("name")}
              error={errors.name}
              leftIcon={
                <Ionicons
                  name="cube-outline"
                  size={16}
                  color={COLORS.textMuted}
                />
              }
            />
            <AppTextInput
              label="Description (Optional)"
              placeholder="Brief description..."
              value={form.description}
              onChangeText={set("description")}
              multiline
            />
            <View style={styles.row}>
              <View style={{ flex: 1 }}>
                <AppTextInput
                  label="Price (₹)"
                  placeholder="0.00"
                  value={form.price}
                  onChangeText={set("price")}
                  error={errors.price}
                  keyboardType="decimal-pad"
                  leftIcon={
                    <Ionicons
                      name="pricetag-outline"
                      size={16}
                      color={COLORS.textMuted}
                    />
                  }
                />
              </View>
              <View style={{ flex: 1 }}>
                <AppTextInput
                  label="Unit"
                  placeholder="pcs"
                  value={form.unit}
                  onChangeText={set("unit")}
                />
              </View>
            </View>
          </View>
        </Animated.View>

        {/* GST Rate */}
        <Animated.View
          entering={FadeInDown.delay(80).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>GST Rate</Text>
          <View style={styles.card}>
            <View style={styles.gstRow}>
              {GST_RATES.map((rate) => (
                <TouchableOpacity
                  key={rate}
                  style={[
                    styles.gstChip,
                    form.gstRate === rate && styles.gstChipActive,
                  ]}
                  onPress={() => set("gstRate")(rate)}
                >
                  <Text
                    style={[
                      styles.gstText,
                      form.gstRate === rate && styles.gstTextActive,
                    ]}
                  >
                    {rate}%
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Animated.View>

        {/* Category */}
        <Animated.View
          entering={FadeInDown.delay(120).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Category</Text>
          <View style={styles.card}>
            <View style={styles.categoryGrid}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[
                    styles.catChip,
                    form.category === cat && styles.catChipActive,
                  ]}
                  onPress={() => set("category")(cat)}
                >
                  <Text
                    style={[
                      styles.catText,
                      form.category === cat && styles.catTextActive,
                    ]}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Animated.View>

        {/* Tax info */}
        <Animated.View
          entering={FadeInDown.delay(160).springify()}
          style={styles.section}
        >
          <Text style={styles.sectionTitle}>Tax Info (Optional)</Text>
          <View style={styles.card}>
            <AppTextInput
              label="HSN / SAC Code"
              placeholder="e.g. 8471"
              value={form.hsn}
              onChangeText={set("hsn")}
              keyboardType="numeric"
              leftIcon={
                <Ionicons
                  name="barcode-outline"
                  size={16}
                  color={COLORS.textMuted}
                />
              }
            />
          </View>
        </Animated.View>

        <GradientButton
          title={existing ? "Update Product" : "Save Product"}
          onPress={handleSave}
          loading={loading}
          icon={
            <Ionicons name="checkmark-circle-outline" size={18} color="#fff" />
          }
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#0A0E1A" },
  content: { padding: SPACING.base, paddingBottom: 40, gap: SPACING.xl },
  section: { gap: SPACING.sm },
  sectionTitle: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    fontWeight: "700",
    letterSpacing: 1,
  },
  card: {
    backgroundColor: "#12192B",
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
    padding: SPACING.base,
    gap: SPACING.md,
  },
  row: { flexDirection: "row", gap: SPACING.md },
  gstRow: { flexDirection: "row", gap: SPACING.sm, flexWrap: "wrap" },
  gstChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
    minWidth: 52,
    alignItems: "center",
  },
  gstChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  gstText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.sm,
    fontWeight: "700",
  },
  gstTextActive: { color: "#fff" },
  categoryGrid: { flexDirection: "row", flexWrap: "wrap", gap: SPACING.sm },
  catChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.08)",
  },
  catChipActive: {
    backgroundColor: COLORS.primary + "22",
    borderColor: COLORS.primary,
  },
  catText: {
    color: COLORS.textMuted,
    fontSize: FONTS.sizes.xs,
    fontWeight: "600",
  },
  catTextActive: { color: COLORS.primary },
});
