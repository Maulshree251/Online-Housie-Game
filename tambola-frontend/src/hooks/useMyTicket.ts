import { useCallback, useEffect, useState } from "react";
import { gameApi } from "../services/api/gameApi";
import type { MyTicketResponse } from "../types/ticket";

export function useMyTicket(gameId: string | null) {
    const [ticket, setTicket] = useState<MyTicketResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchMyTicket = useCallback(async () => {
        if (!gameId) {
            setTicket(null);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const response = await gameApi.getMyTicket(gameId);
            setTicket(response.data);
        } catch (err: any) {
            setTicket(null);

            const message =
                err.response?.data?.error?.message ||
                "Unable to fetch your ticket.";

            setError(message);
        } finally {
            setIsLoading(false);
        }
    }, [gameId]);

    useEffect(() => {
        fetchMyTicket();
    }, [fetchMyTicket]);

    return {
        ticket,
        isLoading,
        error,
        refetchTicket: fetchMyTicket,
    };
}