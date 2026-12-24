import { GameManager } from "./gameManager";
import { AnnouncementEngine } from "./announcementEngine";
import {
    GameScheduleConfig,
} from "../config/gameSchedule";
import { RealtimeService } from "../realtime/realtimeService";
import { RealtimeEvent } from "../realtime/realtimeEvents";

const DEFAULT_GRACE_WINDOW_SECONDS = 300;
const DEFAULT_TIME_ZONE = "Asia/Kolkata";

interface ScheduleDateParts {
    year: number;
    month: number;
    day: number;
    dayOfWeek: number;
    hour: number;
    minute: number;
    second: number;
}

export class GameScheduler {
    private gameManager: GameManager;
    private announcementEngine: AnnouncementEngine;
    private config: GameScheduleConfig;

    private interval: NodeJS.Timeout | null = null;
    private lastScheduleKey: string | null = null;
    private currentExecution: Promise<void> | null = null;

    private nowProvider: () => Date;
    private readonly graceWindowSeconds: number;
    private readonly formatter: Intl.DateTimeFormat;

    constructor(
        gameManager: GameManager,
        announcementEngine: AnnouncementEngine,
        config: GameScheduleConfig,
        private realtimeService: RealtimeService,
        nowProvider: () => Date = () => new Date(),
        graceWindowSeconds: number = DEFAULT_GRACE_WINDOW_SECONDS,
        timeZone: string = DEFAULT_TIME_ZONE
    ) {
        this.gameManager = gameManager;
        this.announcementEngine = announcementEngine;
        this.config = config;
        this.nowProvider = nowProvider;
        this.graceWindowSeconds = graceWindowSeconds;
        this.formatter = new Intl.DateTimeFormat("en-US", {
            timeZone,
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hourCycle: "h23",
        });
    }

    private getScheduleDateParts(date: Date): ScheduleDateParts {
        const values: Record<string, number> = {};

        for (const part of this.formatter.formatToParts(date)) {
            if (part.type !== "literal") {
                values[part.type] = Number(part.value);
            }
        }

        const year = values.year ?? 0;
        const month = values.month ?? 1;
        const day = values.day ?? 1;

        return {
            year,
            month,
            day,
            dayOfWeek: new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
            hour: values.hour ?? 0,
            minute: values.minute ?? 0,
            second: values.second ?? 0,
        };
    }

    public start(): void {
        if (this.interval) {
            return;
        }

        this.currentExecution = this.checkSchedule();

        void this.currentExecution.finally(() => {
            this.currentExecution = null;
        });

        this.interval = setInterval(() => {
            void this.runScheduleCheck();
        }, 1000);
    }
    public stop(): void {
        if (!this.interval) {
            return;
        }

        clearInterval(this.interval);
        this.interval = null;

    }

    /**
     * Waits for the currently running scheduled operation.
     *
     * Useful for integration tests and graceful shutdown.
     */
    public async waitForCurrentExecution(): Promise<void> {
        const execution = this.currentExecution;

        if (!execution) {
            return;
        }

        await execution;
    }
    private async checkSchedule(): Promise<void> {
        try {
            const now = this.nowProvider();
            const parts = this.getScheduleDateParts(now);

            if (parts.dayOfWeek !== this.config.dayOfWeek) {
                return;
            }

            const scheduledSeconds =
                this.config.hour * 3600 + this.config.minute * 60;
            const currentSeconds =
                parts.hour * 3600 + parts.minute * 60 + parts.second;
            const secondsSinceSchedule = currentSeconds - scheduledSeconds;

            // Trigger at the scheduled time and keep retrying during a short
            // grace window (e.g. if the server restarted late or players are
            // still joining). Never trigger before the scheduled time.
            if (
                secondsSinceSchedule < 0 ||
                secondsSinceSchedule > this.graceWindowSeconds
            ) {
                return;
            }

            const scheduleKey =
                `${parts.year}-${parts.month}-${parts.day}-` +
                `${this.config.hour}:${this.config.minute}`;

            if (this.lastScheduleKey === scheduleKey) {
                return;
            }

            await this.startWeeklyRound(scheduleKey);

        } catch (error) {
            console.error("Scheduler error:", error);
        }
    }


