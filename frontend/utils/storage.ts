import AsyncStorage from '@react-native-async-storage/async-storage';

export type SurveyItem = {
  id: string;
  siteName: string;
  clientName: string;
  description: string;
  priority: string;
  date: string;
  notes: string;
  photoUri?: string;
  photoTime?: string;
  contactName?: string;
  contactPhone?: string;
  latitude?: string;
  longitude?: string;
  accuracy?: string;
  createdAt: number;
};

const SURVEY_STORAGE_KEY = 'smart-field-survey-history';

export async function loadSurveys(): Promise<SurveyItem[]> {
  try {
    const json = await AsyncStorage.getItem(SURVEY_STORAGE_KEY);
    if (!json) {
      return [];
    }
    return JSON.parse(json) as SurveyItem[];
  } catch (error) {
    console.warn('Failed to load surveys', error);
    return [];
  }
}

export async function saveSurvey(survey: SurveyItem): Promise<SurveyItem[]> {
  try {
    const surveys = await loadSurveys();
    const updated = surveys.filter((item) => item.id !== survey.id);
    updated.unshift(survey);
    await AsyncStorage.setItem(SURVEY_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.warn('Failed to save survey', error);
    return [];
  }
}

export async function deleteSurvey(id: string): Promise<SurveyItem[]> {
  try {
    const surveys = await loadSurveys();
    const updated = surveys.filter((item) => item.id !== id);
    await AsyncStorage.setItem(SURVEY_STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (error) {
    console.warn('Failed to delete survey', error);
    return [];
  }
}

export function generateSurveyId(): string {
  return `SF-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}
