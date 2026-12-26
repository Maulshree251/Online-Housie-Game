import React, { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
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
  const { user, logout, deleteAccount } = useAuth();
  const { mode, colors, setMode } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [isHost, setIsHost] = useState(false);
  const [slotHours, setSlotHours] = useState<1 | 2>(1);
  const [deleting, setDeleting] = useState(false);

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
    }, [user])
  );

  const handleSlotChange = async (hours: 1 | 2) => {
    setSlotHours(hours);
    await setPreferredSlotHours(hours);
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      await deleteAccount();
    } catch (err) {
      Alert.alert(
        "Delete Failed",
        err instanceof Error ? err.message : "Could not delete account."
      );
    } finally {
      setDeleting(false);
    }
  };

  const confirmDeleteAccount = () => {
    Alert.alert(
      "Delete Account?",
      "This permanently deletes your account, active sessions, and verification data. Completed game history will be anonymized. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete Account",
          style: "destructive",
          onPress: () => void handleDeleteAccount(),
        },
      ]
    );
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
        <Text style={styles.kicker}>ACCOUNT</Text>
        <Text style={styles.accountEmail}>{user?.email}</Text>
        <Text style={styles.accountMeta}>
          {user?.emailVerified === false
            ? "Email not verified"
            : "Email verified"}
          {user?.googleLinked ? " · Google linked" : " · Email/password"}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.kicker}>SECURITY</Text>
        {user?.hasPassword === false ? (
          <Text style={styles.securityNote}>
            This account uses Google Sign-In. Password change is not available.
          </Text>
        ) : (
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
        )}
      </View>

      <Pressable
        style={styles.logoutBtn}
        disabled={deleting}
        onPress={() => void logout()}
      >
        <Text style={styles.logoutText}>Sign Out</Text>
      </Pressable>

      <View style={[styles.card, styles.dangerCard]}>
        <Text style={styles.dangerKicker}>DANGER ZONE</Text>
        <Text style={styles.title}>Delete Account</Text>
        <Text style={styles.dangerDescription}>
          Permanently remove your account and sign out of every device.
        </Text>
        <Pressable
          style={styles.deleteBtn}
          disabled={deleting}
          onPress={confirmDeleteAccount}
        >
          {deleting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="trash-outline" size={17} color="#FFFFFF" />
              <Text style={styles.deleteBtnText}>Delete Account</Text>
            </>
          )}
        </Pressable>
      </View>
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
    accountEmail: {
      fontSize: 15,
      fontWeight: "700",
      color: colors.text,
    },
    accountMeta: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 4,
    },
    securityNote: {
      fontSize: 13,
      color: colors.textSecondary,
      lineHeight: 19,
    },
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
      backgroundColor: colors.surfaceElevated,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      paddingVertical: 14,
      alignItems: "center",
    },
    logoutText: { color: colors.text, fontWeight: "800", fontSize: 14 },
    dangerCard: {
      borderColor: colors.danger,
      backgroundColor: colors.dangerSoft,
    },
    dangerKicker: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1,
      color: colors.danger,
      marginBottom: 6,
    },
    dangerDescription: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 6,
      lineHeight: 19,
    },
    deleteBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.danger,
      borderRadius: 12,
      paddingVertical: 13,
      marginTop: 14,
    },
    deleteBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  });
