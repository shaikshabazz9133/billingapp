import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppStore } from "../../store/useAppStore";
import { MainStackParamList, InvoiceStatus } from "../../types";
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from "../../utils/theme";
import AppTextInput from "../../components/common/AppTextInput";
import InvoiceCard from "../../components/invoice/InvoiceCard";
import EmptyState from "../../components/common/EmptyState";
import GradientButton from "../../components/common/GradientButton";

type Nav = StackNavigationProp<MainStackParamList>;

const FILTERS: Array<{ label: string; value: InvoiceStatus | "all" }> = [
  { label: "All", value: "all" },
  { label: "Paid", value: "paid" },
  { label: "Pending", value: "pending" },
  { label: "Overdue", value: "overdue" },
  { label: "Draft", value: "draft" },
];

export default function InvoiceListScreen() {
  const navigation = useNavigation<Nav>();
  const insets = useSafeAreaInsets();
  const {
    settings,
    invoices,
    deleteInvoice,
    markInvoicePaid,
    invoiceFilter,
    setInvoiceFilter,
  } = useAppStore();
  const isDark = settings.theme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    let list = invoices;
    if (invoiceFilter !== "all")
      list = list.filter((i) => i.status === invoiceFilter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (i) =>
          i.customerName.toLowerCase().includes(q) ||
          i.invoiceNumber.toLowerCase().includes(q),
      );
    }
    return list;
  }, [invoices, invoiceFilter, search]);

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top + 12 }]}>
        <View style={styles.titleRow}>
          <Text style={[styles.title, { color: theme.text }]}>Invoices</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate("CreateInvoice", {})}
            style={styles.createBtn}
          >
            <LinearGradient
              colors={COLORS.gradients.primary as [string, string]}
              style={styles.createBtnInner}
            >
              <Ionicons name="add" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>
        <AppTextInput
          placeholder="Search invoices..."
          value={search}
          onChangeText={setSearch}
          icon="search-outline"
          containerStyle={{ marginBottom: SPACING.md }}
        />
        {/* Filter tabs */}
        <FlatList
          data={FILTERS}
          keyExtractor={(f) => f.value}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtersRow}
          renderItem={({ item }) => {
            const active = invoiceFilter === item.value;
            return (
              <TouchableOpacity
                onPress={() => setInvoiceFilter(item.value)}
                style={[
                  styles.filterTab,
                  active
                    ? { backgroundColor: COLORS.primary }
                    : {
                        backgroundColor: theme.surface,
                        borderColor: theme.cardBorder,
                        borderWidth: 1,
                      },
                ]}
              >
                <Text
                  style={[
                    styles.filterTabText,
                    { color: active ? "#fff" : theme.textSecondary },
                  ]}
                >
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Invoice List */}
      <FlatList
        data={filtered}
        keyExtractor={(inv) => inv.id}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 80 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <EmptyState
            icon="document-text-outline"
            title="No invoices found"
            subtitle={
              search
                ? "Try a different search term"
                : "Create your first invoice!"
            }
            action={
              <GradientButton
                title="Create Invoice"
                onPress={() => navigation.navigate("CreateInvoice", {})}
              />
            }
          />
        }
        renderItem={({ item, index }) => (
          <InvoiceCard
            invoice={item}
            index={index}
            onPress={() =>
              navigation.navigate("InvoiceDetail", { invoiceId: item.id })
            }
            onDelete={() => deleteInvoice(item.id)}
            onMarkPaid={() => markInvoicePaid(item.id, "upi")}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: SPACING.base, gap: SPACING.sm },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.extrabold,
    letterSpacing: -0.5,
  },
  createBtn: { borderRadius: BORDER_RADIUS.md, overflow: "hidden" },
  createBtnInner: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  filtersRow: { gap: SPACING.sm, paddingBottom: SPACING.sm },
  filterTab: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
    borderRadius: BORDER_RADIUS.round,
  },
  filterTabText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
  },
  list: { paddingHorizontal: SPACING.base, paddingTop: SPACING.md },
});
