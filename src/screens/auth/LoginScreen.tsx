import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { StatusBar } from "expo-status-bar";
import { BlurView } from "expo-blur";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../../store/useAppStore";
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from "../../utils/theme";
import GradientButton from "../../components/common/GradientButton";
import AppTextInput from "../../components/common/AppTextInput";
import { AuthStackParamList } from "../../navigation/AuthNavigator";

type Nav = StackNavigationProp<AuthStackParamList, "Login">;

export default function LoginScreen() {
  const navigation = useNavigation<Nav>();
  const { login, isLoading } = useAppStore();
  const [email, setEmail] = useState("admin@billpro.in");
  const [password, setPassword] = useState("password123");
  const [showPass, setShowPass] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {},
  );

  const validate = () => {
    const e: typeof errors = {};
    if (!email.trim()) e.email = "Email or mobile is required";
    if (!password.trim()) e.password = "Password is required";
    if (password.length < 6) e.password = "Minimum 6 characters";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    const ok = await login(email, password);
    if (!ok) Alert.alert("Login Failed", "Invalid credentials. Try again.");
  };

  const handleOTP = () => {
    if (!email.trim()) {
      setErrors({ email: "Enter mobile number to receive OTP" });
      return;
    }
    navigation.navigate("OTP", { mobile: email });
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* BG Gradient */}
      <LinearGradient
        colors={COLORS.gradients.splash as [string, string, string]}
        style={StyleSheet.absoluteFill}
      />

      {/* Glow */}
      <View style={styles.glow1} />
      <View style={styles.glow2} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <Animated.View
            entering={FadeInDown.delay(100).springify()}
            style={styles.header}
          >
            <LinearGradient
              colors={COLORS.gradients.primary as [string, string]}
              style={styles.logo}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <Text style={styles.logoText}>₹</Text>
            </LinearGradient>
            <Text style={styles.appName}>BillPro</Text>
            <Text style={styles.tagline}>Sign in to your account</Text>
          </Animated.View>

          {/* Card */}
          <Animated.View
            entering={FadeInDown.delay(250).springify()}
            style={styles.card}
          >
            <Text style={styles.cardTitle}>Welcome Back 👋</Text>
            <Text style={styles.cardSubtitle}>
              Enter your credentials to continue
            </Text>

            <View style={styles.form}>
              <AppTextInput
                label="Email / Mobile"
                placeholder="you@example.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                icon="person-outline"
                error={errors.email}
              />
              <AppTextInput
                label="Password"
                placeholder="Your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
                icon="lock-closed-outline"
                rightIcon={showPass ? "eye-off-outline" : "eye-outline"}
                onRightIconPress={() => setShowPass(!showPass)}
                error={errors.password}
              />

              <TouchableOpacity
                style={styles.forgotRow}
                onPress={() =>
                  Alert.alert(
                    "Reset Password",
                    "OTP will be sent to your registered mobile.",
                  )
                }
              >
                <Text style={styles.forgotText}>Forgot Password?</Text>
              </TouchableOpacity>

              <GradientButton
                title="Sign In"
                onPress={handleLogin}
                loading={isLoading}
                size="lg"
                style={{ marginTop: SPACING.sm }}
              />

              <View style={styles.orRow}>
                <View style={styles.orLine} />
                <Text style={styles.orText}>or</Text>
                <View style={styles.orLine} />
              </View>

              <TouchableOpacity style={styles.otpBtn} onPress={handleOTP}>
                <Ionicons
                  name="phone-portrait-outline"
                  size={20}
                  color={COLORS.primary}
                />
                <Text style={styles.otpText}>Sign in with OTP</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Social */}
          <Animated.View
            entering={FadeInDown.delay(400).springify()}
            style={styles.social}
          >
            <Text style={styles.socialLabel}>Or continue with</Text>
            <View style={styles.socialRow}>
              <TouchableOpacity
                style={styles.socialBtn}
                onPress={() => Alert.alert("Google Sign-In", "Coming soon!")}
              >
                <Ionicons name="logo-google" size={20} color="#EA4335" />
                <Text style={styles.socialBtnText}>Google</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  glow1: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(99,102,241,0.15)",
    top: -50,
    left: -50,
  },
  glow2: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(6,182,212,0.12)",
    bottom: 100,
    right: -40,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: SPACING.base,
    paddingBottom: 40,
    paddingTop: 60,
  },
  header: { alignItems: "center", marginBottom: SPACING.xxl, gap: SPACING.sm },
  logo: {
    width: 68,
    height: 68,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 12,
  },
  logoText: { fontSize: 32, color: "#fff", fontWeight: "800" },
  appName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.extrabold,
    color: "#fff",
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: FONTS.sizes.sm,
    color: "rgba(255,255,255,0.55)",
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: "rgba(22,29,49,0.9)",
    borderRadius: BORDER_RADIUS.xxl,
    padding: SPACING.xl,
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.2)",
    gap: SPACING.sm,
  },
  cardTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: "#F9FAFB",
  },
  cardSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: "#9CA3AF",
    marginBottom: SPACING.sm,
  },
  form: { gap: SPACING.base, marginTop: SPACING.sm },
  forgotRow: { alignSelf: "flex-end" },
  forgotText: {
    color: COLORS.primaryLight,
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
  },
  orRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginVertical: 4,
  },
  orLine: { flex: 1, height: 1, backgroundColor: "rgba(255,255,255,0.1)" },
  orText: { color: "#6B7280", fontSize: FONTS.sizes.sm },
  otpBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    height: 52,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1.5,
    borderColor: "rgba(99,102,241,0.4)",
    backgroundColor: "rgba(99,102,241,0.08)",
  },
  otpText: {
    color: COLORS.primaryLight,
    fontSize: FONTS.sizes.base,
    fontWeight: FONTS.weights.semibold,
  },
  social: { marginTop: SPACING.xl, alignItems: "center", gap: SPACING.base },
  socialLabel: { color: "rgba(255,255,255,0.5)", fontSize: FONTS.sizes.sm },
  socialRow: { flexDirection: "row", gap: SPACING.md },
  socialBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: "rgba(255,255,255,0.08)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  socialBtnText: {
    color: "#fff",
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.medium,
  },
});
