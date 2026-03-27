import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  FadeInDown,
  FadeOutUp,
  Layout,
} from "react-native-reanimated";
import { InvoiceItem } from "../../types";
import { useAppStore } from "../../store/useAppStore";
import { COLORS, FONTS, BORDER_RADIUS, SPACING } from "../../utils/theme";
import { formatCurrency } from "../../utils/formatters";

interface InvoiceItemRowProps {
  item: InvoiceItem;
  index: number;
  onUpdate: (id: string, field: keyof InvoiceItem, value: any) => void;
  onRemove: (id: string) => void;
}

const GST_RATES = [0, 5, 12, 18, 28];

export default function InvoiceItemRow({
  item,
  index,
  onUpdate,
  onRemove,
}: InvoiceItemRowProps) {
  const { settings } = useAppStore();
  const isDark = settings.theme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;
  const symbol = settings.currencySymbol;

  const itemTotal = item.price * item.quantity * (1 - item.discount / 100);

  return (
    <Animated.View
      entering={FadeInDown.springify()}
      exiting={FadeOutUp.springify()}
      layout={Layout.springify()}
      style={[
        styles.container,
        { backgroundColor: theme.card, borderColor: theme.cardBorder },
      ]}
    >
      {/* Row header */}
      <View style={styles.rowHeader}>
        <View
          style={[styles.indexBadge, { backgroundColor: COLORS.primaryGlow }]}
        >
          <Text style={styles.indexText}>{index + 1}</Text>
        </View>
        <Text
          style={[styles.productName, { color: theme.text }]}
          numberOfLines={1}
        >
          {item.productName}
        </Text>
        <TouchableOpacity
          onPress={() => onRemove(item.id)}
          style={[styles.removeBtn, { backgroundColor: COLORS.errorBg }]}
        >
          <Ionicons name="close" size={14} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      {/* Fields */}
      <View style={styles.fields}>
        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
            Qty
          </Text>
          <TextInput
            value={String(item.quantity)}
            onChangeText={(v) =>
              onUpdate(item.id, "quantity", Math.max(1, parseInt(v) || 1))
            }
            keyboardType="numeric"
            style={[
              styles.fieldInput,
              {
                backgroundColor: theme.input,
                color: theme.text,
                borderColor: theme.inputBorder,
              },
            ]}
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
            Price
          </Text>
          <TextInput
            value={String(item.price)}
            onChangeText={(v) => onUpdate(item.id, "price", parseFloat(v) || 0)}
            keyboardType="numeric"
            style={[
              styles.fieldInput,
              {
                backgroundColor: theme.input,
                color: theme.text,
                borderColor: theme.inputBorder,
              },
            ]}
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
            Disc%
          </Text>
          <TextInput
            value={String(item.discount)}
            onChangeText={(v) =>
              onUpdate(item.id, "discount", Math.min(100, parseFloat(v) || 0))
            }
            keyboardType="numeric"
            style={[
              styles.fieldInput,
              {
                backgroundColor: theme.input,
                color: theme.text,
                borderColor: theme.inputBorder,
              },
            ]}
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: theme.textMuted }]}>
            GST%
          </Text>
          <TouchableOpacity
            onPress={() => {
              const currentIdx = GST_RATES.indexOf(item.gstRate);
              onUpdate(
                item.id,
                "gstRate",
                GST_RATES[(currentIdx + 1) % GST_RATES.length],
              );
            }}
            style={[styles.gstBtn, { backgroundColor: COLORS.primaryGlow }]}
          >
            <Text style={styles.gstText}>{item.gstRate}%</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Total */}
      <View style={[styles.totalRow, { borderTopColor: theme.divider }]}>
        <Text style={[styles.totalLabel, { color: theme.textMuted }]}>
          Item Total
        </Text>
        <Text style={[styles.totalAmount, { color: COLORS.primary }]}>
          {formatCurrency(itemTotal, symbol)}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    gap: SPACING.sm,
  },
  rowHeader: { flexDirection: "row", alignItems: "center", gap: SPACING.sm },
  indexBadge: {
    width: 22,
    height: 22,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  indexText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.xs,
    fontWeight: FONTS.weights.bold,
  },
  productName: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
  },
  removeBtn: {
    width: 24,
    height: 24,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  fields: { flexDirection: "row", gap: SPACING.sm },
  fieldGroup: { flex: 1, gap: 4 },
  fieldLabel: { fontSize: FONTS.sizes.xs, fontWeight: FONTS.weights.medium },
  fieldInput: {
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    textAlign: "center",
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
  },
  gstBtn: {
    height: 36,
    borderRadius: BORDER_RADIUS.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  gstText: {
    color: COLORS.primary,
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.bold,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: SPACING.sm,
    borderTopWidth: 1,
  },
  totalLabel: { fontSize: FONTS.sizes.xs },
  totalAmount: { fontSize: FONTS.sizes.base, fontWeight: FONTS.weights.bold },
});
