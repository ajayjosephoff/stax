// utilities/api.ts
import { SUPABASE_BASE_URL } from '@/configs/supabase';
import { getCurrentSession, subscribeToAuthChanges } from '@/services/auth';
import axios from 'axios';

export const api = axios.create({
  baseURL: SUPABASE_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

let accessToken: string | null = null;
let isTokenInitialized = false;
const tokenWaiters: ((token: string | null) => void)[] = [];

// Initialize token immediately
const initializeToken = async () => {
  try {
    const { session } = await getCurrentSession();
    accessToken = session?.access_token ?? null;
    isTokenInitialized = true;
    
    // Resolve all waiting promises
    tokenWaiters.forEach(resolve => resolve(accessToken));
    tokenWaiters.length = 0;
  } catch (error) {
    console.error('Error initializing token:', error);
    isTokenInitialized = true;
    tokenWaiters.forEach(resolve => resolve(null));
    tokenWaiters.length = 0;
  }
};

// Start initialization immediately
initializeToken();

// Keep token in sync on login/logout/refresh
subscribeToAuthChanges((_event, session) => {
  accessToken = session?.access_token ?? null;
});

// Helper function to wait for token initialization
const ensureTokenInitialized = (): Promise<string | null> => {
  if (isTokenInitialized) {
    return Promise.resolve(accessToken);
  }
  
  return new Promise((resolve) => {
    tokenWaiters.push(resolve);
  });
};

api.interceptors.request.use(async (config) => {
  try {
    // Wait for token initialization if not ready
    if (!isTokenInitialized) {
      await ensureTokenInitialized();
    }
    
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    } else {
      console.warn('No access token available for request:', config.url);
    }
  } catch (error) {
    console.error('Error in request interceptor:', error);
  }
  
  return config;
});

api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      console.error('Authentication error - Token might be invalid or expired');
      // You might want to trigger a re-authentication flow here
    }
    
    if (error.response) {
      console.error('API Error:', {
        status: error.response.status,
        data: error.response.data,
        url: error.config?.url,
      });
    } else if (error.request) {
      console.error('API Error: No response received', error.request);
    } else {
      console.error('API Error: Request setup issue', error.message);
    }
    return Promise.reject(error);
  }
);