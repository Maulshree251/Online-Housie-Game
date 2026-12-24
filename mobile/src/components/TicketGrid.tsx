import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { ThemeColors } from "../theme/colors";
import { Ticket } from "../types/api";

interface TicketGridProps {
  ticket: Ticket;
  markedNumbers: number[];
  announcedNumbers: number[];
  interactive: boolean;
  onPressNumber: (number: number) => void;
}

export function TicketGrid({
  ticket,
  markedNumbers,
  announcedNumbers,
  interactive,
  onPressNumber,
}: TicketGridProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const markedSet = new Set(markedNumbers);
  const announcedSet = new Set(announcedNumbers);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.kicker}>YOUR TAMBOLA TICKET</Text>
          <Text style={styles.subtitle}>
            {markedNumbers.length} / 15 numbers marked
          </Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>3 × 9</Text>
        </View>
      </View>

      <View style={styles.grid}>
        {ticket.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((num, colIndex) => {
              const isEmpty = num === null;
              const isMarked = num !== null && markedSet.has(num);
              const isAnnounced = num !== null && announcedSet.has(num);
              const canTap =
                interactive && num !== null && isAnnounced && !isMarked;

              return (
                <Pressable
                  key={`${rowIndex}-${colIndex}`}
                  disabled={!canTap}
                  onPress={() => num !== null && onPressNumber(num)}
                  style={({ pressed }) => [
                    styles.cell,
                    isEmpty && styles.cellEmpty,
                    !isEmpty && !isMarked && !isAnnounced && styles.cellDefault,
                    !isEmpty && isAnnounced && !isMarked && styles.cellAnnounced,
                    isMarked && styles.cellMarked,
                    pressed && canTap && styles.cellPressed,
                  ]}
                >
                  {num !== null ? (
                    <>
                      <Text
                        style={[
                          styles.cellText,
                          isAnnounced && !isMarked && styles.cellTextAnnounced,
                          isMarked && styles.cellTextMarked,
                        ]}
                      >
                        {num}
                      </Text>
                      {isMarked ? (
                        <Ionicons
                          name="checkmark-circle"
                          size={10}
                          color={colors.inkOnPrimary}
                          style={styles.checkIcon}
                        />
                      ) : null}
                    </>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.surfaceMuted }]} />
          <Text style={styles.legendText}>Waiting</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.electric }]} />
          <Text style={styles.legendText}>Called</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.primary }]} />
          <Text style={styles.legendText}>Marked</Text>
        </View>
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
      borderColor: colors.borderStrong,
      padding: 14,
    },
    headerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },
    kicker: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1,
      color: colors.electric,
    },
    subtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 2,
    },
    badge: {
      backgroundColor: colors.lavenderSoft,
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    badgeText: {
      color: colors.lavender,
      fontSize: 12,
      fontWeight: "700",
    },
    grid: { gap: 6 },
    row: { flexDirection: "row", gap: 5 },
    cell: {
      flex: 1,
      aspectRatio: 0.92,
      borderRadius: 8,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      position: "relative",
    },
    cellEmpty: {
      backgroundColor: colors.bg,
      borderColor: "transparent",
    },
    cellDefault: {
      backgroundColor: colors.surfaceMuted,
      borderColor: colors.border,
    },
    cellAnnounced: {
      backgroundColor: colors.electricSoft,
      borderColor: colors.electric,
    },
    cellMarked: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    cellPressed: { transform: [{ scale: 0.94 }] },
    cellText: {
      fontSize: 13,
      fontWeight: "700",
      color: colors.text,
    },
    cellTextAnnounced: { color: colors.electric },
    cellTextMarked: { color: colors.inkOnPrimary },
    checkIcon: { position: "absolute", top: 2, right: 2 },
    legend: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginTop: 12,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
    dot: { width: 9, height: 9, borderRadius: 5 },
    legendText: { fontSize: 11, color: colors.textSecondary },
  });
