import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { authApi } from "../../api/authApi";
import { gameApi } from "../../api/gameApi";
import { useAuth } from "../../context/AuthContext";
import {
  getPreferredSlotHours,
  setPreferredSlotHours,
} from "../../storage/tokenStorage";
import { colors } from "../../theme/colors";

export function SettingsScreen() {
  const { user, logout } = useAuth();
  const [isHost, setIsHost] = useState(false);
  const [slotHours, setSlotHours] = useState<1 | 2>(1);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPass, setChangingPass] = useState(false);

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

  const handleChangePassword = async () => {
    if (!currentPassword || newPassword.length < 8) {
      Alert.alert(
        "Invalid Password",
        "Enter your current password and a new 8+ character password."
      );
      return;
    }
    setChangingPass(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      Alert.alert("Password Updated", "Please sign in again.");
      await logout();
    } catch (err) {
      Alert.alert(
        "Error",
        err instanceof Error ? err.message : "Could not change password."
      );
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      {isHost ? (
        <View style={styles.card}>
          <Text style={styles.kicker}>HOST CONTROLS</Text>
          <Text style={styles.title}>Live Slot Duration</Text>
          <View style={styles.slotRow}>
            {([1, 2] as const).map((hrs) => (
              <Pressable
                key={hrs}
                style={[
                  styles.slotBtn,
                  slotHours === hrs && styles.slotBtnActive,
                ]}
                onPress={() => void handleSlotChange(hrs)}
              >
                <Text
                  style={[
                    styles.slotText,
                    slotHours === hrs && styles.slotTextActive,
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
        <Text style={styles.label}>Current Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Current password"
          placeholderTextColor={colors.textMuted}
        />

        <Text style={styles.label}>New Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="At least 8 characters"
          placeholderTextColor={colors.textMuted}
        />

        <Pressable
          style={styles.secondaryBtn}
          disabled={changingPass}
          onPress={handleChangePassword}
        >
          {changingPass ? (
            <ActivityIndicator color={colors.gold} />
          ) : (
            <Text style={styles.secondaryBtnText}>Change Password</Text>
          )}
        </Pressable>
      </View>

      <Pressable style={styles.logoutBtn} onPress={() => void logout()}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
    color: colors.gold,
    marginBottom: 6,
  },
  title: { fontSize: 17, fontWeight: "800", color: colors.text },
  slotRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  slotBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
  },
  slotBtnActive: {
    backgroundColor: colors.goldSoft,
    borderColor: colors.gold,
  },
  slotText: { color: colors.textSecondary, fontWeight: "700", fontSize: 13 },
  slotTextActive: { color: colors.gold },
  label: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textSecondary,
    marginTop: 10,
    marginBottom: 6,
  },
  input: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: colors.text,
    fontSize: 14,
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    marginTop: 16,
  },
  secondaryBtnText: { color: colors.gold, fontWeight: "700", fontSize: 14 },
  logoutBtn: {
    backgroundColor: colors.dangerSoft,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
  },
  logoutText: { color: colors.danger, fontWeight: "800", fontSize: 14 },
});
