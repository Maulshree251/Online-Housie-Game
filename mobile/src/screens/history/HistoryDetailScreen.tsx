import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { gameApi } from "../../api/gameApi";
import { NumberBoard } from "../../components/NumberBoard";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { ThemeColors } from "../../theme/colors";
import { GameHistoryDetail } from "../../types/api";
import { formatPlayerDisplay, getCategoryLabel } from "../../utils/tambolaRules";

type Props = NativeStackScreenProps<any, "HistoryDetail">;

export function HistoryDetailScreen({ route }: Props) {
  const { gameId } = route.params as { gameId: string };
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [game, setGame] = useState<GameHistoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await gameApi.getGameHistoryById(gameId);
        setGame(res.game);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to load game details."
        );
      } finally {
        setLoading(false);
      }
    })();
  }, [gameId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error || !game) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || "Game not found."}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.flex} contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.kicker}>GAME SUMMARY</Text>
        <Text style={styles.title}>
          {game.completedAt
            ? new Date(game.completedAt).toLocaleString()
            : "Completed Game"}
        </Text>
        <Text style={styles.meta}>
          {game.playerCount} players · {game.currentRound} rounds ·{" "}
          {game.announcedNumbers.length} numbers called
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.kicker}>WINNERS</Text>
        {game.winners.length === 0 ? (
          <Text style={styles.meta}>No winners recorded for this game.</Text>
        ) : (
          <View style={styles.winnerList}>
            {game.winners.map((w, idx) => (
              <View key={`${w.type}-${idx}`} style={styles.winnerRow}>
                <View>
                  <Text style={styles.winnerCat}>
                    {getCategoryLabel(w.type)}
                  </Text>
                  <Text style={styles.winnerTime}>
                    {new Date(w.wonAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </View>
                <Text style={styles.winnerName}>
                  {formatPlayerDisplay(w.playerId, w.playerName, user?.id)}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <NumberBoard announcedNumbers={game.announcedNumbers} />
    </ScrollView>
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
      padding: 20,
    },
    container: { padding: 16, gap: 14, paddingBottom: 32 },
    errorText: { color: colors.danger, fontSize: 14 },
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
    title: { fontSize: 18, fontWeight: "800", color: colors.text },
    meta: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
    winnerList: { gap: 8, marginTop: 4 },
    winnerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: colors.surfaceElevated,
      borderRadius: 12,
      padding: 12,
    },
    winnerCat: { color: colors.electric, fontSize: 13, fontWeight: "700" },
    winnerTime: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
    winnerName: { color: colors.text, fontSize: 15, fontWeight: "700" },
  });
