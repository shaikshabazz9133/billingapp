import React from "react";
import { View, StyleSheet, ViewStyle } from "react-native";
import { useAppStore } from "../../store/useAppStore";
import { COLORS, BORDER_RADIUS, SHADOWS } from "../../utils/theme";

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: number;
  noPadding?: boolean;
  elevated?: boolean;
  glassEffect?: boolean;
}

export default function Card({
  children,
  style,
  padding = 16,
  noPadding = false,
  elevated = true,
  glassEffect = false,
}: CardProps) {
  const { settings } = useAppStore();
  const isDark = settings.theme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;
  const shadow = isDark ? SHADOWS.dark : SHADOWS.light;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: glassEffect ? theme.glass : theme.card,
          borderColor: theme.cardBorder,
          padding: noPadding ? 0 : padding,
        },
        elevated && shadow.sm,
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
    overflow: "hidden",
  },
});
