
import { useCallback, useEffect, useState } from "react";
import { gameApi } from "../services/api/gameApi";
import type { CurrentGame } from "../../../src/models/game";

export function useCurrentGame() {
    const [game, setGame] = useState<CurrentGame | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchCurrentGame = useCallback(async () => {
        setIsLoading(true);
        setError(null);

        try {
            const response = await gameApi.getCurrentGame();
            setGame(response.data);
        } catch (err: any) {
            setGame(null);

            const message =
                err.response?.data?.error?.message ||
                "Unable to fetch the current game.";

            setError(message);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchCurrentGame();
    }, [fetchCurrentGame]);

    return {
        game,
        isLoading,
        error,
        refetchGame: fetchCurrentGame,
    };
}
