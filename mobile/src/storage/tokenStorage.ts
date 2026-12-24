import * as SecureStore from "expo-secure-store";
import { UserProfile } from "../types/api";

const ACCESS_TOKEN_KEY = "tambolanight_access_token";
const REFRESH_TOKEN_KEY = "tambolanight_refresh_token";
const USER_PROFILE_KEY = "tambolanight_user_profile";
const SLOT_DURATION_KEY = "tambolanight_slot_duration_hours";
const THEME_MODE_KEY = "tambolanight_theme_mode";

export type StoredThemeMode = "day" | "dark";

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
    SecureStore.deleteItemAsync(USER_PROFILE_KEY),
  ]);
}

export async function getCachedUser(): Promise<UserProfile | null> {
  const raw = await SecureStore.getItemAsync(USER_PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export async function saveCachedUser(user: UserProfile): Promise<void> {
  await SecureStore.setItemAsync(USER_PROFILE_KEY, JSON.stringify(user));
}

export async function getPreferredSlotHours(): Promise<1 | 2> {
  const val = await SecureStore.getItemAsync(SLOT_DURATION_KEY);
  return val === "2" ? 2 : 1;
}

export async function setPreferredSlotHours(hours: 1 | 2): Promise<void> {
  await SecureStore.setItemAsync(SLOT_DURATION_KEY, String(hours));
}

export async function getThemeMode(): Promise<StoredThemeMode> {
  const val = await SecureStore.getItemAsync(THEME_MODE_KEY);
  return val === "dark" ? "dark" : "day";
}

export async function setThemeMode(mode: StoredThemeMode): Promise<void> {
  await SecureStore.setItemAsync(THEME_MODE_KEY, mode);
}
