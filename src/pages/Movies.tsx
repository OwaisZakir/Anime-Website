import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Info, Plus, Check } from 'lucide-react';
import { Header } from '@/components/Header';
import { useAnime } from '@/contexts/AnimeContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/contexts/AuthContext';
import { useWatchlist } from '@/hooks/useWatchlist';
import { toast } from 'sonner';

export default function Movies() {
  const { animes } = useAnime();
  const { isAuthenticated } = useAuth();
  const { watchlist, addToWatchlist, removeFromWatchlist } = useWatchlist();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Filter for action-heavy and movie-like anime
  const movieAnimes = animes.filter(anime => 
    anime.genres.some(g => ['Action', 'Sci-Fi', 'Thriller', 'Adventure'].includes(g))
  );

  const featured = movieAnimes[0];
  const trending = movieAnimes.slice(0, 6);
  const newReleases = [...movieAnimes].sort((a, b) => b.year - a.year).slice(0, 6);
  const popular = [...movieAnimes].sort((a, b) => b.episodesCount - a.episodesCount).slice(0, 6);

  const handleWatchlist = async (animeId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error('Please login to use watchlist');
      return;
    }

    const isInWatchlist = watchlist.includes(animeId);
    
    if (isInWatchlist) {
      await removeFromWatchlist(animeId);
      toast.success('Removed from watchlist');
    } else {
      await addToWatchlist(animeId);
      toast.success('Added to watchlist');
    }
  };

  const AnimeCard = ({ anime }: { anime: typeof movieAnimes[0] }) => {
    const isInWatchlist = watchlist.includes(anime.id);
    const isHovered = hoveredId === anime.id;

    return (
      <Link 
        to={`/anime/${anime.slug}`}
        className="relative group flex-shrink-0 w-64 transition-all duration-300 ease-out"
        onMouseEnter={() => setHoveredId(anime.id)}
        onMouseLeave={() => setHoveredId(null)}
        style={{
          transform: isHovered ? 'scale(1.15) translateY(-10px)' : 'scale(1)',
          zIndex: isHovered ? 10 : 1,
        }}
      >
        <div className="relative overflow-hidden rounded-lg shadow-card hover:shadow-glow">
          <img 
            src={anime.coverImage} 
            alt={anime.title}
            className="w-full h-96 object-cover transition-transform duration-300"
          />
          
          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Content overlay on hover */}
          <div className={`absolute inset-x-0 bottom-0 p-4 transform transition-all duration-300 ${
            isHovered ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}>
            <h3 className="text-lg font-bold text-foreground mb-2 line-clamp-1">
              {anime.title}
            </h3>
            
            <div className="flex flex-wrap gap-1 mb-3">
              {anime.genres.slice(0, 2).map(genre => (
                <Badge key={genre} variant="secondary" className="text-xs">
                  {genre}
                </Badge>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button size="sm" className="gradient-primary flex-1">
                <Play className="h-4 w-4 mr-1" fill="currentColor" />
                Play
              </Button>
              <Button 
                size="sm" 
                variant="outline" 
                onClick={(e) => handleWatchlist(anime.id, e)}
              >
                {isInWatchlist ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </div>
      </Link>
    );
  };

  const AnimeRow = ({ title, animes }: { title: string; animes: typeof movieAnimes }) => (
    <div className="mb-12">
      <h2 className="text-2xl font-bold text-foreground mb-4 px-4 md:px-8">
        {title}
      </h2>
      <div className="relative px-4 md:px-8">
        <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-4 -mx-4 px-4 md:mx-0 md:px-0">
          {animes.map(anime => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Featured Hero Section */}
      {featured && (
        <div className="relative h-[70vh] overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={featured.coverImage} 
              alt={featured.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/50 to-transparent" />
          </div>

          <div className="relative container h-full flex items-end pb-16">
            <div className="max-w-2xl">
              <h1 className="text-5xl md:text-7xl font-display font-bold text-foreground mb-4 animate-fade-in">
                {featured.title}
              </h1>
              
              <p className="text-lg text-muted-foreground mb-6 line-clamp-3 animate-fade-in">
                {featured.synopsis}
              </p>

              <div className="flex flex-wrap gap-2 mb-6 animate-fade-in">
                {featured.genres.map(genre => (
                  <Badge key={genre} variant="secondary" className="text-sm">
                    {genre}
                  </Badge>
                ))}
              </div>

              <div className="flex gap-4 animate-fade-in">
                <Link to={`/anime/${featured.slug}`}>
                  <Button size="lg" className="gradient-primary">
                    <Play className="h-5 w-5 mr-2" fill="currentColor" />
                    Watch Now
                  </Button>
                </Link>
                <Link to={`/anime/${featured.slug}`}>
                  <Button size="lg" variant="outline">
                    <Info className="h-5 w-5 mr-2" />
                    More Info
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Content Rows */}
      <div className="py-8">
        <AnimeRow title="Trending Now" animes={trending} />
        <AnimeRow title="New Releases" animes={newReleases} />
        <AnimeRow title="Popular Movies" animes={popular} />
      </div>
    </div>
  );
}
