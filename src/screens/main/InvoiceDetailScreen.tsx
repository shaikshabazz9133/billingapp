import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Share,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useAppStore } from "../../store/useAppStore";
import { MainStackParamList } from "../../types";
import {
  COLORS,
  FONTS,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
} from "../../utils/theme";
import { formatCurrency, formatDate } from "../../utils/formatters";
import { getGstBreakdown } from "../../utils/calculations";
import Header from "../../components/common/Header";
import Badge from "../../components/common/Badge";
import GradientButton from "../../components/common/GradientButton";

type Nav = StackNavigationProp<MainStackParamList>;
type Route = RouteProp<MainStackParamList, "InvoiceDetail">;

export default function InvoiceDetailScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { settings, getInvoiceById, markInvoicePaid, deleteInvoice } =
    useAppStore();
  const isDark = settings.theme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;
  const shadow = isDark ? SHADOWS.dark : SHADOWS.light;
  const sym = settings.currencySymbol;

  const invoice = getInvoiceById(route.params.invoiceId);
  if (!invoice) return null;

  const gstBreakdown = getGstBreakdown(invoice.items);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Invoice ${invoice.invoiceNumber}\nCustomer: ${invoice.customerName}\nAmount: ${formatCurrency(invoice.total, sym)}\nStatus: ${invoice.status}`,
        title: `Invoice ${invoice.invoiceNumber}`,
      });
    } catch {}
  };

  const handleMarkPaid = () => {
    Alert.alert("Mark as Paid", "Select payment method", [
      { text: "UPI", onPress: () => markInvoicePaid(invoice.id, "upi") },
      {
        text: "Bank Transfer",
        onPress: () => markInvoicePaid(invoice.id, "bank_transfer"),
      },
      { text: "Cash", onPress: () => markInvoicePaid(invoice.id, "cash") },
      { text: "Cheque", onPress: () => markInvoicePaid(invoice.id, "cheque") },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  const handleDelete = () => {
    Alert.alert("Delete Invoice", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          deleteInvoice(invoice.id);
          navigation.goBack();
        },
      },
    ]);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.bg }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Header
        title="Invoice Details"
        showBack
        rightActions={[
          { icon: "share-outline", onPress: handleShare },
          {
            icon: "print-outline",
            onPress: () =>
              navigation.navigate("PrintInvoice", { invoiceId: invoice.id }),
          },
        ]}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* Invoice header card */}
        <Animated.View entering={FadeInDown.delay(100).springify()}>
          <LinearGradient
            colors={
              isDark
                ? (COLORS.gradients.darkCard as [string, string])
                : (COLORS.gradients.primary as [string, string])
            }
            style={styles.invoiceHeader}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={styles.invNumRow}>
              <View>
                <Text style={styles.invNumLabel}>Invoice Number</Text>
                <Text style={styles.invNum}>{invoice.invoiceNumber}</Text>
              </View>
              <Badge status={invoice.status} />
            </View>
            <View style={styles.invDateRow}>
              <View style={styles.invDateItem}>
                <Ionicons
                  name="calendar-outline"
                  size={14}
                  color="rgba(255,255,255,0.7)"
                />
                <Text style={styles.invDateLabel}>Issue Date</Text>
                <Text style={styles.invDateValue}>
                  {formatDate(invoice.createdAt)}
                </Text>
              </View>
              <View style={styles.invDateDivider} />
              <View style={styles.invDateItem}>
                <Ionicons
                  name="time-outline"
                  size={14}
                  color="rgba(255,255,255,0.7)"
                />
                <Text style={styles.invDateLabel}>Due Date</Text>
                <Text style={styles.invDateValue}>
                  {formatDate(invoice.dueDate)}
                </Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Business + Customer */}
        <Animated.View entering={FadeInDown.delay(150).springify()}>
          <View
            style={[
              styles.partiesCard,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
              shadow.sm,
            ]}
          >
            <View style={styles.partyBlock}>
              <Text style={[styles.partyRole, { color: COLORS.primary }]}>
                FROM
              </Text>
              <Text style={[styles.partyName, { color: theme.text }]}>
                {settings.businessInfo.name}
              </Text>
              <Text style={[styles.partySub, { color: theme.textSecondary }]}>
                {settings.businessInfo.address}
              </Text>
              <Text style={[styles.partySub, { color: theme.textSecondary }]}>
                GSTIN: {settings.businessInfo.gstin}
              </Text>
            </View>
            <View
              style={[styles.partyDivider, { backgroundColor: theme.divider }]}
            />
            <View style={styles.partyBlock}>
              <Text style={[styles.partyRole, { color: COLORS.accent }]}>
                TO
              </Text>
              <Text style={[styles.partyName, { color: theme.text }]}>
                {invoice.customerName}
              </Text>
              <Text style={[styles.partySub, { color: theme.textSecondary }]}>
                {invoice.customerAddress}
              </Text>
              <Text style={[styles.partySub, { color: theme.textSecondary }]}>
                GSTIN: {invoice.customerGstin}
              </Text>
            </View>
          </View>
        </Animated.View>

        {/* Items */}
        <Animated.View entering={FadeInDown.delay(200).springify()}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Items
          </Text>
          <View
            style={[
              styles.itemsCard,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
              shadow.sm,
            ]}
          >
            {/* Header */}
            <View
              style={[styles.itemHeader, { borderBottomColor: theme.divider }]}
            >
              <Text
                style={[
                  styles.itemHeaderText,
                  { color: theme.textMuted, flex: 3 },
                ]}
              >
                Item
              </Text>
              <Text
                style={[
                  styles.itemHeaderText,
                  { color: theme.textMuted, flex: 1 },
                ]}
              >
                Qty
              </Text>
              <Text
                style={[
                  styles.itemHeaderText,
                  { color: theme.textMuted, flex: 2, textAlign: "right" },
                ]}
              >
                Amount
              </Text>
            </View>
            {invoice.items.map((item, i) => (
              <View
                key={item.id}
                style={[
                  styles.itemRow,
                  {
                    borderBottomColor: theme.divider,
                    borderBottomWidth: i < invoice.items.length - 1 ? 1 : 0,
                  },
                ]}
              >
                <View style={{ flex: 3 }}>
                  <Text style={[styles.itemName, { color: theme.text }]}>
                    {item.productName}
                  </Text>
                  <Text style={[styles.itemSub, { color: theme.textMuted }]}>
                    {sym}
                    {item.price} × {item.quantity}
                    {item.discount > 0 ? ` · ${item.discount}% off` : ""}
                    {` · GST ${item.gstRate}%`}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.itemQty,
                    { color: theme.textSecondary, flex: 1 },
                  ]}
                >
                  {item.quantity}
                </Text>
                <Text
                  style={[
                    styles.itemAmt,
                    { color: theme.text, flex: 2, textAlign: "right" },
                  ]}
                >
                  {formatCurrency(item.amount, sym)}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* GST Breakdown */}
        <Animated.View entering={FadeInDown.delay(250).springify()}>
          <Text style={[styles.sectionTitle, { color: theme.text }]}>
            Tax Breakdown
          </Text>
          <View
            style={[
              styles.taxCard,
              { backgroundColor: theme.card, borderColor: theme.cardBorder },
              shadow.sm,
            ]}
          >
            {[
              { label: "Subtotal", value: invoice.subtotal },
              { label: "Discount", value: -invoice.discount, neg: true },
              {
                label: "Taxable Amount",
                value: invoice.subtotal - invoice.discount,
              },
              { label: "CGST", value: invoice.cgst },
              { label: "SGST", value: invoice.sgst },
            ].map((row, i) => (
              <View
                key={i}
                style={[
                  styles.taxRow,
                  {
                    borderBottomColor: theme.divider,
                    borderBottomWidth: i < 4 ? 1 : 0,
                  },
                ]}
              >
                <Text style={[styles.taxLabel, { color: theme.textSecondary }]}>
                  {row.label}
                </Text>
                <Text
                  style={[
                    styles.taxValue,
                    {
                      color:
                        row.neg && invoice.discount > 0
                          ? COLORS.error
                          : theme.text,
                    },
                  ]}
                >
                  {row.neg && invoice.discount > 0 ? "-" : ""}
                  {formatCurrency(Math.abs(row.value), sym)}
                </Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Grand Total */}
        <Animated.View entering={FadeInDown.delay(300).springify()}>
          <LinearGradient
            colors={COLORS.gradients.primary as [string, string]}
            style={styles.totalCard}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.totalLabel}>Grand Total</Text>
            <Text style={styles.totalAmount}>
              {formatCurrency(invoice.total, sym)}
            </Text>
          </LinearGradient>
        </Animated.View>

        {/* Notes */}
        {invoice.notes ? (
          <Animated.View entering={FadeInDown.delay(350).springify()}>
            <View
              style={[
                styles.notesCard,
                { backgroundColor: theme.card, borderColor: theme.cardBorder },
              ]}
            >
              <Text style={[styles.notesLabel, { color: theme.textSecondary }]}>
                Notes
              </Text>
              <Text style={[styles.notesText, { color: theme.text }]}>
                {invoice.notes}
              </Text>
            </View>
          </Animated.View>
        ) : null}

        {/* Actions */}
        <View style={styles.actions}>
          {invoice.status !== "paid" && (
            <GradientButton
              title="Mark as Paid"
              onPress={handleMarkPaid}
              gradient={COLORS.gradients.success}
              icon={
                <Ionicons
                  name="checkmark-circle-outline"
                  size={18}
                  color="#fff"
                />
              }
              style={{ flex: 1 }}
            />
          )}
          <TouchableOpacity
            onPress={handleDelete}
            style={[
              styles.deleteBtn,
              { backgroundColor: COLORS.errorBg, borderColor: COLORS.error },
            ]}
          >
            <Ionicons name="trash-outline" size={20} color={COLORS.error} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { padding: SPACING.base, gap: SPACING.md, paddingBottom: 60 },
  invoiceHeader: {
    borderRadius: BORDER_RADIUS.xxl,
    padding: SPACING.xl,
    gap: SPACING.base,
    overflow: "hidden",
  },
  invNumRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  invNumLabel: {
    color: "rgba(255,255,255,0.65)",
    fontSize: FONTS.sizes.xs,
    marginBottom: 4,
  },
  invNum: {
    color: "#fff",
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
  },
  invDateRow: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
  },
  invDateItem: { flex: 1, alignItems: "center", gap: 3 },
  invDateLabel: { color: "rgba(255,255,255,0.65)", fontSize: 10 },
  invDateValue: {
    color: "#fff",
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
  },
  invDateDivider: { width: 1, backgroundColor: "rgba(255,255,255,0.2)" },
  partiesCard: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    overflow: "hidden",
  },
  partyBlock: { padding: SPACING.base, gap: 3 },
  partyRole: {
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.bold,
    letterSpacing: 1,
  },
  partyName: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.bold,
    marginTop: 2,
  },
  partySub: { fontSize: FONTS.sizes.xs, lineHeight: 18 },
  partyDivider: { height: 1 },
  sectionTitle: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.bold,
    marginBottom: 4,
  },
  itemsCard: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    overflow: "hidden",
  },
  itemHeader: {
    flexDirection: "row",
    padding: SPACING.md,
    borderBottomWidth: 1,
  },
  itemHeaderText: {
    fontSize: 10,
    fontWeight: FONTS.weights.bold,
    letterSpacing: 0.5,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: SPACING.md,
    gap: SPACING.sm,
  },
  itemName: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold },
  itemSub: { fontSize: 10, marginTop: 2 },
  itemQty: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium },
  itemAmt: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.bold },
  taxCard: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    overflow: "hidden",
  },
  taxRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: SPACING.md,
    paddingVertical: 12,
  },
  taxLabel: { fontSize: FONTS.sizes.sm },
  taxValue: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.semibold },
  totalCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xl,
  },
  totalLabel: {
    color: "#fff",
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
  totalAmount: {
    color: "#fff",
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.extrabold,
  },
  notesCard: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    padding: SPACING.base,
    gap: SPACING.sm,
  },
  notesLabel: {
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.semibold,
    letterSpacing: 0.5,
  },
  notesText: { fontSize: FONTS.sizes.sm, lineHeight: 20 },
  actions: { flexDirection: "row", gap: SPACING.md, marginTop: SPACING.sm },
  deleteBtn: {
    width: 52,
    height: 52,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
});
