import React, { useMemo } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "../context/ThemeContext";
import { ThemeColors } from "../theme/colors";
import { Ticket, WinnerType } from "../types/api";
import { getCategoryLabel, getQualifyingNumbers } from "../utils/tambolaRules";

interface ClaimConfirmModalProps {
  visible: boolean;
  category: WinnerType | null;
  ticket: Ticket | null;
  markedNumbers: number[];
  submitting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ClaimConfirmModal({
  visible,
  category,
  ticket,
  markedNumbers,
  submitting,
  onConfirm,
  onCancel,
}: ClaimConfirmModalProps) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  if (!category || !ticket) return null;

  const qualifying = getQualifyingNumbers(ticket, markedNumbers, category);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.iconWrap}>
            <Ionicons
              name="shield-checkmark"
              size={28}
              color={colors.electric}
            />
          </View>

          <Text style={styles.title}>Verify Ticket Before Claim</Text>
          <Text style={styles.subtitle}>
            Confirming your{" "}
            <Text style={styles.highlight}>{getCategoryLabel(category)}</Text>{" "}
            numbers against the server board:
          </Text>

          <View style={styles.numbersBox}>
            {qualifying.map((num) => (
              <View key={num} style={styles.chip}>
                <Text style={styles.chipText}>{num}</Text>
              </View>
            ))}
          </View>

          {category === "FULL_HOUSE" ? (
            <Text style={styles.warningText}>
              Claiming Full House announces the final winner and ends this
              game.
            </Text>
          ) : null}

          <View style={styles.actions}>
            <Pressable
              disabled={submitting}
              style={styles.cancelBtn}
              onPress={onCancel}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>

            <Pressable
              disabled={submitting}
              style={styles.confirmBtn}
              onPress={onConfirm}
            >
              {submitting ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.confirmText}>Confirm & Claim</Text>
              )}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(19, 15, 33, 0.72)",
      justifyContent: "center",
      padding: 20,
    },
    sheet: {
      backgroundColor: colors.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      padding: 20,
      alignItems: "center",
    },
    iconWrap: {
      width: 54,
      height: 54,
      borderRadius: 27,
      backgroundColor: colors.electricSoft,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
    },
    title: { fontSize: 18, fontWeight: "800", color: colors.text },
    subtitle: {
      fontSize: 13,
      color: colors.textSecondary,
      textAlign: "center",
      marginTop: 6,
      lineHeight: 19,
    },
    highlight: { color: colors.electric, fontWeight: "700" },
    numbersBox: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      gap: 8,
      marginVertical: 16,
    },
    chip: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    chipText: {
      color: colors.inkOnPrimary,
      fontWeight: "800",
      fontSize: 14,
    },
    warningText: {
      fontSize: 12,
      color: colors.emerald,
      textAlign: "center",
      marginBottom: 14,
    },
    actions: { flexDirection: "row", gap: 10, width: "100%" },
    cancelBtn: {
      flex: 1,
      paddingVertical: 13,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },
    cancelText: { color: colors.textSecondary, fontWeight: "700" },
    confirmBtn: {
      flex: 1.4,
      paddingVertical: 13,
      borderRadius: 12,
      backgroundColor: colors.electric,
      alignItems: "center",
    },
    confirmText: { color: "#FFFFFF", fontWeight: "800" },
  });
