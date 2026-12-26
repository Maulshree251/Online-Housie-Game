import React, { useEffect, useMemo, useState } from "react";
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
import { ApiError } from "../../api/client";
import { GoogleSignInButton } from "../../components/GoogleSignInButton";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { gameApi } from "../../api/gameApi";
import { ThemeColors } from "../../theme/colors";
import { GameSchedule } from "../../types/api";
import { formatScheduleLabel } from "../../utils/tambolaRules";

type Props = NativeStackScreenProps<any, "Login">;

export function LoginScreen({ navigation, route }: Props) {
  const { login } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const routeParams = (route.params ?? {}) as {
    email?: string;
    verified?: boolean;
  };

  const [email, setEmail] = useState(routeParams.email ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    routeParams.verified ? "Email verified! Sign in to continue." : null
  );
  const [loading, setLoading] = useState(false);
  const [schedule, setSchedule] = useState<GameSchedule | null>(null);

  useEffect(() => {
    let active = true;
    gameApi
      .getSchedule()
      .then((data) => {
        if (active) setSchedule(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async () => {
    setError(null);
    setInfo(null);
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setLoading(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        navigation.navigate("VerifyEmail", {
          email: email.trim().toLowerCase(),
        });
        return;
      }
      setError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setLoading(false);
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
        <View style={styles.brandBox}>
          <Text style={styles.brandTag}>
            {schedule
              ? `${formatScheduleLabel(schedule).toUpperCase()} FAMILY GAME`
              : "WEEKLY FAMILY GAME"}
          </Text>
          <Text style={styles.title}>TambolaNight</Text>
          <Text style={styles.subtitle}>
            Sign in to grab your ticket, play live, and celebrate winners.
          </Text>
        </View>

        <View style={styles.card}>
          {info ? <Text style={styles.infoBox}>{info}</Text> : null}
          {error ? <Text style={styles.errorBox}>{error}</Text> : null}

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

          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Your password"
            placeholderTextColor={colors.textMuted}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />

          <Pressable
            style={styles.primaryBtn}
            disabled={loading}
            onPress={handleLogin}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryBtnText}>Sign In</Text>
            )}
          </Pressable>

          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <GoogleSignInButton
            disabled={loading}
            onError={(message) => {
              setInfo(null);
              setError(message);
            }}
          />

          <Pressable
            style={styles.linkBtn}
            onPress={() => navigation.navigate("ForgotPassword")}
          >
            <Text style={styles.linkText}>Forgot password?</Text>
          </Pressable>
        </View>

        <Pressable
          style={styles.footerLink}
          onPress={() => navigation.navigate("Register")}
        >
          <Text style={styles.footerText}>
            New to TambolaNight?{" "}
            <Text style={styles.footerAccent}>Create an account</Text>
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
    brandBox: { marginBottom: 24 },
    brandTag: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1.2,
      color: colors.electric,
      marginBottom: 6,
    },
    title: { fontSize: 34, fontWeight: "800", color: colors.text },
    subtitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 6,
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
    dividerRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginTop: 18,
    },
    dividerLine: {
      flex: 1,
      height: 1,
      backgroundColor: colors.border,
    },
    dividerText: {
      color: colors.textMuted,
      fontSize: 12,
      fontWeight: "700",
    },
    linkBtn: { alignItems: "center", marginTop: 14 },
    linkText: { color: colors.textSecondary, fontSize: 13 },
    footerLink: { marginTop: 22, alignItems: "center" },
    footerText: { color: colors.textSecondary, fontSize: 14 },
    footerAccent: { color: colors.electric, fontWeight: "700" },
  });
