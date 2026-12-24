import React, { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../context/ThemeContext";
import { ThemeColors } from "../theme/colors";

interface NumberBoardProps {
  announcedNumbers: number[];
}

export function NumberBoard({ announcedNumbers }: NumberBoardProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const announcedSet = useMemo(
    () => new Set(announcedNumbers),
    [announcedNumbers]
  );
  const latest = announcedNumbers[announcedNumbers.length - 1] ?? null;

  const rows = useMemo(
    () =>
      Array.from({ length: 9 }, (_, r) =>
        Array.from({ length: 10 }, (_, c) => r * 10 + c + 1)
      ),
    []
  );

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.kicker}>LIVE BOARD</Text>
          <Text style={styles.subtitle}>
            {announcedNumbers.length} called · {90 - announcedNumbers.length}{" "}
            left
          </Text>
        </View>
        {latest !== null ? (
          <View style={styles.latestBadge}>
            <Text style={styles.latestLabel}>LAST</Text>
            <Text style={styles.latestValue}>{latest}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.grid}>
        {rows.map((row, rIdx) => (
          <View key={rIdx} style={styles.row}>
            {row.map((num) => {
              const called = announcedSet.has(num);
              const isLatest = num === latest;
              return (
                <View
                  key={num}
                  style={[
                    styles.cell,
                    called && styles.cellCalled,
                    isLatest && styles.cellLatest,
                  ]}
                >
                  <Text
                    style={[
                      styles.cellText,
                      called && styles.cellTextCalled,
                      isLatest && styles.cellTextLatest,
                    ]}
                  >
                    {num}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 14,
    },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },
    kicker: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1,
      color: colors.lavender,
    },
    subtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },
    latestBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      backgroundColor: colors.electric,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    latestLabel: {
      fontSize: 10,
      fontWeight: "800",
      color: "#FFFFFF",
    },
    latestValue: {
      fontSize: 15,
      fontWeight: "800",
      color: "#FFFFFF",
    },
    grid: { gap: 4 },
    row: { flexDirection: "row", gap: 4 },
    cell: {
      flex: 1,
      aspectRatio: 1,
      borderRadius: 6,
      backgroundColor: colors.bg,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    cellCalled: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
    },
    cellLatest: {
      backgroundColor: colors.electric,
      borderColor: colors.electric,
    },
    cellText: {
      fontSize: 11,
      fontWeight: "600",
      color: colors.textMuted,
    },
    cellTextCalled: {
      color: colors.text,
      fontWeight: "800",
    },
    cellTextLatest: {
      color: "#FFFFFF",
    },
  });
