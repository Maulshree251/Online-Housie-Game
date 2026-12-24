import {
  canClaimCategory,
  formatPlayerDisplay,
  formatScheduleLabel,
  getNextScheduledSlot,
  getQualifyingNumbers,
} from "../tambolaRules";
import type { Ticket, Winner } from "../../types/api";

function check(condition: boolean, message: string): void {
  if (!condition) {
    throw new Error(`Assertion failed: ${message}`);
  }
}

const sampleTicket: Ticket = [
  [1, 12, 24, null, 42, null, 63, null, null],
  [null, 15, null, 33, null, 55, null, 72, 85],
  [7, null, 28, null, 49, null, 68, 79, null],
];

// First 5 check
check(
  canClaimCategory(sampleTicket, [1, 12, 24, 42], "FIRST_5", []).eligible ===
    false,
  "FIRST_5 should require 5 numbers"
);
check(
  canClaimCategory(sampleTicket, [1, 12, 24, 42, 63], "FIRST_5", [])
    .eligible === true,
  "FIRST_5 should pass with 5 numbers"
);

// Line 1 & Line 2 checks
check(
  canClaimCategory(sampleTicket, [1, 12, 24, 42, 63], "ONE_LINE", [])
    .eligible === true,
  "ONE_LINE should pass with 1 complete row"
);
check(
  canClaimCategory(sampleTicket, [1, 12, 24, 42, 63], "TWO_LINES", [])
    .eligible === false,
  "TWO_LINES should fail with 1 complete row"
);

const allTicketNums = sampleTicket
  .flat()
  .filter((n): n is number => n !== null);

// Full house locked until all 4 other categories claimed
check(
  canClaimCategory(sampleTicket, allTicketNums, "FULL_HOUSE", []).eligible ===
    false,
  "FULL_HOUSE should be locked until other 4 prizes are claimed"
);

const priorWinners: Winner[] = [
  { playerId: "p1", type: "FIRST_5", wonAt: "2026-01-01T00:00:00Z" },
  { playerId: "p2", type: "ONE_LINE", wonAt: "2026-01-01T00:00:00Z" },
  { playerId: "p3", type: "TWO_LINES", wonAt: "2026-01-01T00:00:00Z" },
  { playerId: "p4", type: "THREE_LINES", wonAt: "2026-01-01T00:00:00Z" },
];
check(
  canClaimCategory(sampleTicket, allTicketNums, "FULL_HOUSE", priorWinners)
    .eligible === true,
  "FULL_HOUSE should unlock once all 4 other prizes are claimed"
);

check(
  JSON.stringify(
    getQualifyingNumbers(sampleTicket, [1, 12, 24, 42, 63], "FIRST_5")
  ) === JSON.stringify([1, 12, 24, 42, 63]),
  "Qualifying numbers should match FIRST_5"
);

check(
  formatPlayerDisplay("u1", "Maulshree", "u1") === "Maulshree · You",
  "Should label current user with You"
);
check(
  formatPlayerDisplay("abcdef1234", undefined, "u1") === "Player #abcdef",
  "Should format fallback player ID"
);

const satLive = new Date(2026, 11, 19, 22, 30, 0); // Saturday 10:30 PM
check(
  getNextScheduledSlot(satLive, { dayOfWeek: 6, hour: 22, minute: 0 })
    .isLiveSlotWindow === true,
  "Saturday 10:30 PM should be in live slot window"
);

const thuBefore = new Date(2026, 11, 24, 14, 0, 0); // Thursday 2:00 PM
const thuSlot = getNextScheduledSlot(thuBefore, {
  dayOfWeek: 4,
  hour: 15,
  minute: 5,
});
check(
  thuSlot.isLiveSlotWindow === false && thuSlot.countdownText === "1h 5m",
  "Thursday 2:00 PM should count down 1h 5m to Thursday 3:05 PM"
);
check(
  formatScheduleLabel({ dayOfWeek: 4, hour: 15, minute: 5 }) ===
    "Thursday 3:05 PM",
  "Should format Thursday 3:05 PM"
);

console.log("All tambolaRules assertions passed.");
