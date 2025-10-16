import { Session } from '@/types/study';

const API_BASE = '/api/session-update';

export async function updateSession(
  sessionId: string, 
  updates: Partial<Session>
): Promise<Session> {
  console.log('=== SESSION UPDATE DEBUG ===');
  console.log('Updating session:', sessionId, updates);
  console.log('API URL:', API_BASE);
  console.log('Current URL:', window.location.href);
  
  try {
    const response = await fetch(API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId,
        ...updates
      }),
    });

    console.log('Response status:', response.status);
    console.log('Response headers:', Object.fromEntries(response.headers.entries()));
    console.log('Response ok:', response.ok);
    console.log('Response type:', response.type);
    console.log('Response url:', response.url);
    
    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
        console.error('API Error JSON:', errorData);
      } catch (parseError) {
        console.error('Failed to parse error JSON:', parseError);
        const errorText = await response.text();
        console.error('API Error Text:', errorText);
        errorData = { error: errorText || 'Unknown error' };
      }
      
      console.error('Final API Error:', errorData);
      throw new Error(errorData.error || `Failed to update session (${response.status})`);
    }

    const data = await response.json();
    console.log('Update response:', data);
    console.log('Update response type:', typeof data);
    console.log('Update response keys:', Object.keys(data));
    console.log('=== END SESSION UPDATE DEBUG ===');
    return data;
  } catch (fetchError) {
    console.error('Fetch error:', fetchError);
    console.error('Fetch error name:', fetchError.name);
    console.error('Fetch error message:', fetchError.message);
    throw fetchError;
  }
}

export async function getSession(sessionId: string): Promise<Session> {
  console.log('Fetching session:', sessionId);
  
  const response = await fetch(`${API_BASE}/${sessionId}`);

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error('API Error:', errorData);
    throw new Error(errorData.error || `Failed to fetch session (${response.status})`);
  }

  return response.json();
}