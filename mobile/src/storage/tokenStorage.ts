import * as SecureStore from "expo-secure-store";

const ACCESS_TOKEN_KEY = "tambolanight_access_token";
const REFRESH_TOKEN_KEY = "tambolanight_refresh_token";
const SLOT_DURATION_KEY = "tambolanight_slot_duration_hours";

export interface StoredTokens {
  accessToken: string | null;
  refreshToken: string | null;
}

export async function getTokens(): Promise<StoredTokens> {
  const [accessToken, refreshToken] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.getItemAsync(REFRESH_TOKEN_KEY),
  ]);
  return { accessToken, refreshToken };
}

export async function saveTokens(
  accessToken: string,
  refreshToken: string
): Promise<void> {
  await Promise.all([
    SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken),
    SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken),
  ]);
}

export async function clearTokens(): Promise<void> {
  await Promise.all([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
  ]);
}

export async function getPreferredSlotHours(): Promise<1 | 2> {
  const val = await SecureStore.getItemAsync(SLOT_DURATION_KEY);
  return val === "2" ? 2 : 1;
}

export async function setPreferredSlotHours(hours: 1 | 2): Promise<void> {
  await SecureStore.setItemAsync(SLOT_DURATION_KEY, String(hours));
}
