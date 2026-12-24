import React, { useCallback, useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { gameApi } from "../../api/gameApi";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import {
  getPreferredSlotHours,
  setPreferredSlotHours,
} from "../../storage/tokenStorage";
import { ThemeColors } from "../../theme/colors";

type Props = NativeStackScreenProps<any, "SettingsMain">;

export function SettingsScreen({ navigation }: Props) {
  const { user, logout } = useAuth();
  const { mode, colors, setMode } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [isHost, setIsHost] = useState(false);
  const [slotHours, setSlotHours] = useState<1 | 2>(1);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      void getPreferredSlotHours().then((hrs) => {
        if (active) setSlotHours(hrs);
      });
      void gameApi
        .getCurrentGame()
        .then((game) => {
          if (active) {
            setIsHost(Boolean(user?.id && game.hostPlayerId === user.id));
          }
        })
        .catch(() => {
          if (active) setIsHost(false);
        });
      return () => {
        active = false;
      };
    }, [user?.id])
  );

  const handleSlotChange = async (hours: 1 | 2) => {
    setSlotHours(hours);
    await setPreferredSlotHours(hours);
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.kicker}>APPEARANCE</Text>
        <Text style={styles.title}>Theme Mode</Text>
        <View style={styles.optionRow}>
          {(
            [
              { key: "day", label: "Day Mode" },
              { key: "dark", label: "Dark Mode" },
            ] as const
          ).map((opt) => (
            <Pressable
              key={opt.key}
              style={[
                styles.optionBtn,
                mode === opt.key && styles.optionBtnActive,
              ]}
              onPress={() => void setMode(opt.key)}
            >
              <Text
                style={[
                  styles.optionText,
                  mode === opt.key && styles.optionTextActive,
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {isHost ? (
        <View style={styles.card}>
          <Text style={styles.kicker}>HOST CONTROLS</Text>
          <Text style={styles.title}>Live Slot Duration</Text>
          <View style={styles.optionRow}>
            {([1, 2] as const).map((hrs) => (
              <Pressable
                key={hrs}
                style={[
                  styles.optionBtn,
                  slotHours === hrs && styles.optionBtnActive,
                ]}
                onPress={() => void handleSlotChange(hrs)}
              >
                <Text
                  style={[
                    styles.optionText,
                    slotHours === hrs && styles.optionTextActive,
                  ]}
                >
                  {hrs} Hour
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      <View style={styles.card}>
        <Text style={styles.kicker}>SECURITY</Text>
        <Pressable
          style={styles.navRow}
          onPress={() => navigation.navigate("VerifyPassword")}
        >
          <Text style={styles.navRowText}>Change Password</Text>
          <Ionicons
            name="chevron-forward"
            size={18}
            color={colors.textSecondary}
          />
        </Pressable>
      </View>

      <Pressable style={styles.logoutBtn} onPress={() => void logout()}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.bg },
    container: { padding: 16, gap: 14, paddingBottom: 32 },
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
      marginBottom: 6,
    },
    title: { fontSize: 17, fontWeight: "800", color: colors.text },
    optionRow: { flexDirection: "row", gap: 10, marginTop: 12 },
    optionBtn: {
      flex: 1,
      paddingVertical: 11,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surfaceElevated,
      alignItems: "center",
    },
    optionBtnActive: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.electric,
    },
    optionText: {
      color: colors.textSecondary,
      fontWeight: "700",
      fontSize: 13,
    },
    optionTextActive: { color: colors.electric },
    navRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      backgroundColor: colors.surfaceElevated,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      paddingVertical: 13,
      marginTop: 4,
    },
    navRowText: {
      color: colors.text,
      fontWeight: "700",
      fontSize: 14,
    },
    logoutBtn: {
      backgroundColor: colors.dangerSoft,
      borderRadius: 14,
      paddingVertical: 14,
      alignItems: "center",
    },
    logoutText: { color: colors.danger, fontWeight: "800", fontSize: 14 },
  });
