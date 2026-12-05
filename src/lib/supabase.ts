import 'react-native-url-polyfill/auto';
import 'expo-sqlite/localStorage/install';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error('Λείπουν οι ρυθμίσεις του Supabase στο .env');
}

export const supabase = createClient(url, key, {
  auth: {
    storage: localStorage,      // keeps the login on the phone
    autoRefreshToken: true,     // renews the login by itself
    persistSession: true,       // stays logged in after you close the app
    detectSessionInUrl: false,  // that's only for websites
  },
});