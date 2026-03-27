import React, { useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  ViewToken,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  FadeInDown,
} from "react-native-reanimated";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from "../../utils/theme";
import { AuthStackParamList } from "../../navigation/AuthNavigator";
import { useAppStore } from "../../store/useAppStore";

const { width, height } = Dimensions.get("window");
type Nav = StackNavigationProp<AuthStackParamList, "Onboarding">;

const SLIDES = [
  {
    id: "1",
    icon: "document-text" as const,
    iconBg: COLORS.gradients.primary,
    title: "Smart Invoicing",
    subtitle:
      "Create professional GST-compliant invoices in seconds. Add items, calculate taxes, and share instantly.",
  },
  {
    id: "2",
    icon: "bar-chart" as const,
    iconBg: COLORS.gradients.ocean,
    title: "Real-time Analytics",
    subtitle:
      "Track revenue, monitor pending payments, and get insights about your top customers and products.",
  },
  {
    id: "3",
    icon: "people" as const,
    iconBg: COLORS.gradients.success,
    title: "Manage Everything",
    subtitle:
      "Organize customers, products, and payments in one place. Export reports and share invoices effortlessly.",
  },
];

export default function OnboardingScreen() {
  const navigation = useNavigation<Nav>();
  const { completeOnboarding } = useAppStore();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatRef = useRef<FlatList>(null);

  const handleViewable = ({
    viewableItems,
  }: {
    viewableItems: ViewToken[];
  }) => {
    if (viewableItems[0]) setActiveIndex(viewableItems[0].index ?? 0);
  };

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 });

  const goNext = () => {
    if (activeIndex < SLIDES.length - 1) {
      flatRef.current?.scrollToIndex({ index: activeIndex + 1 });
    } else {
      completeOnboarding();
      navigation.replace("Login");
    }
  };

  const skip = () => {
    completeOnboarding();
    navigation.replace("Login");
  };

  return (
    <LinearGradient
      colors={COLORS.gradients.splash as [string, string, string]}
      style={styles.container}
    >
      <StatusBar style="light" />

      {/* Skip */}
      <TouchableOpacity style={styles.skip} onPress={skip}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      {/* Slides */}
      <FlatList
        ref={flatRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onViewableItemsChanged={handleViewable}
        viewabilityConfig={viewConfig.current}
        renderItem={({ item }) => <SlideItem item={item} />}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View
            key={i}
            style={[
              styles.dot,
              i === activeIndex && styles.dotActive,
              {
                backgroundColor:
                  i === activeIndex ? COLORS.primary : "rgba(255,255,255,0.3)",
              },
            ]}
          />
        ))}
      </View>

      {/* Button */}
      <Animated.View style={styles.btnWrap} entering={FadeInDown.springify()}>
        <TouchableOpacity onPress={goNext} activeOpacity={0.85}>
          <LinearGradient
            colors={COLORS.gradients.primary as [string, string]}
            style={styles.nextBtn}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={styles.nextText}>
              {activeIndex === SLIDES.length - 1 ? "Get Started" : "Next"}
            </Text>
            <Ionicons name="arrow-forward" size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </LinearGradient>
  );
}

function SlideItem({ item }: { item: (typeof SLIDES)[0] }) {
  return (
    <View style={styles.slide}>
      <Animated.View
        entering={FadeInDown.delay(200).springify()}
        style={styles.iconWrap}
      >
        <LinearGradient
          colors={item.iconBg as [string, string]}
          style={styles.iconBg}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name={item.icon} size={52} color="#fff" />
        </LinearGradient>
      </Animated.View>
      <Animated.Text
        entering={FadeInDown.delay(300).springify()}
        style={styles.title}
      >
        {item.title}
      </Animated.Text>
      <Animated.Text
        entering={FadeInDown.delay(400).springify()}
        style={styles.subtitle}
      >
        {item.subtitle}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  skip: { position: "absolute", top: 56, right: 24, zIndex: 10, padding: 8 },
  skipText: { color: "rgba(255,255,255,0.6)", fontSize: FONTS.sizes.base },
  slide: {
    width,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: SPACING.xxl,
    paddingTop: 80,
    gap: SPACING.xl,
  },
  iconWrap: { marginBottom: SPACING.md },
  iconBg: {
    width: 120,
    height: 120,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 24,
    elevation: 12,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: FONTS.weights.extrabold,
    color: "#fff",
    textAlign: "center",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: FONTS.sizes.base,
    color: "rgba(255,255,255,0.65)",
    textAlign: "center",
    lineHeight: 24,
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 24,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { width: 24 },
  btnWrap: { paddingHorizontal: SPACING.xxl, paddingBottom: 48 },
  nextBtn: {
    height: 56,
    borderRadius: BORDER_RADIUS.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
  },
  nextText: {
    fontSize: FONTS.sizes.md,
    fontWeight: FONTS.weights.bold,
    color: "#fff",
  },
});
