import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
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

type Props = NativeStackScreenProps<any, "VerifyEmail">;

export function VerifyEmailScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const params = (route.params ?? {}) as {
    email?: string;
    devCode?: string;
    verificationSent?: boolean;
  };

  const [email, setEmail] = useState(params.email ?? "");
  const [code, setCode] = useState(params.devCode ?? "");
  const [devCode, setDevCode] = useState<string | null>(
    params.devCode ?? null
  );
  const [info, setInfo] = useState<string | null>(
    params.verificationSent === false
      ? "We could not send the email automatically. Tap resend or use the development code if one is shown."
      : params.verificationSent === true
        ? "We sent a 6-digit verification code to your email."
        : params.email
          ? "Enter the verification code sent to your email, or request a new one."
          : null
  );
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const normalizedEmail = email.trim().toLowerCase();

  const handleVerify = async () => {
    setError(null);
    if (!normalizedEmail || code.trim().length !== 6) {
      setError("Enter your email and the 6-digit verification code.");
      return;
    }

    setVerifying(true);
    try {
      const result = await authApi.verifyEmail({
        email: normalizedEmail,
        code: code.trim(),
      });
      setInfo(result.message);
      navigation.navigate("Login", {
        email: normalizedEmail,
        verified: true,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Email verification failed."
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setError(null);
    if (!normalizedEmail) {
      setError("Enter your email address first.");
      return;
    }

    setResending(true);
    try {
      const result = await authApi.resendVerification(normalizedEmail);
      setInfo(result.message);
      if (result.devVerificationCode) {
        setDevCode(result.devVerificationCode);
        setCode(result.devVerificationCode);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not resend code."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.kicker}>ONE LAST STEP</Text>
        <Text style={styles.title}>Verify Your Email</Text>
        <Text style={styles.subtitle}>
          Enter the 6-digit code we emailed you to activate your account.
        </Text>

        <View style={styles.card}>
          {error ? <Text style={styles.errorBox}>{error}</Text> : null}
          {info ? <Text style={styles.infoBox}>{info}</Text> : null}
          {devCode ? (
            <Text style={styles.devBox}>
              Development mode code: {devCode}
            </Text>
          ) : null}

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

          <Text style={styles.label}>Verification Code</Text>
          <TextInput
            style={[styles.input, styles.codeInput]}
            placeholder="123456"
            placeholderTextColor={colors.textMuted}
            keyboardType="number-pad"
            maxLength={6}
            textContentType="oneTimeCode"
            value={code}
            onChangeText={(value) =>
              setCode(value.replace(/[^0-9]/g, "").slice(0, 6))
            }
          />

          <Pressable
            style={styles.primaryBtn}
            disabled={verifying || resending}
            onPress={() => void handleVerify()}
          >
            {verifying ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Verify Email</Text>
            )}
          </Pressable>

          <Pressable
            style={styles.resendBtn}
            disabled={resending || verifying}
            onPress={() => void handleResend()}
          >
            {resending ? (
              <ActivityIndicator color={colors.electric} size="small" />
            ) : (
              <Text style={styles.resendText}>Resend verification code</Text>
            )}
          </Pressable>
        </View>

        <Pressable
          style={styles.footerLink}
          onPress={() =>
            navigation.navigate("Login", { email: normalizedEmail })
          }
        >
          <Text style={styles.footerText}>
            Already verified?{" "}
            <Text style={styles.footerAccent}>Sign in</Text>
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.bg },
    container: { flexGrow: 1, justifyContent: "center", padding: 22 },
    kicker: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1.2,
      color: colors.electric,
      marginBottom: 6,
    },
    title: { fontSize: 28, fontWeight: "800", color: colors.text },
    subtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 6,
      marginBottom: 18,
      lineHeight: 20,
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
    devBox: {
      backgroundColor: colors.lavenderSoft,
      color: colors.lavender,
      padding: 10,
      borderRadius: 10,
      fontSize: 13,
      fontWeight: "700",
      marginBottom: 12,
    },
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
      paddingVertical: 12,
      color: colors.text,
      fontSize: 15,
    },
    codeInput: {
      fontSize: 22,
      fontWeight: "800",
      letterSpacing: 6,
      textAlign: "center",
    },
    primaryBtn: {
      backgroundColor: colors.electric,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: "center",
      marginTop: 20,
    },
    primaryBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
    resendBtn: {
      alignItems: "center",
      paddingVertical: 12,
      marginTop: 6,
    },
    resendText: {
      color: colors.electric,
      fontSize: 13,
      fontWeight: "700",
    },
    footerLink: { marginTop: 22, alignItems: "center" },
    footerText: { color: colors.textSecondary, fontSize: 14 },
    footerAccent: { color: colors.electric, fontWeight: "700" },
  });
