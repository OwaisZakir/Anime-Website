import { useParams, Link, Navigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { useAnime } from '@/contexts/AnimeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Play, Bookmark, Heart, Share2, Calendar, TvMinimal } from 'lucide-react';
import { toast } from 'sonner';

export default function AnimeDetails() {
  const { slug } = useParams();
  const { getAnimeBySlug, getEpisodesByAnimeId, addToWatchlist, removeFromWatchlist, isInWatchlist, addToFavorites, removeFromFavorites, isInFavorites } = useAnime();
  const { isAuthenticated } = useAuth();

  const anime = getAnimeBySlug(slug || '');
  
  if (!anime) {
    return <Navigate to="/404" />;
  }

  const episodes = getEpisodesByAnimeId(anime.id);
  const inWatchlist = isInWatchlist(anime.id);
  const inFavorites = isInFavorites(anime.id);

  const handleWatchlist = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add to watchlist');
      return;
    }
    if (inWatchlist) {
      removeFromWatchlist(anime.id);
      toast.success('Removed from watchlist');
    } else {
      addToWatchlist(anime.id);
      toast.success('Added to watchlist');
    }
  };

  const handleFavorites = () => {
    if (!isAuthenticated) {
      toast.error('Please login to add to favorites');
      return;
    }
    if (inFavorites) {
      removeFromFavorites(anime.id);
      toast.success('Removed from favorites');
    } else {
      addToFavorites(anime.id);
      toast.success('Added to favorites');
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: anime.title,
        text: anime.synopsis,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      {/* Hero Banner */}
      <div className="relative h-[500px] overflow-hidden">
        <img
          src={anime.coverImage}
          alt={anime.title}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-transparent" />
      </div>

      <div className="container -mt-32 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Poster */}
          <div className="md:col-span-1">
            <img
              src={anime.coverImage}
              alt={anime.title}
              className="w-full rounded-lg shadow-card glow-primary"
            />
          </div>

          {/* Details */}
          <div className="md:col-span-2 space-y-6">
            <div>
              <h1 className="text-5xl font-display font-bold mb-4">{anime.title}</h1>
              <div className="flex flex-wrap gap-2 mb-4">
                {anime.genres.map(genre => (
                  <Badge key={genre} variant="secondary">{genre}</Badge>
                ))}
              </div>
              <p className="text-lg text-muted-foreground">{anime.synopsis}</p>
            </div>

            <div className="flex flex-wrap gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span><span className="text-muted-foreground">Year:</span> {anime.year}</span>
              </div>
              <div className="flex items-center gap-2">
                <TvMinimal className="h-4 w-4 text-muted-foreground" />
                <span><span className="text-muted-foreground">Episodes:</span> {anime.episodesCount}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Status:</span>{' '}
                <Badge variant={anime.status === 'ongoing' ? 'default' : 'secondary'}>
                  {anime.status}
                </Badge>
              </div>
            </div>

            <div className="flex flex-wrap gap-4">
              {episodes.length > 0 && (
                <Link to={`/watch/${anime.slug}/1`}>
                  <Button size="lg" className="gradient-primary">
                    <Play className="mr-2 h-5 w-5" fill="currentColor" />
                    Watch Now
                  </Button>
                </Link>
              )}
              <Button
                size="lg"
                variant="outline"
                onClick={handleWatchlist}
                className={inWatchlist ? 'border-primary text-primary' : ''}
              >
                <Bookmark className={`mr-2 h-5 w-5 ${inWatchlist ? 'fill-current' : ''}`} />
                {inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleFavorites}
                className={inFavorites ? 'border-accent text-accent' : ''}
              >
                <Heart className={`mr-2 h-5 w-5 ${inFavorites ? 'fill-current' : ''}`} />
                {inFavorites ? 'Favorited' : 'Add to Favorites'}
              </Button>
              <Button size="lg" variant="outline" onClick={handleShare}>
                <Share2 className="mr-2 h-5 w-5" />
                Share
              </Button>
            </div>
          </div>
        </div>

        {/* Episodes List */}
        <div className="mt-16 mb-16">
          <h2 className="text-3xl font-display font-bold mb-6">Episodes</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {episodes.map(episode => (
              <Link
                key={episode.id}
                to={`/watch/${anime.slug}/${episode.number}`}
                className="group"
              >
                <div className="rounded-lg border border-border bg-card p-4 transition-all hover:border-primary hover:shadow-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Episode {episode.number}</p>
                      <h3 className="font-semibold group-hover:text-primary transition-colors">
                        {episode.title}
                      </h3>
                    </div>
                    <Play className="h-5 w-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    {Math.floor(episode.duration / 60)} min
                  </p>
                </div>
              </Link>
            ))}
          </div>
          
          {episodes.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              No episodes available yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
