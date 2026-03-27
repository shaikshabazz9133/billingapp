import React from "react";
import { View, StyleSheet, Animated as RNAnimated } from "react-native";
import { useAppStore } from "../../store/useAppStore";
import { COLORS, BORDER_RADIUS } from "../../utils/theme";

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: object;
}

export function SkeletonBox({
  width = "100%",
  height = 16,
  borderRadius = BORDER_RADIUS.sm,
  style,
}: SkeletonProps) {
  const { settings } = useAppStore();
  const isDark = settings.theme === "dark";
  const baseColor = isDark ? "#1E2940" : "#E5E7EB";
  const shimmerColor = isDark ? "#2A3A55" : "#F3F4F6";

  const animVal = React.useRef(new RNAnimated.Value(0)).current;

  React.useEffect(() => {
    const anim = RNAnimated.loop(
      RNAnimated.sequence([
        RNAnimated.timing(animVal, {
          toValue: 1,
          duration: 900,
          useNativeDriver: true,
        }),
        RNAnimated.timing(animVal, {
          toValue: 0,
          duration: 900,
          useNativeDriver: true,
        }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [animVal]);

  const opacity = animVal.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 0.4],
  });

  return (
    <RNAnimated.View
      style={[
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: baseColor,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function SkeletonCard() {
  const { settings } = useAppStore();
  const isDark = settings.theme === "dark";
  const theme = isDark ? COLORS.dark : COLORS.light;

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.card, borderColor: theme.cardBorder },
      ]}
    >
      <View style={styles.row}>
        <SkeletonBox width={44} height={44} borderRadius={22} />
        <View style={styles.info}>
          <SkeletonBox width="60%" height={14} />
          <SkeletonBox width="40%" height={11} style={{ marginTop: 6 }} />
        </View>
        <SkeletonBox width={60} height={24} borderRadius={12} />
      </View>
      <View style={{ marginTop: 12, gap: 6 }}>
        <SkeletonBox width="100%" height={10} />
        <SkeletonBox width="70%" height={10} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: BORDER_RADIUS.xl,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
  },
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  info: { flex: 1, gap: 6 },
});
