import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useWatchlist = () => {
  const { user } = useAuth();
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchWatchlist();
    } else {
      setWatchlist([]);
      setLoading(false);
    }
  }, [user]);

  const fetchWatchlist = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('watchlist')
        .select('anime_id')
        .eq('user_id', user.id);

      if (error) throw error;
      setWatchlist(data?.map(item => item.anime_id) || []);
    } catch (error) {
      console.error('Error fetching watchlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToWatchlist = async (animeId: string) => {
    if (!user) return { error: new Error('No user') };

    try {
      const { error } = await supabase
        .from('watchlist')
        .insert({ user_id: user.id, anime_id: animeId });

      if (error) throw error;
      await fetchWatchlist();
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const removeFromWatchlist = async (animeId: string) => {
    if (!user) return { error: new Error('No user') };

    try {
      const { error } = await supabase
        .from('watchlist')
        .delete()
        .eq('user_id', user.id)
        .eq('anime_id', animeId);

      if (error) throw error;
      await fetchWatchlist();
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return { watchlist, loading, addToWatchlist, removeFromWatchlist, refetch: fetchWatchlist };
};
