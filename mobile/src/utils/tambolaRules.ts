import { Ticket, Winner, WinnerType } from "../types/api";

export const WINNER_CATEGORIES: {
  type: WinnerType;
  label: string;
  shortLabel: string;
  description: string;
}[] = [
  {
    type: "FIRST_5",
    label: "First 5",
    shortLabel: "First 5",
    description: "Any 5 marked numbers",
  },
  {
    type: "ONE_LINE",
    label: "Line 1",
    shortLabel: "Line 1",
    description: "1 complete row",
  },
  {
    type: "TWO_LINES",
    label: "Line 2",
    shortLabel: "Line 2",
    description: "2 complete rows",
  },
  {
    type: "THREE_LINES",
    label: "Line 3",
    shortLabel: "Line 3",
    description: "All 3 rows",
  },
  {
    type: "FULL_HOUSE",
    label: "Full House",
    shortLabel: "Full House",
    description: "All 15 numbers",
  },
];

export function getCategoryLabel(type: WinnerType): string {
  return WINNER_CATEGORIES.find((c) => c.type === type)?.label ?? type;
}

export function getTicketNumbers(ticket: Ticket): number[] {
  return ticket.flat().filter((cell): cell is number => cell !== null);
}

export function getCompletedRowsCount(
  ticket: Ticket,
  markedNumbers: number[]
): number {
  const marked = new Set(markedNumbers);
  return ticket.filter((row) => {
    const nums = row.filter((cell): cell is number => cell !== null);
    return nums.length > 0 && nums.every((n) => marked.has(n));
  }).length;
}

export function isFullHouseUnlocked(winners: Winner[]): boolean {
  const required: WinnerType[] = [
    "FIRST_5",
    "ONE_LINE",
    "TWO_LINES",
    "THREE_LINES",
  ];
  return required.every((cat) => winners.some((w) => w.type === cat));
}

export function canClaimCategory(
  ticket: Ticket,
  markedNumbers: number[],
  category: WinnerType,
  winners: Winner[]
): { eligible: boolean; reason?: string } {
  if (winners.some((w) => w.type === category)) {
    return { eligible: false, reason: "Already claimed" };
  }

  if (category === "FULL_HOUSE" && !isFullHouseUnlocked(winners)) {
    return {
      eligible: false,
      reason: "Unlocks after First 5 and Lines 1–3 are claimed",
    };
  }

  const allNumbers = getTicketNumbers(ticket);
  const markedSet = new Set(markedNumbers);
  const markedOnTicket = allNumbers.filter((n) => markedSet.has(n));
  const completedRows = getCompletedRowsCount(ticket, markedNumbers);

  switch (category) {
    case "FIRST_5":
      return markedOnTicket.length >= 5
        ? { eligible: true }
        : { eligible: false, reason: `${markedOnTicket.length}/5 marked` };
    case "ONE_LINE":
      return completedRows >= 1
        ? { eligible: true }
        : { eligible: false, reason: `${completedRows}/1 line complete` };
    case "TWO_LINES":
      return completedRows >= 2
        ? { eligible: true }
        : { eligible: false, reason: `${completedRows}/2 lines complete` };
    case "THREE_LINES":
      return completedRows >= 3
        ? { eligible: true }
        : { eligible: false, reason: `${completedRows}/3 lines complete` };
    case "FULL_HOUSE":
      return allNumbers.length > 0 &&
        allNumbers.every((n) => markedSet.has(n))
        ? { eligible: true }
        : {
            eligible: false,
            reason: `${markedOnTicket.length}/${allNumbers.length} marked`,
          };
  }
}

export function getQualifyingNumbers(
  ticket: Ticket,
  markedNumbers: number[],
  category: WinnerType
): number[] {
  const markedSet = new Set(markedNumbers);
  const allNumbers = getTicketNumbers(ticket);

  if (category === "FIRST_5") {
    return allNumbers.filter((n) => markedSet.has(n)).slice(0, 5);
  }

  if (category === "FULL_HOUSE") {
    return allNumbers.filter((n) => markedSet.has(n));
  }

  const neededRows =
    category === "ONE_LINE" ? 1 : category === "TWO_LINES" ? 2 : 3;
  const rows = ticket
    .map((row) => row.filter((n): n is number => n !== null))
    .filter((nums) => nums.length > 0 && nums.every((n) => markedSet.has(n)))
    .slice(0, neededRows);

  return rows.flat();
}

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

export interface ScheduleSlotInput {
  dayOfWeek: number;
  hour: number;
  minute: number;
}

export function formatScheduleLabel(schedule: ScheduleSlotInput): string {
  const dayName = DAY_NAMES[((schedule.dayOfWeek % 7) + 7) % 7];
  const period = schedule.hour >= 12 ? "PM" : "AM";
  const hour12 = schedule.hour % 12 || 12;
  const mins = String(schedule.minute).padStart(2, "0");
  return `${dayName} ${hour12}:${mins} ${period}`;
}

export function getNextScheduledSlot(
  now: Date = new Date(),
  schedule: ScheduleSlotInput = { dayOfWeek: 6, hour: 22, minute: 0 }
): { targetDate: Date; countdownText: string; isLiveSlotWindow: boolean } {
  const target = new Date(now);
  const day = now.getDay();
  const targetDay = ((schedule.dayOfWeek % 7) + 7) % 7;
  const daysUntil = (targetDay - day + 7) % 7;
  target.setDate(now.getDate() + daysUntil);
  target.setHours(schedule.hour, schedule.minute, 0, 0);

  if (target.getTime() <= now.getTime()) {
    const elapsedMinutes = (now.getTime() - target.getTime()) / 60000;
    if (elapsedMinutes <= 120) {
      return {
        targetDate: target,
        countdownText: `${formatScheduleLabel(schedule)} slot is open`,
        isLiveSlotWindow: true,
      };
    }
    target.setDate(target.getDate() + 7);
  }

  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalHours = Math.floor(diffMs / 3600000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const mins = Math.floor((diffMs % 3600000) / 60000);

  const countdownText =
    days > 0 ? `${days}d ${hours}h ${mins}m` : `${hours}h ${mins}m`;

  return {
    targetDate: target,
    countdownText,
    isLiveSlotWindow: false,
  };
}

export function formatPlayerDisplay(
  playerId: string,
  playerName?: string,
  currentUserId?: string
): string {
  if (currentUserId && playerId === currentUserId) {
    return playerName ? `${playerName} · You` : "You";
  }
  if (playerName && playerName.trim().length > 0) {
    return playerName;
  }
  return `Player #${playerId.slice(0, 6)}`;
}
