import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";
import { gameApi } from "../../api/gameApi";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { ThemeColors } from "../../theme/colors";
import { GameHistorySummary } from "../../types/api";
import { formatPlayerDisplay, getCategoryLabel } from "../../utils/tambolaRules";

type Props = NativeStackScreenProps<any, "HistoryList">;

export function HistoryScreen({ navigation }: Props) {
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [games, setGames] = useState<GameHistorySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadHistory = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await gameApi.getGameHistory();
      setGames(res.games);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load history.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <FlatList
      style={styles.flex}
      contentContainerStyle={styles.list}
      data={games}
      keyExtractor={(item) => item.id}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void loadHistory(true)}
          tintColor={colors.primary}
        />
      }
      ListHeaderComponent={
        <View style={styles.header}>
          <Text style={styles.kicker}>FAMILY ARCHIVE</Text>
          <Text style={styles.title}>Winners History Book</Text>
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>
      }
      ListEmptyComponent={
        <View style={styles.emptyCard}>
          <Ionicons name="book-outline" size={30} color={colors.primary} />
          <Text style={styles.emptyTitle}>No Completed Games Yet</Text>
          <Text style={styles.emptySub}>
            Once a scheduled game finishes with Full House, all winners appear
            here.
          </Text>
        </View>
      }
      renderItem={({ item }) => {
        const dateLabel = item.completedAt
          ? new Date(item.completedAt).toLocaleDateString(undefined, {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : "Completed";

        return (
          <Pressable
            style={styles.card}
            onPress={() =>
              navigation.navigate("HistoryDetail", { gameId: item.id })
            }
          >
            <View style={styles.cardTop}>
              <Text style={styles.dateText}>{dateLabel}</Text>
              <Text style={styles.metaText}>
                {item.playerCount} players · {item.currentRound} rounds
              </Text>
            </View>

            {item.winners.length === 0 ? (
              <Text style={styles.noWinners}>No prizes recorded</Text>
            ) : (
              <View style={styles.winnersList}>
                {item.winners.map((w, idx) => (
                  <View key={`${w.type}-${idx}`} style={styles.winnerRow}>
                    <Text style={styles.winnerCat}>
                      {getCategoryLabel(w.type)}
                    </Text>
                    <Text style={styles.winnerName}>
                      {formatPlayerDisplay(w.playerId, w.playerName, user?.id)}
                    </Text>
                  </View>
                ))}
              </View>
            )}
          </Pressable>
        );
      }}
    />
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.bg },
    center: {
      flex: 1,
      backgroundColor: colors.bg,
      alignItems: "center",
      justifyContent: "center",
    },
    list: { padding: 16, gap: 12, paddingBottom: 32 },
    header: { marginBottom: 4 },
    kicker: {
      fontSize: 11,
      fontWeight: "700",
      letterSpacing: 1,
      color: colors.lavender,
    },
    title: {
      fontSize: 24,
      fontWeight: "800",
      color: colors.text,
      marginTop: 2,
    },
    errorText: { color: colors.danger, marginTop: 8, fontSize: 13 },
    emptyCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 28,
      alignItems: "center",
      gap: 8,
      marginTop: 12,
    },
    emptyTitle: { color: colors.text, fontSize: 16, fontWeight: "700" },
    emptySub: {
      color: colors.textSecondary,
      fontSize: 13,
      textAlign: "center",
      lineHeight: 19,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 15,
    },
    cardTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },
    dateText: { color: colors.electric, fontWeight: "800", fontSize: 15 },
    metaText: { color: colors.textSecondary, fontSize: 12 },
    noWinners: { color: colors.textMuted, fontSize: 13 },
    winnersList: { gap: 6 },
    winnerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      backgroundColor: colors.surfaceElevated,
      borderRadius: 10,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    winnerCat: {
      color: colors.textSecondary,
      fontSize: 12,
      fontWeight: "600",
    },
    winnerName: { color: colors.text, fontSize: 13, fontWeight: "700" },
  });
