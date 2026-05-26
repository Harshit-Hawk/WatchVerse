import { create } from 'zustand';
import { supabase } from '@/services/supabase';

export const useAuthStore = create((set, get) => ({
  user: null,
  session: null,
  loading: true,
  error: null,

  initialize: async () => {
    // BYPASS LOGIN FOR TESTING
    localStorage.setItem('sb-access-token', 'mock-token');
    set({
      user: { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', email: 'test@example.com', user_metadata: { username: 'cinephile42' } },
      session: { access_token: 'mock-token' },
      loading: false
    });
    return;

    if (!supabase) {
      set({ loading: false });
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        localStorage.setItem('sb-access-token', session.access_token);
        set({ user: session.user, session, loading: false });
      } else {
        set({ loading: false });
      }

      // Listen for auth changes
      supabase.auth.onAuthStateChange((_event, session) => {
        if (session) {
          localStorage.setItem('sb-access-token', session.access_token);
          set({ user: session.user, session });
        } else {
          localStorage.removeItem('sb-access-token');
          set({ user: null, session: null });
        }
      });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  login: async (email, password) => {
    if (!supabase) {
      set({ error: 'Supabase not configured' });
      return { error: 'Supabase not configured' };
    }

    set({ loading: true, error: null });
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      set({ error: error.message, loading: false });
      return { error: error.message };
    }

    set({ user: data.user, session: data.session, loading: false });
    return { data };
  },

  register: async (email, password, username) => {
    if (!supabase) {
      set({ error: 'Supabase not configured' });
      return { error: 'Supabase not configured' };
    }

    set({ loading: true, error: null });
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username },
      },
    });

    if (error) {
      set({ error: error.message, loading: false });
      return { error: error.message };
    }

    set({ user: data.user, session: data.session, loading: false });
    return { data };
  },

  logout: async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem('sb-access-token');
    set({ user: null, session: null });
  },

  resetPassword: async (email) => {
    if (!supabase) return { error: 'Supabase not configured' };
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) return { error: error.message };
    return { success: true };
  },

  clearError: () => set({ error: null }),
}));
