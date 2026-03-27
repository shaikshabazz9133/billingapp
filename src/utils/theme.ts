export const COLORS = {
  // Primary palette
  primary: "#6366F1",
  primaryDark: "#4F46E5",
  primaryLight: "#818CF8",
  primaryGlow: "rgba(99, 102, 241, 0.3)",

  // Convenience text colors (dark theme defaults)
  textMuted: "#6B7280",
  textSecondary: "#9CA3AF",
  text: "#F9FAFB",

  // Accent
  accent: "#06B6D4",
  accentDark: "#0891B2",
  accentLight: "#67E8F9",

  // Success
  success: "#10B981",
  successDark: "#059669",
  successLight: "#6EE7B7",
  successBg: "rgba(16, 185, 129, 0.1)",

  // Warning
  warning: "#F59E0B",
  warningDark: "#D97706",
  warningLight: "#FCD34D",
  warningBg: "rgba(245, 158, 11, 0.1)",

  // Error aliases
  danger: "#EF4444",
  dangerBg: "rgba(239, 68, 68, 0.1)",

  // Error
  error: "#EF4444",
  errorDark: "#DC2626",
  errorLight: "#FCA5A5",
  errorBg: "rgba(239, 68, 68, 0.1)",

  // Dark theme
  dark: {
    bg: "#0A0E1A",
    bgSecondary: "#111827",
    bgTertiary: "#1C2333",
    card: "#161D31",
    cardBorder: "rgba(255,255,255,0.08)",
    surface: "#1E2940",
    text: "#F9FAFB",
    textSecondary: "#9CA3AF",
    textMuted: "#6B7280",
    divider: "rgba(255,255,255,0.08)",
    tabBar: "#0F1629",
    input: "#1E2940",
    inputBorder: "rgba(99,102,241,0.3)",
    glass: "rgba(255,255,255,0.05)",
  },

  // Light theme
  light: {
    bg: "#F8FAFF",
    bgSecondary: "#EEF2FF",
    bgTertiary: "#E0E7FF",
    card: "#FFFFFF",
    cardBorder: "rgba(0,0,0,0.06)",
    surface: "#F3F4F6",
    text: "#111827",
    textSecondary: "#6B7280",
    textMuted: "#9CA3AF",
    divider: "rgba(0,0,0,0.06)",
    tabBar: "#FFFFFF",
    input: "#F9FAFB",
    inputBorder: "rgba(99,102,241,0.4)",
    glass: "rgba(255,255,255,0.7)",
  },

  // Gradients
  gradients: {
    primary: ["#6366F1", "#4F46E5"] as string[],
    primaryShift: ["#818CF8", "#6366F1", "#4F46E5"] as string[],
    accent: ["#06B6D4", "#0891B2"] as string[],
    success: ["#10B981", "#059669"] as string[],
    warning: ["#F59E0B", "#D97706"] as string[],
    error: ["#EF4444", "#DC2626"] as string[],
    revenue: ["#6366F1", "#06B6D4"] as string[],
    dark: ["#1C2333", "#111827"] as string[],
    darkCard: ["#161D31", "#0F1629"] as string[],
    sunset: ["#F97316", "#EF4444"] as string[],
    ocean: ["#0EA5E9", "#6366F1"] as string[],
    splash: ["#0A0E1A", "#1C2333", "#0A0E1A"] as string[],
    info: ["#0EA5E9", "#06B6D4"] as string[],
  },
};

export const FONTS = {
  sizes: {
    xs: 11,
    sm: 13,
    base: 15,
    md: 17,
    lg: 20,
    xl: 24,
    xxl: 30,
    "2xl": 30,
    xxxl: 38,
  },
  weights: {
    regular: "400" as const,
    medium: "500" as const,
    semibold: "600" as const,
    bold: "700" as const,
    extrabold: "800" as const,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  round: 999,
};

export const SHADOWS = {
  dark: {
    sm: {
      shadowColor: "#6366F1",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 4,
    },
    md: {
      shadowColor: "#6366F1",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 8,
    },
    lg: {
      shadowColor: "#6366F1",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.25,
      shadowRadius: 24,
      elevation: 12,
    },
  },
  light: {
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.06,
      shadowRadius: 8,
      elevation: 3,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 16,
      elevation: 6,
    },
    lg: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.12,
      shadowRadius: 24,
      elevation: 10,
    },
  },
};

export const getTheme = (mode: "light" | "dark") => ({
  colors: mode === "dark" ? COLORS.dark : COLORS.light,
  shadows: mode === "dark" ? SHADOWS.dark : SHADOWS.light,
  isDark: mode === "dark",
  mode,
});
// Top-level shadow shortcuts (dark-theme defaults for hardcoded-dark screens)
export const SHADOW = SHADOWS.dark;
