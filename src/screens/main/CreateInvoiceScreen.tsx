import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, Layout } from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useAppStore } from "../../store/useAppStore";
import {
  MainStackParamList,
  InvoiceItem,
  Customer,
  Product,
} from "../../types";
import {
  COLORS,
  FONTS,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from "../../utils/theme";
import {
  formatCurrency,
  getInitials,
  getAvatarColor,
  formatDate,
} from "../../utils/formatters";
import { calculateInvoiceTotals } from "../../utils/calculations";
import Header from "../../components/common/Header";
import InvoiceItemRow from "../../components/invoice/InvoiceItemRow";
import TotalSummary from "../../components/invoice/TotalSummary";
import GradientButton from "../../components/common/GradientButton";
import AppTextInput from "../../components/common/AppTextInput";

type Nav = StackNavigationProp<MainStackParamList>;

const GST_RATES = [0, 5, 12, 18, 28];

export default function CreateInvoiceScreen() {
  const navigation = useNavigation<Nav>();
  const { settings, customers, products, createInvoice } = useAppStore();
  const isDark = settings.theme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;
  const shadow = isDark ? SHADOWS.dark : SHADOWS.light;
  const sym = settings.currencySymbol;

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );
  const [items, setItems] = useState<InvoiceItem[]>([]);
  const [notes, setNotes] = useState("");
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 15);
    return d.toISOString().split("T")[0];
  });

  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [customerSearch, setCustomerSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [saving, setSaving] = useState(false);

  const filteredCustomers = useMemo(
    () =>
      customers.filter(
        (c) =>
          c.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
          c.phone.includes(customerSearch),
      ),
    [customers, customerSearch],
  );

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
          p.category.toLowerCase().includes(productSearch.toLowerCase()),
      ),
    [products, productSearch],
  );

  const totals = useMemo(() => calculateInvoiceTotals(items), [items]);

  const addProduct = (product: Product) => {
    const newItem: InvoiceItem = {
      id: `item_${Date.now()}`,
      productId: product.id,
      productName: product.name,
      description: product.description,
      quantity: 1,
      price: product.price,
      discount: 0,
      gstRate: product.gstRate,
      amount: product.price,
    };
    setItems((prev) => [...prev, newItem]);
    setShowProductModal(false);
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = async () => {
    if (!selectedCustomer) {
      Alert.alert("Error", "Please select a customer");
      return;
    }
    if (items.length === 0) {
      Alert.alert("Error", "Please add at least one item");
      return;
    }

    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    const invoice = createInvoice({
      customerId: selectedCustomer.id,
      items,
      notes,
      dueDate: new Date(dueDate).toISOString(),
    });
    setSaving(false);
    Alert.alert("Success", "Invoice created successfully!", [
      {
        text: "View Invoice",
        onPress: () =>
          navigation.replace("InvoiceDetail", { invoiceId: invoice.id }),
      },
      { text: "Done", onPress: () => navigation.goBack() },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Header title="Create Invoice" showBack />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scroll}
        >
          {/* Customer Selector */}
          <Animated.View entering={FadeInDown.delay(100).springify()}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              CUSTOMER
            </Text>
            <TouchableOpacity
              onPress={() => setShowCustomerModal(true)}
              style={[
                styles.selector,
                {
                  backgroundColor: theme.card,
                  borderColor: selectedCustomer
                    ? COLORS.primary
                    : theme.cardBorder,
                },
                shadow.sm,
              ]}
            >
              {selectedCustomer ? (
                <View style={styles.selectedCustomer}>
                  <LinearGradient
                    colors={
                      getAvatarColor(selectedCustomer.name) as [string, string]
                    }
                    style={styles.avatar}
                  >
                    <Text style={styles.avatarText}>
                      {getInitials(selectedCustomer.name)}
                    </Text>
                  </LinearGradient>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.selectedName, { color: theme.text }]}>
                      {selectedCustomer.name}
                    </Text>
                    <Text
                      style={[
                        styles.selectedSub,
                        { color: theme.textSecondary },
                      ]}
                    >
                      {selectedCustomer.phone} • {selectedCustomer.city}
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-down"
                    size={16}
                    color={theme.textMuted}
                  />
                </View>
              ) : (
                <View style={styles.selectorPlaceholder}>
                  <Ionicons
                    name="person-add-outline"
                    size={20}
                    color={COLORS.primary}
                  />
                  <Text
                    style={[styles.selectorText, { color: COLORS.primary }]}
                  >
                    Select Customer
                  </Text>
                  <Ionicons
                    name="chevron-down"
                    size={16}
                    color={COLORS.primary}
                    style={{ marginLeft: "auto" }}
                  />
                </View>
              )}
            </TouchableOpacity>
          </Animated.View>

          {/* Invoice Items */}
          <Animated.View entering={FadeInDown.delay(200).springify()}>
            <View style={styles.itemsHeader}>
              <Text
                style={[styles.sectionLabel, { color: theme.textSecondary }]}
              >
                ITEMS ({items.length})
              </Text>
              <TouchableOpacity
                onPress={() => setShowProductModal(true)}
                style={styles.addItemBtn}
              >
                <LinearGradient
                  colors={COLORS.gradients.primary as [string, string]}
                  style={styles.addItemBtnInner}
                >
                  <Ionicons name="add" size={16} color="#fff" />
                  <Text style={styles.addItemText}>Add Item</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            {items.length === 0 ? (
              <View
                style={[
                  styles.emptyItems,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.cardBorder,
                  },
                ]}
              >
                <Ionicons
                  name="cube-outline"
                  size={32}
                  color={theme.textMuted}
                />
                <Text style={[styles.emptyText, { color: theme.textMuted }]}>
                  No items added yet
                </Text>
                <Text style={[styles.emptySubText, { color: theme.textMuted }]}>
                  Tap "Add Item" to add products
                </Text>
              </View>
            ) : (
              items.map((item, i) => (
                <InvoiceItemRow
                  key={item.id}
                  item={item}
                  index={i}
                  onUpdate={updateItem}
                  onRemove={removeItem}
                />
              ))
            )}
          </Animated.View>

          {/* Notes */}
          <Animated.View entering={FadeInDown.delay(300).springify()}>
            <AppTextInput
              label="Notes (optional)"
              placeholder="Payment terms, bank details, thank you note..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              style={{
                minHeight: 80,
                textAlignVertical: "top",
                paddingTop: 10,
              }}
            />
          </Animated.View>

          {/* Due Date */}
          <Animated.View entering={FadeInDown.delay(350).springify()}>
            <AppTextInput
              label="Due Date"
              placeholder="YYYY-MM-DD"
              value={dueDate}
              onChangeText={setDueDate}
              icon="calendar-outline"
              keyboardType="numeric"
            />
          </Animated.View>

          {/* Total Summary */}
          {items.length > 0 && (
            <Animated.View entering={FadeInDown.springify()}>
              <TotalSummary totals={totals} />
            </Animated.View>
          )}

          {/* Save Button */}
          <GradientButton
            title="Save Invoice"
            onPress={handleSave}
            loading={saving}
            size="lg"
            style={{ marginTop: SPACING.md, marginBottom: SPACING.xl }}
          />
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Customer Modal */}
      <Modal
        visible={showCustomerModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={[styles.modal, { backgroundColor: theme.bg }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Select Customer
            </Text>
            <TouchableOpacity onPress={() => setShowCustomerModal(false)}>
              <Ionicons name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>
          <AppTextInput
            placeholder="Search customers..."
            value={customerSearch}
            onChangeText={setCustomerSearch}
            icon="search-outline"
            containerStyle={{
              marginHorizontal: SPACING.base,
              marginBottom: SPACING.base,
            }}
          />
          <FlatList
            data={filteredCustomers}
            keyExtractor={(c) => c.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => {
                  setSelectedCustomer(item);
                  setShowCustomerModal(false);
                }}
                style={[
                  styles.customerRow,
                  { borderBottomColor: theme.divider },
                ]}
              >
                <LinearGradient
                  colors={getAvatarColor(item.name) as [string, string]}
                  style={styles.avatar}
                >
                  <Text style={styles.avatarText}>
                    {getInitials(item.name)}
                  </Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.customerName, { color: theme.text }]}>
                    {item.name}
                  </Text>
                  <Text
                    style={[styles.customerSub, { color: theme.textSecondary }]}
                  >
                    {item.phone}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={theme.textMuted}
                />
              </TouchableOpacity>
            )}
            contentContainerStyle={{ paddingHorizontal: SPACING.base }}
          />
        </View>
      </Modal>

      {/* Product Modal */}
      <Modal
        visible={showProductModal}
        animationType="slide"
        presentationStyle="pageSheet"
      >
        <View style={[styles.modal, { backgroundColor: theme.bg }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: theme.text }]}>
              Add Product
            </Text>
            <TouchableOpacity onPress={() => setShowProductModal(false)}>
              <Ionicons name="close" size={24} color={theme.text} />
            </TouchableOpacity>
          </View>
          <AppTextInput
            placeholder="Search products..."
            value={productSearch}
            onChangeText={setProductSearch}
            icon="search-outline"
            containerStyle={{
              marginHorizontal: SPACING.base,
              marginBottom: SPACING.base,
            }}
          />
          <FlatList
            data={filteredProducts}
            keyExtractor={(p) => p.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => addProduct(item)}
                style={[
                  styles.productRow,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.cardBorder,
                  },
                ]}
              >
                <View
                  style={[
                    styles.productIcon,
                    { backgroundColor: COLORS.primaryGlow },
                  ]}
                >
                  <Ionicons
                    name="cube-outline"
                    size={20}
                    color={COLORS.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.productName, { color: theme.text }]}>
                    {item.name}
                  </Text>
                  <Text
                    style={[styles.productSub, { color: theme.textSecondary }]}
                  >
                    {item.category} • GST {item.gstRate}%
                  </Text>
                </View>
                <Text style={[styles.productPrice, { color: COLORS.primary }]}>
                  {formatCurrency(item.price, sym)}
                </Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={{
              paddingHorizontal: SPACING.base,
              gap: SPACING.sm,
            }}
          />
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: SPACING.base, gap: SPACING.lg },
  sectionLabel: {
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.semibold,
    letterSpacing: 1,
    marginBottom: SPACING.sm,
  },
  selector: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.base,
    borderWidth: 1.5,
  },
  selectedCustomer: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  selectorPlaceholder: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
  },
  selectorText: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.medium,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.bold,
  },
  selectedName: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
  selectedSub: { fontSize: FONTS.sizes.xs, marginTop: 2 },
  itemsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  addItemBtn: { borderRadius: BORDER_RADIUS.md, overflow: "hidden" },
  addItemBtnInner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  addItemText: {
    color: "#fff",
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
  },
  emptyItems: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1.5,
    borderStyle: "dashed",
    padding: SPACING.xxl,
    alignItems: "center",
    gap: SPACING.sm,
  },
  emptyText: { fontSize: FONTS.sizes.base, fontWeight: FONTS.weights.medium },
  emptySubText: { fontSize: FONTS.sizes.sm },
  modal: { flex: 1 },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: SPACING.base,
    paddingTop: 20,
    paddingBottom: SPACING.md,
  },
  modalTitle: { fontSize: FONTS.sizes.lg, fontWeight: FONTS.weights.bold },
  customerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    paddingVertical: SPACING.base,
    borderBottomWidth: 1,
  },
  customerName: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
  customerSub: { fontSize: FONTS.sizes.xs, marginTop: 2 },
  productRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.md,
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1,
  },
  productIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  productName: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold },
  productSub: { fontSize: FONTS.sizes.xs, marginTop: 2 },
  productPrice: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.bold },
});
