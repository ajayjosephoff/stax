import { SecureStoreAdapter } from '@/utilities/secureStore';
import { createClient, processLock } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL as string;
const SUPABASE_KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY as string;
const PROJECT_REF = process.env.EXPO_PUBLIC_SUPABASE_PROJECT_REF as string;

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: SecureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    lock: processLock,
  },
});

export const SUPABASE_BASE_URL = `https://${PROJECT_REF}.supabase.co/functions/v1`;
