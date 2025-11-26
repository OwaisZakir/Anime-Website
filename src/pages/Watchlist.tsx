import { Navigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { AnimeCard } from '@/components/AnimeCard';
import { useAuth } from '@/contexts/AuthContext';
import { useAnime } from '@/contexts/AnimeContext';
import { useWatchlist } from '@/hooks/useWatchlist';
import { Bookmark } from 'lucide-react';

export default function Watchlist() {
  const { isAuthenticated } = useAuth();
  const { animes } = useAnime();
  const { watchlist } = useWatchlist();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const watchlistAnimes = animes.filter(anime => watchlist.includes(anime.id));

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="container py-8">
        <div className="flex items-center gap-3 mb-8">
          <Bookmark className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-display font-bold">My Watchlist</h1>
        </div>

        {watchlistAnimes.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {watchlistAnimes.map(anime => (
              <AnimeCard key={anime.id} {...anime} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Bookmark className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-semibold mb-2">Your watchlist is empty</h2>
            <p className="text-muted-foreground">
              Add anime to your watchlist to keep track of what you want to watch!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
