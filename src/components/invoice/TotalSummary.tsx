import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { CalculationResult } from "../../utils/calculations";
import { useAppStore } from "../../store/useAppStore";
import { COLORS, FONTS, BORDER_RADIUS, SPACING } from "../../utils/theme";
import { formatCurrency } from "../../utils/formatters";

interface TotalSummaryProps {
  totals: CalculationResult;
}

export default function TotalSummary({ totals }: TotalSummaryProps) {
  const { settings } = useAppStore();
  const isDark = settings.theme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;
  const sym = settings.currencySymbol;

  const rows = [
    { label: "Subtotal", value: totals.subtotal, primary: false },
    {
      label: `Discount`,
      value: -totals.totalDiscount,
      primary: false,
      isNeg: true,
    },
    { label: "Taxable Amount", value: totals.taxableAmount, primary: false },
    { label: `CGST`, value: totals.cgst, primary: false },
    { label: `SGST`, value: totals.sgst, primary: false },
  ];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.card, borderColor: theme.cardBorder },
      ]}
    >
      <Text style={[styles.heading, { color: theme.text }]}>
        Invoice Summary
      </Text>

      {rows.map((row, i) => (
        <View
          key={i}
          style={[styles.row, { borderBottomColor: theme.divider }]}
        >
          <Text style={[styles.label, { color: theme.textSecondary }]}>
            {row.label}
          </Text>
          <Text
            style={[
              styles.value,
              { color: row.isNeg ? COLORS.error : theme.text },
            ]}
          >
            {row.isNeg && totals.totalDiscount > 0 ? "-" : ""}
            {formatCurrency(Math.abs(row.value), sym)}
          </Text>
        </View>
      ))}

      <LinearGradient
        colors={COLORS.gradients.primary as [string, string]}
        style={styles.totalBg}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      >
        <Text style={styles.totalLabel}>Grand Total</Text>
        <Text style={styles.totalAmount}>
          {formatCurrency(totals.total, sym)}
        </Text>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.base,
    borderWidth: 1,
    gap: 2,
  },
  heading: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.bold,
    marginBottom: SPACING.sm,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  label: { fontSize: FONTS.sizes.sm },
  value: { fontSize: FONTS.sizes.sm, fontWeight: FONTS.weights.medium },
  totalBg: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.base,
    marginTop: SPACING.sm,
  },
  totalLabel: {
    color: "#fff",
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
  totalAmount: {
    color: "#fff",
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
  },
});
