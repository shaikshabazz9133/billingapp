import React from "react";
import { View, Text, StyleSheet, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
} from "react-native-reanimated";
import { COLORS, FONTS, BORDER_RADIUS, SPACING } from "../../utils/theme";
import { formatCurrencyCompact } from "../../utils/formatters";

const { width } = Dimensions.get("window");
const CHART_HEIGHT = 80;

interface MiniChartProps {
  data: number[];
  gradient?: string[];
  label?: string;
}

export default function MiniChart({
  data,
  gradient = COLORS.gradients.primary,
  label,
}: MiniChartProps) {
  if (!data || data.length === 0) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={[styles.chart, { height: CHART_HEIGHT }]}>
        {data.map((val, i) => {
          const barHeight = ((val - min) / range) * (CHART_HEIGHT - 12) + 12;
          return (
            <BarItem
              key={i}
              height={barHeight}
              maxHeight={CHART_HEIGHT}
              total={data.length}
              gradient={gradient}
              value={val}
              isLast={i === data.length - 1}
            />
          );
        })}
      </View>
      <View style={styles.xAxis}>
        {["M", "T", "W", "T", "F", "S", "S"]
          .slice(0, data.length)
          .map((d, i) => (
            <Text key={i} style={styles.xLabel}>
              {d}
            </Text>
          ))}
      </View>
    </View>
  );
}

function BarItem({
  height,
  maxHeight,
  total,
  gradient,
  value,
  isLast,
}: {
  height: number;
  maxHeight: number;
  total: number;
  gradient: string[];
  value: number;
  isLast: boolean;
}) {
  const anim = useSharedValue(0);

  React.useEffect(() => {
    anim.value = withDelay(100, withTiming(1, { duration: 800 }));
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    height: anim.value * height,
  }));

  return (
    <View
      style={[
        styles.barWrap,
        { flex: 1, height: maxHeight, justifyContent: "flex-end" },
      ]}
    >
      <Animated.View style={[styles.bar, animStyle]}>
        <LinearGradient
          colors={gradient as [string, string]}
          style={{ flex: 1, borderRadius: 4 }}
          start={{ x: 0, y: 1 }}
          end={{ x: 0, y: 0 }}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  label: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.dark.textMuted,
    marginBottom: 4,
  },
  chart: { flexDirection: "row", alignItems: "flex-end", gap: 3 },
  barWrap: { borderRadius: 4 },
  bar: { borderRadius: 4, overflow: "hidden", minHeight: 4 },
  xAxis: { flexDirection: "row", justifyContent: "space-around" },
  xLabel: { fontSize: 9, color: COLORS.dark.textMuted, textAlign: "center" },
});
