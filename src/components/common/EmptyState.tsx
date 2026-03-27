import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../../store/useAppStore";
import { COLORS, FONTS, SPACING } from "../../utils/theme";

interface EmptyStateProps {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

export default function EmptyState({
  icon = "document-outline",
  title,
  subtitle,
  action,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { settings } = useAppStore();
  const isDark = settings.theme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;

  return (
    <View style={styles.container}>
      <View style={[styles.iconBg, { backgroundColor: theme.surface }]}>
        <Ionicons name={icon} size={40} color={COLORS.primary} />
      </View>
      <Text style={[styles.title, { color: theme.text }]}>{title}</Text>
      {subtitle && (
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {subtitle}
        </Text>
      )}
      {action && <View style={styles.actionWrap}>{action}</View>}
      {actionLabel && onAction && (
        <TouchableOpacity
          style={[styles.actionWrap, styles.actionBtn]}
          onPress={onAction}
        >
          <Text
            style={{
              color: COLORS.primary,
              fontSize: FONTS.sizes.base,
              fontWeight: FONTS.weights.semibold,
            }}
          >
            {actionLabel}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.xxxl,
    paddingHorizontal: SPACING.xxl,
    gap: SPACING.md,
  },
  iconBg: {
    width: 84,
    height: 84,
    borderRadius: 42,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.sm,
  },
  title: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.semibold,
    textAlign: "center",
  },
  subtitle: {
    fontSize: FONTS.sizes.base,
    textAlign: "center",
    lineHeight: 22,
  },
  actionWrap: {
    marginTop: SPACING.md,
    width: "100%",
  },
  actionBtn: {
    alignItems: "center",
    paddingVertical: SPACING.sm,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
});
