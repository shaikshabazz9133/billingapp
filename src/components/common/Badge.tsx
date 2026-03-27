import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, FONTS, BORDER_RADIUS, SPACING } from "../../utils/theme";
import { InvoiceStatus } from "../../types";

const STATUS_CONFIG: Record<
  InvoiceStatus | string,
  { bg: string; text: string; dot: string; label: string }
> = {
  paid: {
    bg: COLORS.successBg,
    text: COLORS.success,
    dot: COLORS.success,
    label: "Paid",
  },
  pending: {
    bg: COLORS.warningBg,
    text: COLORS.warning,
    dot: COLORS.warning,
    label: "Pending",
  },
  overdue: {
    bg: COLORS.errorBg,
    text: COLORS.error,
    dot: COLORS.error,
    label: "Overdue",
  },
  draft: {
    bg: "rgba(156,163,175,0.15)",
    text: "#9CA3AF",
    dot: "#9CA3AF",
    label: "Draft",
  },
  completed: {
    bg: COLORS.successBg,
    text: COLORS.success,
    dot: COLORS.success,
    label: "Completed",
  },
  failed: {
    bg: COLORS.errorBg,
    text: COLORS.error,
    dot: COLORS.error,
    label: "Failed",
  },
};

interface BadgeProps {
  status: string;
  size?: "sm" | "md";
}

export default function Badge({ status, size = "md" }: BadgeProps) {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.draft;
  const isSmall = size === "sm";

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: config.bg },
        isSmall && styles.badgeSm,
      ]}
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: config.dot },
          isSmall && styles.dotSm,
        ]}
      />
      <Text
        style={[styles.text, { color: config.text }, isSmall && styles.textSm]}
      >
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.round,
    gap: 5,
  },
  badgeSm: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotSm: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  text: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
    letterSpacing: 0.2,
  },
  textSm: {
    fontSize: FONTS.sizes.xs,
  },
});
