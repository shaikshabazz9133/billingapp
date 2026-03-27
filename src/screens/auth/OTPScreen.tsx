import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeInDown,
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withSpring,
} from "react-native-reanimated";
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { useAppStore } from "../../store/useAppStore";
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from "../../utils/theme";
import GradientButton from "../../components/common/GradientButton";
import { AuthStackParamList } from "../../navigation/AuthNavigator";

type Nav = StackNavigationProp<AuthStackParamList, "OTP">;
type Route = RouteProp<AuthStackParamList, "OTP">;

const OTP_LENGTH = 6;

export default function OTPScreen() {
  const navigation = useNavigation<Nav>();
  const route = useRoute<Route>();
  const { login } = useAppStore();
  const { mobile } = route.params;

  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(30);
  const inputRefs = useRef<(TextInput | null)[]>(Array(OTP_LENGTH).fill(null));
  const shakeX = useSharedValue(0);

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shakeX.value }],
  }));

  useEffect(() => {
    if (countdown > 0) {
      const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [countdown]);

  useEffect(() => {
    // Focus first input on mount
    setTimeout(() => inputRefs.current[0]?.focus(), 300);
  }, []);

  const handleOTPChange = (text: string, index: number) => {
    if (text.length > 1) {
      // Handle paste
      const digits = text.replace(/\D/g, "").slice(0, OTP_LENGTH).split("");
      const newOtp = [...otp];
      digits.forEach((d, i) => {
        if (index + i < OTP_LENGTH) newOtp[index + i] = d;
      });
      setOtp(newOtp);
      const nextIdx = Math.min(index + digits.length, OTP_LENGTH - 1);
      inputRefs.current[nextIdx]?.focus();
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = text.replace(/\D/g, "");
    setOtp(newOtp);

    if (text && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleBackspace = (index: number) => {
    if (!otp[index] && index > 0) {
      const newOtp = [...otp];
      newOtp[index - 1] = "";
      setOtp(newOtp);
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length !== OTP_LENGTH) {
      shakeX.value = withSequence(
        withTiming(-10, { duration: 60 }),
        withTiming(10, { duration: 60 }),
        withTiming(-8, { duration: 60 }),
        withTiming(8, { duration: 60 }),
        withTiming(0, { duration: 60 }),
      );
      return;
    }

    setLoading(true);
    // Simulate OTP verification
    await new Promise((r) => setTimeout(r, 1500));
    await login(mobile, "");
    setLoading(false);
  };

  const handleResend = () => {
    if (countdown > 0) return;
    setOtp(Array(OTP_LENGTH).fill(""));
    setCountdown(30);
    inputRefs.current[0]?.focus();
    Alert.alert("OTP Sent", `A new OTP has been sent to ${mobile}`);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <LinearGradient
        colors={COLORS.gradients.splash as [string, string, string]}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <View style={styles.inner}>
          {/* Back */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.back}
          >
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>

          {/* Icon */}
          <Animated.View
            entering={FadeInDown.delay(100).springify()}
            style={styles.iconWrap}
          >
            <LinearGradient
              colors={COLORS.gradients.accent as [string, string]}
              style={styles.iconBg}
            >
              <Ionicons name="shield-checkmark" size={42} color="#fff" />
            </LinearGradient>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(200).springify()}
            style={styles.textBlock}
          >
            <Text style={styles.title}>Verify OTP</Text>
            <Text style={styles.subtitle}>
              Enter the 6-digit code sent to{"\n"}
              <Text style={styles.mobile}>{mobile}</Text>
            </Text>
          </Animated.View>

          {/* OTP Inputs */}
          <Animated.View
            entering={FadeInDown.delay(300).springify()}
            style={[styles.otpRow, shakeStyle]}
          >
            {otp.map((digit, i) => (
              <TextInput
                key={i}
                ref={(r) => {
                  inputRefs.current[i] = r;
                }}
                value={digit}
                onChangeText={(t) => handleOTPChange(t, i)}
                onKeyPress={({ nativeEvent }) => {
                  if (nativeEvent.key === "Backspace") handleBackspace(i);
                }}
                keyboardType="numeric"
                maxLength={OTP_LENGTH}
                selectTextOnFocus
                style={[styles.otpInput, digit ? styles.otpInputFilled : {}]}
              />
            ))}
          </Animated.View>

          {/* Resend */}
          <Animated.View
            entering={FadeInDown.delay(400).springify()}
            style={styles.resendRow}
          >
            <Text style={styles.resendLabel}>Didn't receive the code? </Text>
            <TouchableOpacity onPress={handleResend} disabled={countdown > 0}>
              <Text
                style={[
                  styles.resendBtn,
                  countdown > 0 && styles.resendDisabled,
                ]}
              >
                {countdown > 0 ? `Resend in ${countdown}s` : "Resend OTP"}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Demo hint */}
          <Animated.View
            entering={FadeInDown.delay(450).springify()}
            style={styles.hintCard}
          >
            <Ionicons
              name="information-circle-outline"
              size={16}
              color={COLORS.accent}
            />
            <Text style={styles.hintText}>
              Demo: Enter any 6-digit code to proceed
            </Text>
          </Animated.View>

          <GradientButton
            title="Verify & Continue"
            onPress={handleVerify}
            loading={loading}
            size="lg"
            style={{ marginTop: SPACING.lg }}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  inner: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
    paddingTop: 60,
    gap: SPACING.lg,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.1)",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SPACING.sm,
  },
  iconWrap: { alignItems: "center" },
  iconBg: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  textBlock: { alignItems: "center", gap: SPACING.sm },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.bold,
    color: "#fff",
  },
  subtitle: {
    fontSize: FONTS.sizes.base,
    color: "rgba(255,255,255,0.65)",
    textAlign: "center",
    lineHeight: 22,
  },
  mobile: { color: COLORS.accent, fontWeight: FONTS.weights.semibold },
  otpRow: { flexDirection: "row", justifyContent: "center", gap: SPACING.sm },
  otpInput: {
    width: 48,
    height: 56,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 2,
    borderColor: "rgba(99,102,241,0.3)",
    backgroundColor: "rgba(22,29,49,0.8)",
    textAlign: "center",
    fontSize: FONTS.sizes.xl,
    fontWeight: FONTS.weights.bold,
    color: "#fff",
  },
  otpInputFilled: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryGlow,
  },
  resendRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  resendLabel: { color: "rgba(255,255,255,0.5)", fontSize: FONTS.sizes.sm },
  resendBtn: {
    color: COLORS.primaryLight,
    fontSize: FONTS.sizes.sm,
    fontWeight: FONTS.weights.semibold,
  },
  resendDisabled: { color: "rgba(255,255,255,0.3)" },
  hintCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    backgroundColor: "rgba(6,182,212,0.1)",
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    borderColor: "rgba(6,182,212,0.2)",
  },
  hintText: { color: COLORS.accent, fontSize: FONTS.sizes.xs },
});