    private async startWeeklyRound(scheduleKey?: string): Promise<void> {

        // --------------------------------------------
        // 1. Check whether a game is already ACTIVE
        // --------------------------------------------
        const activeGame = this.gameManager.getActiveGame();

        if (activeGame) {
            const game = activeGame.getGame();

            console.log(
                `Continuing game ${game.id}, ` +
                `starting Round ${game.currentRound + 1}.`
            );
            console.log(
                "[SCHEDULER] Active game:",
                game.id,
                "Round:",
                game.currentRound,
                "Round complete:",
                activeGame.isRoundComplete()
            );
            console.log(
                "[SCHEDULER] Starting next round..."
            );


            if (activeGame.isRoundComplete()) {
                activeGame.startNextRound();

                await this.gameManager.saveGame(game.id);

                console.log(
                    "[SCHEDULER] Emitting ROUND_STARTED:",
                    game.currentRound
                );

                this.realtimeService.emitToGame(
                    game.id,
                    RealtimeEvent.ROUND_STARTED,
                    {
                        gameId: game.id,
                        round: game.currentRound,
                        startedAt: game.roundStartedAt,
                    }
                );
            }

            // IMPORTANT:
            // Wait for the complete announcement round.
            if (scheduleKey) {
                this.lastScheduleKey = scheduleKey;
            }

            await this.announcementEngine.runWeeklyRound(
                game.id
            );
            return;
        }

        // --------------------------------------------
        // 2. No ACTIVE game
        //    Find the WAITING registration game
        // --------------------------------------------

        const waitingGame = this.gameManager.getWaitingGame();

        if (!waitingGame) {
            console.log(
                "No waiting game available for this scheduled game. " +
                "Will retry during the grace window."
            );

            return;
        }

        const game = waitingGame.getGame();

        // --------------------------------------------
        // 3. Check minimum players
        // --------------------------------------------

        if (
            game.playerTickets.length <
            game.config.minPlayers
        ) {
            console.log(
                `Waiting game ${game.id} has only ` +
                `${game.playerTickets.length} player(s). ` +
                `Minimum required: ${game.config.minPlayers}. ` +
                `Will retry during the grace window.`
            );

            return;
        }

        // --------------------------------------------
        // 4. Start the waiting game
        // --------------------------------------------

        waitingGame.startGame();

        await this.gameManager.saveGame(game.id);
        this.realtimeService.emitToGame(
            game.id,
            RealtimeEvent.ROUND_STARTED,
            {
                gameId: game.id,
                round: game.currentRound,
                startedAt: game.roundStartedAt,
            }
        );

        console.log(
            `Game ${game.id} started. Round 1 begins.`
        );

        // --------------------------------------------
        // 5. Start automatic announcements
        // --------------------------------------------

        // IMPORTANT:
        // Await the entire 10-number round.

        console.log(
            "SCHEDULER interval =",
            waitingGame.getGame().config.announcementIntervalInSeconds
        );

        // Mark the scheduled occurrence as handled only after the game has
        // actually started, so a failure to meet minimum players can retry.
        if (scheduleKey) {
            this.lastScheduleKey = scheduleKey;
        }

        await this.announcementEngine.runWeeklyRound(
            game.id
        );


    }
    private async runScheduleCheck(): Promise<void> {
        if (this.currentExecution) {
            return;
        }

        const execution = this.checkSchedule();

        this.currentExecution = execution;

        try {
            await execution;

        } finally {

            if (this.currentExecution === execution) {
                this.currentExecution = null;
            }
        }
    }

    public async runScheduledGameNow(): Promise<void> {
        await this.startWeeklyRound();
    }



}
