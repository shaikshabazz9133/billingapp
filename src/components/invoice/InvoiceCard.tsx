import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInDown,
} from "react-native-reanimated";
import { Invoice } from "../../types";
import Badge from "../common/Badge";
import { useAppStore } from "../../store/useAppStore";
import {
  COLORS,
  FONTS,
  BORDER_RADIUS,
  SPACING,
  SHADOWS,
} from "../../utils/theme";
import {
  formatCurrency,
  formatDate,
  getInitials,
  getAvatarColor,
} from "../../utils/formatters";

interface InvoiceCardProps {
  invoice: Invoice;
  onPress: () => void;
  onDelete?: () => void;
  onMarkPaid?: () => void;
  index?: number;
}

export default function InvoiceCard({
  invoice,
  onPress,
  onDelete,
  onMarkPaid,
  index = 0,
}: InvoiceCardProps) {
  const { settings } = useAppStore();
  const isDark = settings.theme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;
  const shadow = isDark ? SHADOWS.dark : SHADOWS.light;
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const avatarColors = getAvatarColor(invoice.customerName);

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 60).springify()}
      style={animStyle}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={() => {
          scale.value = withSpring(0.98, { damping: 15 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 15 });
        }}
        activeOpacity={0.9}
      >
        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.cardBorder },
            shadow.sm,
          ]}
        >
          {/* Header */}
          <View style={styles.header}>
            <LinearGradient
              colors={avatarColors as [string, string]}
              style={styles.avatar}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.avatarText}>
                {getInitials(invoice.customerName)}
              </Text>
            </LinearGradient>
            <View style={styles.headerInfo}>
              <Text
                style={[styles.customerName, { color: theme.text }]}
                numberOfLines={1}
              >
                {invoice.customerName}
              </Text>
              <Text style={[styles.invoiceNum, { color: theme.textSecondary }]}>
                {invoice.invoiceNumber}
              </Text>
            </View>
            <Badge status={invoice.status} />
          </View>

          {/* Divider */}
          <View style={[styles.divider, { backgroundColor: theme.divider }]} />

          {/* Footer */}
          <View style={styles.footer}>
            <View>
              <Text style={[styles.amountLabel, { color: theme.textMuted }]}>
                Total Amount
              </Text>
              <Text style={[styles.amount, { color: theme.text }]}>
                {formatCurrency(invoice.total, settings.currencySymbol)}
              </Text>
            </View>
            <View style={styles.footerRight}>
              <View style={styles.dateRow}>
                <Ionicons
                  name="calendar-outline"
                  size={12}
                  color={theme.textMuted}
                />
                <Text style={[styles.date, { color: theme.textMuted }]}>
                  {formatDate(invoice.createdAt)}
                </Text>
              </View>
              {invoice.status !== "paid" && onMarkPaid && (
                <TouchableOpacity
                  onPress={onMarkPaid}
                  style={[
                    styles.actionBtn,
                    { backgroundColor: COLORS.successBg },
                  ]}
                >
                  <Ionicons name="checkmark" size={14} color={COLORS.success} />
                </TouchableOpacity>
              )}
              {onDelete && (
                <TouchableOpacity
                  onPress={onDelete}
                  style={[
                    styles.actionBtn,
                    { backgroundColor: COLORS.errorBg },
                  ]}
                >
                  <Ionicons
                    name="trash-outline"
                    size={14}
                    color={COLORS.error}
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.base,
    marginBottom: SPACING.sm + 2,
    borderWidth: 1,
  },
  header: { flexDirection: "row", alignItems: "center", gap: SPACING.md },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#fff",
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.bold,
    letterSpacing: 0.5,
  },
  headerInfo: { flex: 1 },
  customerName: {
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
  invoiceNum: { fontSize: FONTS.sizes.xs, marginTop: 2 },
  divider: { height: 1, marginVertical: SPACING.md },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  amountLabel: { fontSize: FONTS.sizes.xs, marginBottom: 2 },
  amount: { fontSize: FONTS.sizes.md, fontWeight: FONTS.weights.bold },
  footerRight: { flexDirection: "row", alignItems: "center", gap: SPACING.sm },
  dateRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  date: { fontSize: FONTS.sizes.xs },
  actionBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
});
