import { create } from 'zustand';
import { trackingService } from '@/services/content';

export const useTrackingStore = create((set, get) => ({
  entries: [],
  loading: false,
  error: null,

  fetchEntries: async () => {
    set({ loading: true, error: null });
    try {
      const response = await trackingService.getEntries();
      set({ entries: response.data || [], loading: false });
    } catch (error) {
      set({ error: error.message, loading: false });
    }
  },

  addOrUpdateEntry: async (data) => {
    set({ loading: true, error: null });
    try {
      const response = await trackingService.addEntry(data);
      const newEntry = response.data;
      
      const entries = get().entries;
      const exists = entries.find(e => e.id === newEntry.id || e.media_id === newEntry.media_id);
      
      if (exists) {
        set({ entries: entries.map(e => e.id === newEntry.id || e.media_id === newEntry.media_id ? newEntry : e), loading: false });
      } else {
        set({ entries: [newEntry, ...entries], loading: false });
      }
      return { data: newEntry };
    } catch (error) {
      set({ error: error.message, loading: false });
      return { error: error.message };
    }
  },

  deleteEntry: async (id) => {
    set({ loading: true, error: null });
    try {
      await trackingService.deleteEntry(id);
      set({ entries: get().entries.filter(e => e.id !== id), loading: false });
      return { success: true };
    } catch (error) {
      set({ error: error.message, loading: false });
      return { error: error.message };
    }
  },

  getEntryByMediaId: (mediaId) => {
    return get().entries.find(e => e.media_id === mediaId) || null;
  }
}));
