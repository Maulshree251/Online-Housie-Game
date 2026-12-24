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
import { useTheme } from "../../context/ThemeContext";
import { ThemeColors } from "../../theme/colors";

type Props = NativeStackScreenProps<any, "ForgotPassword">;

export function ForgotPasswordScreen({ navigation }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [email, setEmail] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "reset">("request");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRequest = async () => {
    setError(null);
    setMessage(null);
    if (!email.trim()) {
      setError("Enter your registered email.");
      return;
    }
    setLoading(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setResetToken(res.resetToken);
      setStep("reset");
      setMessage("Reset token generated. Choose a new password below.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setError(null);
    if (!resetToken.trim() || newPassword.length < 8) {
      setError("Reset token and 8+ character new password are required.");
      return;
    }
    setLoading(true);
    try {
      await authApi.resetPassword({
        resetToken: resetToken.trim(),
        newPassword,
      });
      navigation.goBack();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Password reset failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Reset Password</Text>
      <Text style={styles.subtitle}>
        Recover access to your TambolaNight account.
      </Text>

      <View style={styles.card}>
        {error ? <Text style={styles.errorBox}>{error}</Text> : null}
        {message ? <Text style={styles.infoBox}>{message}</Text> : null}

        {step === "request" ? (
          <>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="family@example.com"
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <Pressable
              style={styles.primaryBtn}
              disabled={loading}
              onPress={handleRequest}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Get Reset Token</Text>
              )}
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.label}>Reset Token</Text>
            <TextInput
              style={styles.input}
              value={resetToken}
              onChangeText={setResetToken}
              placeholderTextColor={colors.textMuted}
            />

            <Text style={styles.label}>New Password</Text>
            <TextInput
              style={styles.input}
              secureTextEntry
              placeholder="At least 8 characters"
              placeholderTextColor={colors.textMuted}
              value={newPassword}
              onChangeText={setNewPassword}
            />

            <Pressable
              style={styles.primaryBtn}
              disabled={loading}
              onPress={handleReset}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryBtnText}>Update Password</Text>
              )}
            </Pressable>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.bg },
    container: { flexGrow: 1, justifyContent: "center", padding: 22 },
    title: { fontSize: 26, fontWeight: "800", color: colors.text },
    subtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 6,
      marginBottom: 20,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 18,
    },
    errorBox: {
      backgroundColor: colors.dangerSoft,
      color: colors.danger,
      padding: 10,
      borderRadius: 10,
      fontSize: 13,
      marginBottom: 12,
    },
    infoBox: {
      backgroundColor: colors.emeraldSoft,
      color: colors.emerald,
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
      marginTop: 10,
    },
    input: {
      backgroundColor: colors.bg,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      color: colors.text,
      fontSize: 15,
    },
    primaryBtn: {
      backgroundColor: colors.electric,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: "center",
      marginTop: 20,
    },
    primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  });
