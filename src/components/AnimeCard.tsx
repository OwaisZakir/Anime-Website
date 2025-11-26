import { Link } from 'react-router-dom';
import { Play, Star, Bookmark, Heart } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useAnime } from '@/contexts/AnimeContext';
import { toast } from 'sonner';
import { useState } from 'react';

interface AnimeCardProps {
  id: string;
  title: string;
  slug: string;
  coverImage: string;
  genres: string[];
  year: number;
  status: string;
  episodesCount: number;
}

export const AnimeCard = ({ id, title, slug, coverImage, genres, year, status, episodesCount }: AnimeCardProps) => {
  const { isAuthenticated } = useAuth();
  const { addToWatchlist, removeFromWatchlist, isInWatchlist, addToFavorites, removeFromFavorites, isInFavorites } = useAnime();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const inWatchlist = isInWatchlist(id);
  const inFavorites = isInFavorites(id);

  const handleWatchlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to add to watchlist');
      return;
    }
    if (inWatchlist) {
      removeFromWatchlist(id);
      toast.success('Removed from watchlist');
    } else {
      addToWatchlist(id);
      toast.success('Added to watchlist');
    }
  };

  const handleFavorites = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to add to favorites');
      return;
    }
    if (inFavorites) {
      removeFromFavorites(id);
      toast.success('Removed from favorites');
    } else {
      addToFavorites(id);
      toast.success('Added to favorites');
    }
  };

  return (
    <Link to={`/anime/${slug}`} className="group">
      <div className="relative overflow-hidden rounded-lg shadow-card transition-all duration-300 hover:scale-105 hover:shadow-xl glow-primary">
        <div className="aspect-[2/3] w-full overflow-hidden bg-muted">
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-gradient-to-br from-muted via-muted/50 to-muted animate-pulse" />
          )}
          <img
            src={coverImage}
            alt={title}
            loading="lazy"
            className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-110 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
          />
        </div>

        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="absolute bottom-0 left-0 right-0 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full"
                onClick={handleWatchlist}
              >
                <Bookmark className={`h-4 w-4 ${inWatchlist ? 'fill-current' : ''}`} />
              </Button>
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full"
                onClick={handleFavorites}
              >
                <Heart className={`h-4 w-4 ${inFavorites ? 'fill-current text-accent' : ''}`} />
              </Button>
            </div>
            <Button className="w-full gradient-primary" size="sm">
              <Play className="mr-2 h-4 w-4" fill="currentColor" />
              Watch Now
            </Button>
          </div>
        </div>

        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          <Badge variant="secondary" className="bg-background/80 backdrop-blur">
            {status}
          </Badge>
          <Badge variant="secondary" className="bg-background/80 backdrop-blur">
            {year}
          </Badge>
        </div>

        <div className="absolute top-2 right-2">
          <div className="flex items-center gap-1 rounded-full bg-background/80 backdrop-blur px-2 py-1">
            <Star className="h-3 w-3 fill-accent text-accent" />
            <span className="text-xs font-medium">{episodesCount} eps</span>
          </div>
        </div>
      </div>

      <div className="mt-3 space-y-1">
        <h3 className="font-semibold line-clamp-1 transition-colors group-hover:text-primary">
          {title}
        </h3>
        <p className="text-xs text-muted-foreground line-clamp-1">
          {genres.join(' • ')}
        </p>
      </div>
    </Link>
  );
};
