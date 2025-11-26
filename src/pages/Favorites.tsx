import { Navigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { AnimeCard } from '@/components/AnimeCard';
import { useAuth } from '@/contexts/AuthContext';
import { useAnime } from '@/contexts/AnimeContext';
import { useFavorites } from '@/hooks/useFavorites';
import { Heart } from 'lucide-react';

export default function Favorites() {
  const { isAuthenticated } = useAuth();
  const { animes } = useAnime();
  const { favorites } = useFavorites();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const favoriteAnimes = animes.filter(anime => favorites.includes(anime.id));

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="container py-8">
        <div className="flex items-center gap-3 mb-8">
          <Heart className="h-8 w-8 text-accent" />
          <h1 className="text-4xl font-display font-bold">My Favorites</h1>
        </div>

        {favoriteAnimes.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {favoriteAnimes.map(anime => (
              <AnimeCard key={anime.id} {...anime} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Heart className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-semibold mb-2">No favorites yet</h2>
            <p className="text-muted-foreground">
              Mark your favorite anime with a heart to see them here!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
