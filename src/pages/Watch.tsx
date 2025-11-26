import { useParams, Link, Navigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { VideoPlayer } from '@/components/VideoPlayer';
import { useAnime } from '@/contexts/AnimeContext';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Watch() {
  const { slug, episodeNumber } = useParams();
  const { 
    getAnimeBySlug, 
    getEpisodesByAnimeId, 
    saveWatchProgress, 
    getWatchProgress, 
    addToWatchHistory,
    addBookmark,
    updateBookmark,
    deleteBookmark,
    getBookmarksByEpisode
  } = useAnime();

  const anime = getAnimeBySlug(slug || '');
  
  if (!anime) {
    return <Navigate to="/404" />;
  }

  const episodes = getEpisodesByAnimeId(anime.id);
  const currentEpisode = episodes.find(ep => ep.number === parseInt(episodeNumber || '1'));

  if (!currentEpisode) {
    return <Navigate to={`/anime/${slug}`} />;
  }

  const prevEpisode = episodes.find(ep => ep.number === currentEpisode.number - 1);
  const nextEpisode = episodes.find(ep => ep.number === currentEpisode.number + 1);
  const savedProgress = getWatchProgress(currentEpisode.id);
  const episodeBookmarks = getBookmarksByEpisode(currentEpisode.id);

  const handleTimeUpdate = (currentTime: number, duration: number) => {
    saveWatchProgress(currentEpisode.id, anime.id, currentTime, duration);
  };

  const handleEnded = () => {
    addToWatchHistory(currentEpisode.id, anime.id);
  };

  const handleBookmarkAdd = (timestamp: number, note: string) => {
    addBookmark(currentEpisode.id, anime.id, timestamp, note);
  };

  const handleBookmarkUpdate = (id: string, note: string) => {
    updateBookmark(id, note);
  };

  const handleBookmarkDelete = (id: string) => {
    deleteBookmark(id);
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="container py-8">
        <div className="mb-4">
          <Link to={`/anime/${slug}`} className="text-muted-foreground hover:text-foreground transition-colors">
            ← Back to {anime.title}
          </Link>
        </div>

        <div className="space-y-6">
          {/* Video Player */}
          <VideoPlayer
            videoUrl={currentEpisode.videoUrl}
            videoQualities={currentEpisode.videoQualities}
            subtitles={currentEpisode.subtitles}
            skipTimes={currentEpisode.skipTimes}
            episodeId={currentEpisode.id}
            animeId={anime.id}
            bookmarks={episodeBookmarks}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleEnded}
            onBookmarkAdd={handleBookmarkAdd}
            onBookmarkUpdate={handleBookmarkUpdate}
            onBookmarkDelete={handleBookmarkDelete}
            initialTime={savedProgress?.currentTime || 0}
            nextEpisodeUrl={nextEpisode ? `/watch/${slug}/${nextEpisode.number}` : undefined}
            onAutoPlayNext={nextEpisode ? () => window.location.href = `/watch/${slug}/${nextEpisode.number}` : undefined}
          />

          {/* Episode Info */}
          <div className="space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Episode {currentEpisode.number}</p>
              <h1 className="text-3xl font-display font-bold">{currentEpisode.title}</h1>
            </div>

            {/* Navigation */}
            <div className="flex gap-4">
              {prevEpisode ? (
                <Link to={`/watch/${slug}/${prevEpisode.number}`} className="flex-1">
                  <Button variant="outline" className="w-full">
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Previous Episode
                  </Button>
                </Link>
              ) : (
                <Button variant="outline" className="flex-1" disabled>
                  <ChevronLeft className="mr-2 h-4 w-4" />
                  Previous Episode
                </Button>
              )}

              {nextEpisode ? (
                <Link to={`/watch/${slug}/${nextEpisode.number}`} className="flex-1">
                  <Button className="w-full gradient-primary">
                    Next Episode
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Button className="flex-1" disabled>
                  Next Episode
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {/* All Episodes */}
          <div className="space-y-4">
            <h2 className="text-2xl font-display font-bold">All Episodes</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {episodes.map(episode => (
                <Link
                  key={episode.id}
                  to={`/watch/${slug}/${episode.number}`}
                  className={`rounded-lg border p-4 transition-all hover:border-primary ${
                    episode.number === currentEpisode.number
                      ? 'border-primary bg-primary/10'
                      : 'border-border bg-card'
                  }`}
                >
                  <p className="text-sm text-muted-foreground mb-1">Episode {episode.number}</p>
                  <h3 className="font-semibold text-sm line-clamp-2">{episode.title}</h3>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
