import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  Pressable,
  StyleSheet,
  Text,
} from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { Ionicons } from "@expo/vector-icons";
import {
  GOOGLE_ANDROID_CLIENT_ID,
  GOOGLE_AUTH_SCHEME,
  GOOGLE_IOS_CLIENT_ID,
  GOOGLE_WEB_CLIENT_ID,
} from "../config/env";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { ThemeColors } from "../theme/colors";

WebBrowser.maybeCompleteAuthSession();

function isGoogleConfigured(): boolean {
  if (Platform.OS === "android") {
    return Boolean(GOOGLE_ANDROID_CLIENT_ID || GOOGLE_WEB_CLIENT_ID);
  }
  if (Platform.OS === "ios") {
    return Boolean(GOOGLE_IOS_CLIENT_ID || GOOGLE_WEB_CLIENT_ID);
  }
  return Boolean(GOOGLE_WEB_CLIENT_ID);
}

interface GoogleSignInButtonProps {
  label?: string;
  disabled?: boolean;
  onError?: (message: string) => void;
}

export function GoogleSignInButton({
  label = "Continue with Google",
  disabled = false,
  onError,
}: GoogleSignInButtonProps) {
  if (!isGoogleConfigured()) {
    return (
      <UnconfiguredGoogleButton
        label={label}
        disabled={disabled}
        onError={onError}
      />
    );
  }

  return (
    <ConfiguredGoogleButton
      label={label}
      disabled={disabled}
      onError={onError}
    />
  );
}

function ConfiguredGoogleButton({
  label,
  disabled,
  onError,
}: Required<Pick<GoogleSignInButtonProps, "label" | "disabled">> &
  Pick<GoogleSignInButtonProps, "onError">) {
  const { googleLogin } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [loading, setLoading] = useState(false);
  const handledResponseRef = useRef<unknown>(null);

  const [request, response, promptAsync] = Google.useIdTokenAuthRequest(
    {
      clientId: GOOGLE_WEB_CLIENT_ID || undefined,
      webClientId: GOOGLE_WEB_CLIENT_ID || undefined,
      androidClientId: GOOGLE_ANDROID_CLIENT_ID || undefined,
      iosClientId: GOOGLE_IOS_CLIENT_ID || undefined,
      selectAccount: true,
    },
    { scheme: GOOGLE_AUTH_SCHEME }
  );

  useEffect(() => {
    if (!response || handledResponseRef.current === response) {
      return;
    }

    handledResponseRef.current = response;

    if (response.type === "error") {
      const message =
        response.error?.message || "Google sign-in failed.";

      Promise.resolve().then(() => {
        setLoading(false);
        onError?.(message);
      });
      return;
    }

    if (response.type !== "success") {
      Promise.resolve().then(() => setLoading(false));
      return;
    }

    const idToken =
      response.params?.id_token || response.authentication?.idToken;

    if (!idToken) {
      Promise.resolve().then(() => {
        setLoading(false);
        onError?.(
          "Google did not return an ID token. Please try again."
        );
      });
      return;
    }

    googleLogin(idToken)
      .then(() => {
        setLoading(false);
      })
      .catch((err) => {
        setLoading(false);
        onError?.(
          err instanceof Error ? err.message : "Google sign-in failed."
        );
      });
  }, [response, googleLogin, onError]);

  const handlePress = async () => {
    if (!request || loading || disabled) {
      return;
    }

    setLoading(true);
    try {
      const result = await promptAsync();

      if (result.type !== "success") {
        setLoading(false);
      }
    } catch (err) {
      setLoading(false);
      onError?.(
        err instanceof Error ? err.message : "Google sign-in failed."
      );
    }
  };

  return (
    <Pressable
      style={[
        styles.button,
        (disabled || loading || !request) && styles.buttonDisabled,
      ]}
      disabled={disabled || loading || !request}
      onPress={() => void handlePress()}
    >
      {loading ? (
        <ActivityIndicator color={colors.text} />
      ) : (
        <>
          <Ionicons name="logo-google" size={18} color={colors.text} />
          <Text style={styles.label}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

function UnconfiguredGoogleButton({
  label,
  disabled,
  onError,
}: Required<Pick<GoogleSignInButtonProps, "label" | "disabled">> &
  Pick<GoogleSignInButtonProps, "onError">) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Pressable
      style={[styles.button, disabled && styles.buttonDisabled]}
      disabled={disabled}
      onPress={() =>
        onError?.(
          "Google sign-in is not configured. Add EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID (and platform client IDs) to the mobile environment."
        )
      }
    >
      <Ionicons name="logo-google" size={18} color={colors.text} />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    button: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingVertical: 13,
      marginTop: 12,
      minHeight: 48,
    },
    buttonDisabled: { opacity: 0.55 },
    label: {
      color: colors.text,
      fontSize: 14,
      fontWeight: "800",
    },
  });
