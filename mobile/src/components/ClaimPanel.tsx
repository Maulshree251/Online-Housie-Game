import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { ThemeColors } from "../theme/colors";
import { Ticket, Winner, WinnerType } from "../types/api";
import {
  canClaimCategory,
  formatPlayerDisplay,
  WINNER_CATEGORIES,
} from "../utils/tambolaRules";

interface ClaimPanelProps {
  ticket: Ticket | null;
  markedNumbers: number[];
  winners: Winner[];
  currentUserId?: string;
  isParticipant: boolean;
  isGameActive: boolean;
  onSelectCategory: (type: WinnerType) => void;
}

export function ClaimPanel({
  ticket,
  markedNumbers,
  winners,
  currentUserId,
  isParticipant,
  isGameActive,
  onSelectCategory,
}: ClaimPanelProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <View style={styles.card}>
      <Text style={styles.kicker}>PRIZE CATEGORIES</Text>

      <View style={styles.list}>
        {WINNER_CATEGORIES.map((category) => {
          const winner = winners.find((w) => w.type === category.type);
          const check =
            ticket && isParticipant && isGameActive
              ? canClaimCategory(ticket, markedNumbers, category.type, winners)
              : {
                  eligible: false,
                  reason: isGameActive ? "Spectator" : "Not live",
                };

          return (
            <View key={category.type} style={styles.item}>
              <View style={styles.itemLeft}>
                <Text style={styles.itemTitle}>{category.label}</Text>
                <Text style={styles.itemDesc}>
                  {winner
                    ? `Won by ${formatPlayerDisplay(
                        winner.playerId,
                        winner.playerName,
                        currentUserId
                      )}`
                    : category.description}
                </Text>
              </View>

              {winner ? (
                <View style={styles.wonPill}>
                  <Ionicons name="trophy" size={13} color={colors.primary} />
                  <Text style={styles.wonText}>Claimed</Text>
                </View>
              ) : check.eligible ? (
                <Pressable
                  style={styles.claimBtn}
                  onPress={() => onSelectCategory(category.type)}
                >
                  <Text style={styles.claimBtnText}>Verify & Claim</Text>
                </Pressable>
              ) : (
                <View style={styles.lockedPill}>
                  <Text style={styles.lockedText}>{check.reason}</Text>
                </View>
              )}
            </View>
          );
        })}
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
      padding: 16,
    },
    kicker: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1,
      color: colors.lavender,
      marginBottom: 12,
    },
    list: { gap: 10 },
    item: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.surfaceElevated,
      borderRadius: 14,
      padding: 12,
      gap: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    itemLeft: { flex: 1 },
    itemTitle: { fontSize: 14, fontWeight: "700", color: colors.text },
    itemDesc: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
    wonPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: colors.primarySoft,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
    },
    wonText: { color: colors.primary, fontSize: 12, fontWeight: "700" },
    claimBtn: {
      backgroundColor: colors.electric,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
    },
    claimBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
    lockedPill: {
      backgroundColor: colors.bg,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 10,
      maxWidth: 135,
    },
    lockedText: { color: colors.textMuted, fontSize: 11, textAlign: "right" },
  });
