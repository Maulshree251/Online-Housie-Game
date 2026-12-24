import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { authApi } from "../../api/authApi";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { ThemeColors } from "../../theme/colors";

export function ProfileScreen() {
  const { user, refreshUser } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);

  const openEditModal = () => {
    setName(user?.name ?? "");
    setEditOpen(true);
  };

  const handleSaveName = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert("Invalid Name", "Username cannot be empty.");
      return;
    }
    setSaving(true);
    try {
      await authApi.updateMe({ name: trimmed });
      await refreshUser();
      setEditOpen(false);
      Alert.alert("Saved", "Username updated.");
    } catch (err) {
      Alert.alert(
        "Update Failed",
        err instanceof Error ? err.message : "Could not update username."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.kicker}>PROFILE</Text>
        <Text style={styles.nameText}>{user?.name ?? ""}</Text>
        <Text style={styles.emailText}>{user?.email ?? ""}</Text>

        <Pressable style={styles.primaryBtn} onPress={openEditModal}>
          <Text style={styles.primaryBtnText}>Edit Profile</Text>
        </Pressable>
      </View>

      <Modal visible={editOpen} transparent animationType="fade">
        <View style={styles.backdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.kicker}>EDIT PROFILE</Text>
            <Text style={styles.label}>Username</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Enter username"
              placeholderTextColor={colors.textMuted}
            />

            <View style={styles.modalActions}>
              <Pressable
                style={styles.cancelBtn}
                disabled={saving}
                onPress={() => setEditOpen(false)}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                style={styles.saveBtn}
                disabled={saving}
                onPress={handleSaveName}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.saveText}>Save</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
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
      padding: 18,
    },
    kicker: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1,
      color: colors.lavender,
      marginBottom: 8,
    },
    nameText: {
      fontSize: 22,
      fontWeight: "800",
      color: colors.text,
    },
    emailText: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 4,
    },
    primaryBtn: {
      backgroundColor: colors.electric,
      borderRadius: 12,
      paddingVertical: 13,
      alignItems: "center",
      marginTop: 18,
    },
    primaryBtnText: {
      color: "#FFFFFF",
      fontWeight: "800",
      fontSize: 14,
    },
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(19, 15, 33, 0.72)",
      justifyContent: "center",
      padding: 20,
    },
    modalCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      padding: 18,
    },
    label: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.textSecondary,
      marginTop: 6,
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
    modalActions: {
      flexDirection: "row",
      gap: 10,
      marginTop: 18,
    },
    cancelBtn: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: "center",
    },
    cancelText: { color: colors.textSecondary, fontWeight: "700" },
    saveBtn: {
      flex: 1.3,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: colors.electric,
      alignItems: "center",
    },
    saveText: { color: "#FFFFFF", fontWeight: "800" },
  });
