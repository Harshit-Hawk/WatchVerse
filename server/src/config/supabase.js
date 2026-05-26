import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️  Supabase credentials not found in .env — database features will be unavailable');
}

// Global anonymous client
export const supabaseAnon = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

// Dynamic client to run operations with the logged-in user's RLS permissions
export const getSupabaseClient = (token) => {
  if (!supabaseUrl || !supabaseAnonKey) return null;

  if (token) {
    return createClient(supabaseUrl, supabaseAnonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
  }

  // Fallback to service role key if available, otherwise use anon key
  const secretKey = supabaseServiceKey && supabaseServiceKey !== 'your-service-role-key'
    ? supabaseServiceKey
    : supabaseAnonKey;

  return createClient(supabaseUrl, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false }
  });
};

export const supabase = getSupabaseClient();

