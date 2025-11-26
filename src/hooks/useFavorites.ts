import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useFavorites = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchFavorites();
    } else {
      setFavorites([]);
      setLoading(false);
    }
  }, [user]);

  const fetchFavorites = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('favorites')
        .select('anime_id')
        .eq('user_id', user.id);

      if (error) throw error;
      setFavorites(data?.map(item => item.anime_id) || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToFavorites = async (animeId: string) => {
    if (!user) return { error: new Error('No user') };

    try {
      const { error } = await supabase
        .from('favorites')
        .insert({ user_id: user.id, anime_id: animeId });

      if (error) throw error;
      await fetchFavorites();
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  const removeFromFavorites = async (animeId: string) => {
    if (!user) return { error: new Error('No user') };

    try {
      const { error } = await supabase
        .from('favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('anime_id', animeId);

      if (error) throw error;
      await fetchFavorites();
      return { error: null };
    } catch (error) {
      return { error };
    }
  };

  return { favorites, loading, addToFavorites, removeFromFavorites, refetch: fetchFavorites };
};
