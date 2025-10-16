import { StudyDay } from '@/types/study';

export async function loadStudyDaysFromDatabase(): Promise<StudyDay[]> {
  try {
    // Call the API to get study days
    const response = await fetch('/api/study-days');
    
    if (!response.ok) {
      if (response.status === 404) {
        // No study days found
        return [];
      }
      throw new Error(`Failed to load study days: ${response.status}`);
    }

    const studyDays = await response.json();
    return studyDays;
  } catch (error) {
    console.error('Error loading study days from database:', error);
    throw error;
  }
}