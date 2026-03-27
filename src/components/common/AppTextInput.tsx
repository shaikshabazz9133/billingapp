import React from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  TouchableOpacity,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../../store/useAppStore";
import { COLORS, FONTS, BORDER_RADIUS, SPACING } from "../../utils/theme";

interface AppTextInputProps extends TextInputProps {
  label?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  leftIcon?: React.ReactNode;
  rightIcon?: keyof typeof Ionicons.glyphMap;
  onRightIconPress?: () => void;
  error?: string;
  containerStyle?: ViewStyle;
}

export default function AppTextInput({
  label,
  icon,
  leftIcon,
  rightIcon,
  onRightIconPress,
  error,
  containerStyle,
  style,
  ...props
}: AppTextInputProps) {
  const { settings } = useAppStore();
  const isDark = settings.theme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;
  const hasLeft = !!(icon || leftIcon);

  return (
    <View style={[styles.container, containerStyle]}>
      {label && (
        <Text style={[styles.label, { color: theme.textSecondary }]}>
          {label}
        </Text>
      )}
      <View
        style={[
          styles.inputWrap,
          {
            backgroundColor: theme.input,
            borderColor: error ? COLORS.error : theme.inputBorder,
          },
        ]}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={18}
            color={theme.textMuted}
            style={styles.leftIcon}
          />
        )}
        {!icon && leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
        <TextInput
          placeholderTextColor={theme.textMuted}
          style={[
            styles.input,
            { color: theme.text },
            hasLeft && { paddingLeft: 0 },
            style,
          ]}
          {...props}
        />
        {rightIcon && (
          <TouchableOpacity onPress={onRightIconPress} style={styles.rightIcon}>
            <Ionicons name={rightIcon} size={18} color={theme.textMuted} />
          </TouchableOpacity>
        )}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  label: {
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
    letterSpacing: 0.2,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    paddingHorizontal: SPACING.md,
    height: 52,
  },
  leftIcon: { marginRight: SPACING.sm },
  rightIcon: { padding: 4 },
  input: {
    flex: 1,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.regular,
  },
  error: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.error,
    marginTop: 2,
  },
});
