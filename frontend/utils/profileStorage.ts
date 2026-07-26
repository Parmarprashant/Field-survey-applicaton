import AsyncStorage from '@react-native-async-storage/async-storage';

export type UserProfile = {
  name: string;
  email: string;
  phone: string;
  role: string;
};

// No hardcoded PII — only a generic role default.
export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  email: '',
  phone: '',
  role: 'Field Agent',
};

const PROFILE_STORAGE_KEY = 'smart-field-profile';

export async function loadProfile(): Promise<UserProfile> {
  try {
    const json = await AsyncStorage.getItem(PROFILE_STORAGE_KEY);
    if (!json) {
      return { ...DEFAULT_PROFILE };
    }
    return { ...DEFAULT_PROFILE, ...(JSON.parse(json) as Partial<UserProfile>) };
  } catch (error) {
    console.warn('Failed to load profile', error);
    return { ...DEFAULT_PROFILE };
  }
}

export async function saveProfile(profile: UserProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.warn('Failed to save profile', error);
  }
}

export async function clearProfile(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PROFILE_STORAGE_KEY);
  } catch (error) {
    console.warn('Failed to clear profile', error);
  }
}

export function getInitial(name: string): string {
  const trimmed = name.trim();
  return trimmed ? trimmed.charAt(0).toUpperCase() : '?';
}
