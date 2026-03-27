import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useAppStore } from "../../store/useAppStore";
import { MainStackParamList } from "../../types";
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from "../../utils/theme";
import {
  formatCurrency,
  formatDate,
  getInitials,
} from "../../utils/formatters";
import Header from "../../components/common/Header";
import GradientButton from "../../components/common/GradientButton";

type Route = RouteProp<MainStackParamList, "PrintInvoice">;

export default function PrintInvoiceScreen() {
  const route = useRoute<Route>();
  const { settings, getInvoiceById } = useAppStore();
  const invoice = getInvoiceById(route.params.invoiceId);
  const sym = settings.currencySymbol;

  if (!invoice) return null;

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Invoice ${invoice.invoiceNumber} | ${invoice.customerName} | ${formatCurrency(invoice.total, sym)}`,
      });
    } catch {}
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Header title="Print / Share" showBack />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* A4-like preview */}
        <View style={styles.page}>
          {/* Letterhead */}
          <LinearGradient
            colors={COLORS.gradients.primary as [string, string]}
            style={styles.letterhead}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <View>
              <Text style={styles.companyName}>
                {settings.businessInfo.name}
              </Text>
              <Text style={styles.companyDetail}>
                {settings.businessInfo.address}, {settings.businessInfo.city}
              </Text>
              <Text style={styles.companyDetail}>
                GSTIN: {settings.businessInfo.gstin}
              </Text>
            </View>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>₹</Text>
            </View>
          </LinearGradient>

          {/* Invoice info */}
          <View style={styles.infoSection}>
            <View style={styles.infoBlock}>
              <Text style={styles.infoLabel}>Invoice No.</Text>
              <Text style={styles.infoValue}>{invoice.invoiceNumber}</Text>
            </View>
            <View style={styles.infoBlock}>
              <Text style={styles.infoLabel}>Date</Text>
              <Text style={styles.infoValue}>
                {formatDate(invoice.createdAt)}
              </Text>
            </View>
            <View style={styles.infoBlock}>
              <Text style={styles.infoLabel}>Due Date</Text>
              <Text style={styles.infoValue}>
                {formatDate(invoice.dueDate)}
              </Text>
            </View>
          </View>

          {/* Divider */}
          <View style={styles.divider} />

          {/* Bill to */}
          <View style={styles.billTo}>
            <Text style={styles.billToLabel}>BILL TO</Text>
            <Text style={styles.billToName}>{invoice.customerName}</Text>
            <Text style={styles.billToDetail}>{invoice.customerAddress}</Text>
            <Text style={styles.billToDetail}>
              GSTIN: {invoice.customerGstin}
            </Text>
          </View>

          {/* Items table */}
          <View style={styles.table}>
            <View style={[styles.tableRow, styles.tableHeader]}>
              <Text style={[styles.tableHeaderText, { flex: 3 }]}>
                Description
              </Text>
              <Text
                style={[
                  styles.tableHeaderText,
                  { flex: 1, textAlign: "center" },
                ]}
              >
                Qty
              </Text>
              <Text
                style={[
                  styles.tableHeaderText,
                  { flex: 2, textAlign: "right" },
                ]}
              >
                Rate
              </Text>
              <Text
                style={[
                  styles.tableHeaderText,
                  { flex: 2, textAlign: "right" },
                ]}
              >
                Amount
              </Text>
            </View>
            {invoice.items.map((item, i) => (
              <View
                key={item.id}
                style={[
                  styles.tableRow,
                  { backgroundColor: i % 2 === 0 ? "#F9FAFB" : "#fff" },
                ]}
              >
                <View style={{ flex: 3 }}>
                  <Text style={styles.tableCellPrimary}>
                    {item.productName}
                  </Text>
                  <Text style={styles.tableCellSub}>GST: {item.gstRate}%</Text>
                </View>
                <Text
                  style={[
                    styles.tableCellPrimary,
                    { flex: 1, textAlign: "center" },
                  ]}
                >
                  {item.quantity}
                </Text>
                <Text
                  style={[
                    styles.tableCellPrimary,
                    { flex: 2, textAlign: "right" },
                  ]}
                >
                  {sym}
                  {item.price.toLocaleString("en-IN")}
                </Text>
                <Text
                  style={[
                    styles.tableCellPrimary,
                    { flex: 2, textAlign: "right", fontWeight: "600" },
                  ]}
                >
                  {formatCurrency(item.amount, sym)}
                </Text>
              </View>
            ))}
          </View>

          {/* Totals */}
          <View style={styles.totals}>
            {[
              { label: "Subtotal", value: invoice.subtotal },
              { label: "Discount", value: invoice.discount, neg: true },
              { label: "CGST", value: invoice.cgst },
              { label: "SGST", value: invoice.sgst },
            ].map((row, i) => (
              <View key={i} style={styles.totalRow}>
                <Text style={styles.totalRowLabel}>{row.label}</Text>
                <Text style={styles.totalRowValue}>
                  {row.neg && invoice.discount > 0 ? "-" : ""}
                  {formatCurrency(row.value, sym)}
                </Text>
              </View>
            ))}
            <LinearGradient
              colors={COLORS.gradients.primary as [string, string]}
              style={styles.grandTotal}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Text style={styles.grandTotalLabel}>Total Amount</Text>
              <Text style={styles.grandTotalValue}>
                {formatCurrency(invoice.total, sym)}
              </Text>
            </LinearGradient>
          </View>

          {/* Bank details */}
          <View style={[styles.bankDetails, { borderColor: "#E5E7EB" }]}>
            <Text style={styles.bankLabel}>Bank Details</Text>
            <Text style={styles.bankText}>
              Bank: {settings.businessInfo.bankName}
            </Text>
            <Text style={styles.bankText}>
              A/C: {settings.businessInfo.bankAccount}
            </Text>
            <Text style={styles.bankText}>
              IFSC: {settings.businessInfo.bankIfsc}
            </Text>
          </View>

          {/* Footer */}
          <Text style={styles.footer}>
            Thank you for your business! • {settings.businessInfo.email}
          </Text>
        </View>

        {/* Actions */}
        <View style={styles.actions}>
          <GradientButton
            title="Share Invoice"
            onPress={handleShare}
            icon={<Ionicons name="share-outline" size={18} color="#fff" />}
            style={{ flex: 1 }}
          />
          <GradientButton
            title="Download PDF"
            onPress={() => {}}
            gradient={COLORS.gradients.success}
            icon={<Ionicons name="download-outline" size={18} color="#fff" />}
            style={{ flex: 1 }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F1F5F9" },
  scroll: { padding: SPACING.base, paddingBottom: 40 },
  page: {
    backgroundColor: "#fff",
    borderRadius: BORDER_RADIUS.xl,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
  },
  letterhead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: SPACING.xl,
  },
  companyName: {
    color: "#fff",
    fontSize: FONTS.sizes.lg,
    fontWeight: FONTS.weights.bold,
  },
  companyDetail: { color: "rgba(255,255,255,0.8)", fontSize: 10, marginTop: 2 },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { color: "#fff", fontSize: 22, fontWeight: "800" },
  infoSection: { flexDirection: "row", padding: SPACING.base, gap: SPACING.md },
  infoBlock: { flex: 1, gap: 3 },
  infoLabel: {
    fontSize: 9,
    color: "#9CA3AF",
    letterSpacing: 0.5,
    fontWeight: "600",
  },
  infoValue: { fontSize: FONTS.sizes.sm, color: "#111827", fontWeight: "600" },
  divider: {
    height: 1,
    backgroundColor: "#E5E7EB",
    marginHorizontal: SPACING.base,
  },
  billTo: { padding: SPACING.base, gap: 3 },
  billToLabel: {
    fontSize: 9,
    color: COLORS.primary,
    letterSpacing: 1,
    fontWeight: "700",
    marginBottom: 4,
  },
  billToName: {
    fontSize: FONTS.sizes.base,
    color: "#111827",
    fontWeight: "700",
  },
  billToDetail: { fontSize: 10, color: "#6B7280", lineHeight: 16 },
  table: {
    marginHorizontal: SPACING.base,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  tableRow: { flexDirection: "row", padding: 10, alignItems: "center" },
  tableHeader: { backgroundColor: "#1E2940" },
  tableHeaderText: {
    color: "#fff",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  tableCellPrimary: { fontSize: 10, color: "#111827", fontWeight: "500" },
  tableCellSub: { fontSize: 9, color: "#9CA3AF", marginTop: 2 },
  totals: { padding: SPACING.base, gap: SPACING.sm },
  totalRow: { flexDirection: "row", justifyContent: "space-between" },
  totalRowLabel: { fontSize: FONTS.sizes.sm, color: "#6B7280" },
  totalRowValue: {
    fontSize: FONTS.sizes.sm,
    color: "#111827",
    fontWeight: "600",
  },
  grandTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.base,
    marginTop: SPACING.sm,
  },
  grandTotalLabel: {
    color: "#fff",
    fontSize: FONTS.sizes.sm,
    fontWeight: "600",
  },
  grandTotalValue: {
    color: "#fff",
    fontSize: FONTS.sizes.lg,
    fontWeight: "800",
  },
  bankDetails: {
    margin: SPACING.base,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    gap: 3,
  },
  bankLabel: {
    fontSize: FONTS.sizes.xs,
    fontWeight: "700",
    color: "#374151",
    marginBottom: 4,
  },
  bankText: { fontSize: 10, color: "#6B7280" },
  footer: {
    textAlign: "center",
    fontSize: 9,
    color: "#9CA3AF",
    padding: SPACING.base,
  },
  actions: { flexDirection: "row", gap: SPACING.md, marginTop: SPACING.base },
});
