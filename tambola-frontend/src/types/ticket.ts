export type TicketCell = number | null;

export type TicketGrid = TicketCell[][];

export interface MyTicketResponse {
    gameId: string;
    playerId: string;
    ticket: TicketGrid;
    markedNumbers: number[];
}

export interface ApiResponse<T> {
    success: boolean;
    data: T;
}