import React, { useEffect } from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  Easing,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { StatusBar } from "expo-status-bar";
import { COLORS, FONTS } from "../../utils/theme";
import { AuthStackParamList } from "../../navigation/AuthNavigator";

const { width, height } = Dimensions.get("window");
type Nav = StackNavigationProp<AuthStackParamList, "Splash">;

export default function SplashScreen() {
  const navigation = useNavigation<Nav>();
  const logoScale = useSharedValue(0.3);
  const logoOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleY = useSharedValue(20);
  const ring1Scale = useSharedValue(0);
  const ring2Scale = useSharedValue(0);
  const ring1Opacity = useSharedValue(0.6);
  const ring2Opacity = useSharedValue(0.4);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: logoScale.value }],
    opacity: logoOpacity.value,
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{ translateY: titleY.value }],
  }));

  const ring1Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring1Scale.value }],
    opacity: ring1Opacity.value,
  }));

  const ring2Style = useAnimatedStyle(() => ({
    transform: [{ scale: ring2Scale.value }],
    opacity: ring2Opacity.value,
  }));

  useEffect(() => {
    // Rings
    ring1Scale.value = withTiming(1, {
      duration: 1200,
      easing: Easing.out(Easing.exp),
    });
    ring2Scale.value = withDelay(
      300,
      withTiming(1, { duration: 1200, easing: Easing.out(Easing.exp) }),
    );

    // Logo
    logoOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    logoScale.value = withDelay(
      400,
      withSpring(1, { damping: 10, stiffness: 120 }),
    );

    // Title
    titleOpacity.value = withDelay(800, withTiming(1, { duration: 600 }));
    titleY.value = withDelay(800, withSpring(0, { damping: 15 }));

    // Navigate after delay
    const t = setTimeout(() => {
      navigation.replace("Onboarding");
    }, 2800);

    return () => clearTimeout(t);
  }, []);

  return (
    <LinearGradient
      colors={COLORS.gradients.splash as [string, string, string]}
      style={styles.container}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    >
      <StatusBar style="light" />

      {/* Animated rings */}
      <Animated.View style={[styles.ring, styles.ring1, ring1Style]} />
      <Animated.View style={[styles.ring, styles.ring2, ring2Style]} />

      {/* Logo */}
      <Animated.View style={[styles.logoWrap, logoStyle]}>
        <LinearGradient
          colors={COLORS.gradients.primary as [string, string]}
          style={styles.logoBg}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Text style={styles.logoIcon}>₹</Text>
        </LinearGradient>
      </Animated.View>

      {/* Title */}
      <Animated.View style={[styles.titleArea, titleStyle]}>
        <Text style={styles.appName}>BillPro</Text>
        <Text style={styles.tagline}>Smart Billing & Invoicing</Text>
      </Animated.View>

      {/* Bottom */}
      <View style={styles.bottom}>
        <Text style={styles.version}>v1.0.0</Text>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: "center", justifyContent: "center" },
  ring: {
    position: "absolute",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "rgba(99,102,241,0.25)",
  },
  ring1: {
    width: 260,
    height: 260,
  },
  ring2: {
    width: 360,
    height: 360,
  },
  logoWrap: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 28,
  },
  logoBg: {
    width: 96,
    height: 96,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 16,
  },
  logoIcon: { fontSize: 44, color: "#fff", fontWeight: "800" },
  titleArea: { alignItems: "center", gap: 8 },
  appName: {
    fontSize: FONTS.sizes.xxxl,
    fontWeight: FONTS.weights.extrabold,
    color: "#fff",
    letterSpacing: -1,
  },
  tagline: {
    fontSize: FONTS.sizes.base,
    color: "rgba(255,255,255,0.6)",
    letterSpacing: 0.5,
  },
  bottom: { position: "absolute", bottom: 48 },
  version: { color: "rgba(255,255,255,0.3)", fontSize: FONTS.sizes.xs },
});
