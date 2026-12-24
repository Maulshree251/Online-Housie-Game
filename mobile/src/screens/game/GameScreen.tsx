import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { Socket } from "socket.io-client";
import { gameApi } from "../../api/gameApi";
import { ClaimConfirmModal } from "../../components/ClaimConfirmModal";
import { ClaimPanel } from "../../components/ClaimPanel";
import { NumberBoard } from "../../components/NumberBoard";
import { TicketGrid } from "../../components/TicketGrid";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { createGameSocket } from "../../socket/gameSocket";
import { getTokens } from "../../storage/tokenStorage";
import { ThemeColors } from "../../theme/colors";
import {
  CurrentGame,
  GameDetails,
  GamePlayer,
  GameSchedule,
  Ticket,
  Winner,
  WinnerType,
} from "../../types/api";
import {
  formatPlayerDisplay,
  formatScheduleLabel,
  getCategoryLabel,
  getNextScheduledSlot,
} from "../../utils/tambolaRules";

export function GameScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [currentGame, setCurrentGame] = useState<CurrentGame | null>(null);
  const [schedule, setSchedule] = useState<GameSchedule | null>(null);
  const [details, setDetails] = useState<GameDetails | null>(null);
  const [players, setPlayers] = useState<GamePlayer[]>([]);
  const [winners, setWinners] = useState<Winner[]>([]);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [markedNumbers, setMarkedNumbers] = useState<number[]>([]);
  const [announcedNumbers, setAnnouncedNumbers] = useState<number[]>([]);

  const [socketConnected, setSocketConnected] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [claimCandidate, setClaimCandidate] = useState<WinnerType | null>(null);
  const [claiming, setClaiming] = useState(false);

  const socketRef = useRef<Socket | null>(null);

  const loadGame = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);

    try {
      const game = await gameApi.getCurrentGame();
      setCurrentGame(game);
      if (game.schedule) {
        setSchedule(game.schedule);
      } else {
        gameApi.getSchedule().then(setSchedule).catch(() => {});
      }

      const [gameDetail, playersRes, winnersRes] = await Promise.all([
        gameApi.getGameById(game.id),
        gameApi.getPlayers(game.id),
        gameApi.getWinners(game.id),
      ]);

      setDetails(gameDetail);
      setPlayers(playersRes.players);
      setWinners(winnersRes.winners);

      try {
        const myTicket = await gameApi.getMyTicket(game.id);
        setTicket(myTicket.ticket);
        setMarkedNumbers(myTicket.markedNumbers);
      } catch {
        setTicket(null);
        setMarkedNumbers([]);
      }
    } catch (err) {
      gameApi.getSchedule().then(setSchedule).catch(() => {});
      setError(
        err instanceof Error ? err.message : "Unable to load current game."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadGame();
  }, [loadGame]);

  useEffect(() => {
    let active = true;

    const connectSocket = async () => {
      if (!currentGame || !ticket) {
        socketRef.current?.disconnect();
        socketRef.current = null;
        setSocketConnected(false);
        return;
      }

      const { accessToken } = await getTokens();
      if (!accessToken || !active) return;

      socketRef.current?.disconnect();
      const socket = createGameSocket(accessToken, currentGame.id, {
        onConnect: () => setSocketConnected(true),
        onDisconnect: () => setSocketConnected(false),
        onGameState: (state) => {
          setAnnouncedNumbers(state.announcedNumbers);
          setWinners(state.winners);
          setCurrentGame((prev) =>
            prev
              ? { ...prev, status: state.status, playerCount: state.playerCount }
              : prev
          );
          setDetails((prev) =>
            prev
              ? {
                  ...prev,
                  status: state.status,
                  currentRound: state.currentRound,
                  playerCount: state.playerCount,
                }
              : prev
          );
        },
        onPlayerChanged: (evt) => {
          setCurrentGame((prev) =>
            prev ? { ...prev, playerCount: evt.playerCount } : prev
          );
          void gameApi
            .getPlayers(evt.gameId)
            .then((res) => setPlayers(res.players))
            .catch(() => undefined);
        },
        onRoundStarted: (evt) => {
          setCurrentGame((prev) =>
            prev ? { ...prev, status: "ACTIVE" } : prev
          );
          setDetails((prev) =>
            prev
              ? { ...prev, status: "ACTIVE", currentRound: evt.round }
              : prev
          );
        },
        onNumberAnnounced: (evt) => {
          void Haptics.selectionAsync().catch(() => undefined);
          setAnnouncedNumbers((prev) =>
            prev.includes(evt.number) ? prev : [...prev, evt.number]
          );
          setDetails((prev) =>
            prev
              ? {
                  ...prev,
                  currentRound: evt.round,
                  numbersAnnouncedThisRound: evt.announcedCount,
                }
              : prev
          );
        },
        onWinnerClaimed: (evt) => {
          setWinners((prev) => {
            if (prev.some((w) => w.type === evt.type)) return prev;
            return [
              ...prev,
              {
                playerId: evt.playerId,
                playerName: evt.playerName,
                type: evt.type,
                wonAt: evt.wonAt,
              },
            ];
          });
          Alert.alert(
            "Winner Announced!",
            `${formatPlayerDisplay(
              evt.playerId,
              evt.playerName,
              user?.id
            )} won ${getCategoryLabel(evt.type)}!`
          );
        },
        onGameCompleted: (evt) => {
          Alert.alert(
            "Full House! Game Completed",
            `${formatPlayerDisplay(
              evt.winner.playerId,
              evt.winner.playerName,
              user?.id
            )} completed Full House. A new game lobby will open automatically.`,
            [{ text: "OK", onPress: () => void loadGame() }]
          );
        },
        onError: (msg) => {
          setError(msg);
        },
      });

      socketRef.current = socket;
    };

    void connectSocket();

    return () => {
      active = false;
      socketRef.current?.disconnect();
      socketRef.current = null;
    };
  }, [currentGame?.id, Boolean(ticket), loadGame, user?.id]);

  const handleJoin = async () => {
    if (!currentGame) return;
    setBusyAction(true);
    try {
      const res = await gameApi.joinGame(currentGame.id);
      setTicket(res.ticket);
      setMarkedNumbers([]);
      await loadGame(true);
    } catch (err) {
      Alert.alert(
        "Unable to Join",
        err instanceof Error ? err.message : "Could not join game."
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleLeave = async () => {
    if (!currentGame) return;
    setBusyAction(true);
    try {
      await gameApi.leaveGame(currentGame.id);
      setTicket(null);
      setMarkedNumbers([]);
      await loadGame(true);
    } catch (err) {
      Alert.alert(
        "Unable to Leave",
        err instanceof Error ? err.message : "Could not leave game."
      );
    } finally {
      setBusyAction(false);
    }
  };

  const handleMarkNumber = async (num: number) => {
    if (!currentGame || currentGame.status !== "ACTIVE") return;
    if (markedNumbers.includes(num)) return;

    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(
      () => undefined
    );
    setMarkedNumbers((prev) => [...prev, num]);

    try {
      await gameApi.markNumber(currentGame.id, num);
    } catch (err) {
      setMarkedNumbers((prev) => prev.filter((n) => n !== num));
      Alert.alert(
        "Cannot Mark Number",
        err instanceof Error ? err.message : "Failed to mark number."
      );
    }
  };

  const handleConfirmClaim = async () => {
    if (!currentGame || !claimCandidate) return;
    setClaiming(true);
    try {
      const res = await gameApi.claimWinner(currentGame.id, claimCandidate);
      void Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success
      ).catch(() => undefined);
      setClaimCandidate(null);
      setWinners((prev) =>
        prev.some((w) => w.type === res.winner.type)
          ? prev
          : [...prev, res.winner]
      );
      if (res.gameStatus === "COMPLETED") {
        await loadGame(true);
      }
    } catch (err) {
      Alert.alert(
        "Verification Failed",
        err instanceof Error ? err.message : "Claim rejected by server."
      );
    } finally {
      setClaiming(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Connecting to TambolaNight...</Text>
      </View>
    );
  }

  const slot = schedule ? getNextScheduledSlot(new Date(), schedule) : null;
  const isParticipant = Boolean(ticket);
  const isActive = currentGame?.status === "ACTIVE";
  const isWaiting = currentGame?.status === "WAITING";
  const latestNumber = announcedNumbers[announcedNumbers.length - 1] ?? null;

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void loadGame(true)}
          tintColor={colors.primary}
        />
      }
    >
      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => void loadGame()}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View
            style={[
              styles.statusPill,
              isActive ? styles.statusLive : styles.statusWait,
            ]}
          >
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isActive ? colors.electric : colors.primary },
              ]}
            />
            <Text
              style={[
                styles.statusLabel,
                { color: isActive ? colors.electric : colors.primary },
              ]}
            >
              {isActive
                ? `LIVE · ROUND ${details?.currentRound ?? 1}`
                : "REGISTRATION OPEN"}
            </Text>
          </View>

          {isParticipant ? (
            <Text style={styles.socketLabel}>
              {socketConnected ? "Live Sync On" : "Syncing..."}
            </Text>
          ) : null}
        </View>

        <Text style={styles.heroTitle}>
          {isActive
            ? latestNumber !== null
              ? `Number Called: ${latestNumber}`
              : "Game is Live!"
            : schedule
              ? `${formatScheduleLabel(schedule)} Family Tambola`
              : "Weekly Family Tambola"}
        </Text>

        <Text style={styles.heroSub}>
          {isActive
            ? `${announcedNumbers.length} of 90 called · ${
                currentGame?.playerCount ?? 0
              } players`
            : `${slot ? `Next game in ${slot.countdownText} · ` : ""}${
                currentGame?.playerCount ?? 0
              }/${currentGame?.maxPlayers ?? 20} joined`}
        </Text>

        {isWaiting && !isParticipant ? (
          <Pressable
            style={styles.primaryBtn}
            disabled={busyAction}
            onPress={handleJoin}
          >
            {busyAction ? (
              <ActivityIndicator color={colors.inkOnPrimary} />
            ) : (
              <>
                <Ionicons
                  name="ticket"
                  size={18}
                  color={colors.inkOnPrimary}
                />
                <Text style={styles.primaryBtnText}>
                  Register & Get My Ticket
                </Text>
              </>
            )}
          </Pressable>
        ) : null}

        {isWaiting && isParticipant ? (
          <Pressable
            style={styles.secondaryBtn}
            disabled={busyAction}
            onPress={handleLeave}
          >
            <Text style={styles.secondaryBtnText}>Leave Lobby</Text>
          </Pressable>
        ) : null}

        {isActive && !isParticipant ? (
          <View style={styles.spectatorNote}>
            <Ionicons
              name="information-circle-outline"
              size={18}
              color={colors.lavender}
            />
            <Text style={styles.spectatorText}>
              Game in progress. Registration reopens after Full House.
            </Text>
          </View>
        ) : null}
      </View>

      {ticket ? (
        <TicketGrid
          ticket={ticket}
          markedNumbers={markedNumbers}
          announcedNumbers={announcedNumbers}
          interactive={isActive}
          onPressNumber={handleMarkNumber}
        />
      ) : null}

      {currentGame ? (
        <ClaimPanel
          ticket={ticket}
          markedNumbers={markedNumbers}
          winners={winners}
          currentUserId={user?.id}
          isParticipant={isParticipant}
          isGameActive={isActive}
          onSelectCategory={setClaimCandidate}
        />
      ) : null}

      {isActive && isParticipant ? (
        <NumberBoard announcedNumbers={announcedNumbers} />
      ) : null}

      <View style={styles.card}>
        <Text style={styles.kicker}>PLAYERS · {players.length}</Text>
        {players.length === 0 ? (
          <Text style={styles.emptyText}>No players yet</Text>
        ) : (
          <View style={styles.playerWrap}>
            {players.map((p) => (
              <View key={p.playerId} style={styles.playerChip}>
                <Text style={styles.playerChipText}>
                  {formatPlayerDisplay(p.playerId, p.playerName, user?.id)}
                  {p.isHost ? " ★" : ""}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <ClaimConfirmModal
        visible={claimCandidate !== null}
        category={claimCandidate}
        ticket={ticket}
        markedNumbers={markedNumbers}
        submitting={claiming}
        onConfirm={handleConfirmClaim}
        onCancel={() => setClaimCandidate(null)}
      />
    </ScrollView>
  );
}

const createStyles = (colors: ThemeColors) =>
  StyleSheet.create({
    flex: { flex: 1, backgroundColor: colors.bg },
    container: { padding: 16, gap: 14, paddingBottom: 32 },
    center: {
      flex: 1,
      backgroundColor: colors.bg,
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
    },
    loadingText: { color: colors.textSecondary, fontSize: 14 },
    errorBanner: {
      backgroundColor: colors.dangerSoft,
      borderRadius: 12,
      padding: 12,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    errorText: { color: colors.danger, fontSize: 13, flex: 1 },
    retryText: { color: colors.electric, fontWeight: "700", marginLeft: 10 },
    heroCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: colors.borderStrong,
      padding: 16,
    },
    heroTop: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 10,
    },
    statusPill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 999,
    },
    statusLive: { backgroundColor: colors.electricSoft },
    statusWait: { backgroundColor: colors.primarySoft },
    statusDot: { width: 7, height: 7, borderRadius: 4 },
    statusLabel: { fontSize: 11, fontWeight: "800", letterSpacing: 0.6 },
    socketLabel: { fontSize: 11, color: colors.emerald, fontWeight: "600" },
    heroTitle: { fontSize: 21, fontWeight: "800", color: colors.text },
    heroSub: {
      fontSize: 13,
      color: colors.textSecondary,
      marginTop: 5,
      lineHeight: 19,
    },
    primaryBtn: {
      backgroundColor: colors.electric,
      borderRadius: 12,
      paddingVertical: 13,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: 14,
    },
    primaryBtnText: {
      color: "#FFFFFF",
      fontWeight: "800",
      fontSize: 14,
    },
    secondaryBtn: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingVertical: 11,
      alignItems: "center",
      marginTop: 14,
    },
    secondaryBtnText: {
      color: colors.textSecondary,
      fontWeight: "700",
      fontSize: 13,
    },
    spectatorNote: {
      flexDirection: "row",
      gap: 8,
      marginTop: 12,
      backgroundColor: colors.lavenderSoft,
      padding: 10,
      borderRadius: 12,
    },
    spectatorText: {
      color: colors.text,
      fontSize: 12,
      flex: 1,
      lineHeight: 17,
    },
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
      marginBottom: 10,
    },
    emptyText: { color: colors.textMuted, fontSize: 13 },
    playerWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
    playerChip: {
      backgroundColor: colors.surfaceElevated,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 11,
      paddingVertical: 6,
      borderRadius: 999,
    },
    playerChipText: { color: colors.text, fontSize: 12, fontWeight: "600" },
  });
