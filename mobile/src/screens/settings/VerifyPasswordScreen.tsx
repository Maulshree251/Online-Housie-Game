import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { authApi } from "../../api/authApi";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { ThemeColors } from "../../theme/colors";

type Props = NativeStackScreenProps<any, "VerifyPassword">;

export function VerifyPasswordScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [currentPassword, setCurrentPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const handleContinue = async () => {
    setError(null);
    if (!currentPassword) {
      setError("Enter your current password.");
      return;
    }
    if (!user?.email) {
      setError("Unable to verify account.");
      return;
    }

    setChecking(true);
    try {
      await authApi.verifyPassword(user.email, currentPassword);
      navigation.navigate("NewPassword", { currentPassword });
    } catch {
      setError("Current password is incorrect.");
    } finally {
      setChecking(false);
    }
  };

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.card}>
        <Text style={styles.kicker}>STEP 1 OF 2</Text>
        <Text style={styles.title}>Enter Current Password</Text>

        {error ? <Text style={styles.errorBox}>{error}</Text> : null}

        <Text style={styles.label}>Current Password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Current password"
          placeholderTextColor={colors.textMuted}
        />

        <Pressable
          style={styles.primaryBtn}
          disabled={checking}
          onPress={handleContinue}
        >
          {checking ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryBtnText}>Continue</Text>
          )}
        </Pressable>
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.bg },
    container: { padding: 16, paddingBottom: 32 },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 18,
    },
    kicker: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1,
      color: colors.lavender,
      marginBottom: 4,
    },
    title: {
      fontSize: 20,
      fontWeight: "800",
      color: colors.text,
      marginBottom: 12,
    },
    errorBox: {
      backgroundColor: colors.dangerSoft,
      color: colors.danger,
      padding: 10,
      borderRadius: 10,
      fontSize: 13,
      marginBottom: 12,
    },
    label: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textSecondary,
      marginBottom: 6,
    },
    input: {
      backgroundColor: colors.bg,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      color: colors.text,
      fontSize: 14,
    },
    primaryBtn: {
      backgroundColor: colors.electric,
      borderRadius: 12,
      paddingVertical: 13,
      alignItems: "center",
      marginTop: 18,
    },
    primaryBtnText: { color: "#FFFFFF", fontWeight: "800", fontSize: 14 },
  });
