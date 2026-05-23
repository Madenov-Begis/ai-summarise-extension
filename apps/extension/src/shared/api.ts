// API client for communicating with the backend using Supabase Auth

import { API_BASE_URL } from './config';
import { supabase } from './supabase';

// --- Auth API ---

export async function signInWithGoogle(): Promise<void> {
  const redirectUrl = chrome.identity.getRedirectURL();
  
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectUrl,
      skipBrowserRedirect: true,
    },
  });

  if (error || !data?.url) {
    throw new Error(error?.message || 'Failed to initialize Google login');
  }

  // Launch Chrome's web auth flow
  return new Promise((resolve, reject) => {
    chrome.identity.launchWebAuthFlow(
      {
        url: data.url,
        interactive: true,
      },
      async (responseUrl) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }

        if (!responseUrl) {
          reject(new Error('No response URL returned'));
          return;
        }

        // Supabase will parse the hash/query parameters from the URL
        // Unfortunately supabase-js doesn't have a direct public method to process an arbitrary URL string easily in v2
        // However, we can extract the hash parameters manually and use setSession
        
        try {
          const url = new URL(responseUrl);
          const hashParams = new URLSearchParams(url.hash.substring(1));
          const accessToken = hashParams.get('access_token');
          const refreshToken = hashParams.get('refresh_token');
          
          if (accessToken && refreshToken) {
            const { error: sessionError } = await supabase.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken,
            });
            if (sessionError) throw sessionError;
            
            // Sync with backend to ensure user exists in our DB
            await syncWithBackend();
            resolve();
          } else {
            reject(new Error('No tokens found in response'));
          }
        } catch (err) {
          reject(err);
        }
      }
    );
  });
}

export async function logout(): Promise<void> {
  await supabase.auth.signOut();
}

async function syncWithBackend(): Promise<void> {
  // Sync the new Supabase user with our backend DB
  try {
    await fetchWithAuth(`${API_BASE_URL}/auth/sync`, { method: 'POST' });
  } catch (e) {
    console.warn('Failed to sync user with backend:', e);
  }
}

// --- Authenticated Fetch ---

export async function fetchWithAuth(
  url: string,
  options: RequestInit = {},
): Promise<Response> {
  const { data: { session } } = await supabase.auth.getSession();

  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  
  if (session?.access_token) {
    headers.set('Authorization', `Bearer ${session.access_token}`);
  }

  return fetch(url, { ...options, headers });
}

// --- Convenience Methods ---

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetchWithAuth(`${API_BASE_URL}${path}`);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || `Request failed: ${response.status}`);
  }
  return response.json();
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetchWithAuth(`${API_BASE_URL}${path}`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || `Request failed: ${response.status}`);
  }
  return response.json();
}

// --- Auth Check ---

export async function isAuthenticated(): Promise<boolean> {
  const { data: { session } } = await supabase.auth.getSession();
  return !!session;
}

export { API_BASE_URL };
