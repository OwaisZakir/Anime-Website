import { Header } from '@/components/Header';
import { AnimeCard } from '@/components/AnimeCard';
import { useAnime } from '@/contexts/AnimeContext';
import { useAuth } from '@/contexts/AuthContext';
import { ArrowRight, TrendingUp, Clock, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function Home() {
  const { animes, episodes, getContinueWatching } = useAnime();
  const { isAuthenticated } = useAuth();

  const featuredAnime = animes[0];
  const continueWatching = getContinueWatching();
  const latestEpisodes = episodes.slice(0, 3);
  const trendingAnimes = animes.slice(0, 6);

  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      {featuredAnime && (
        <section className="relative h-[600px] overflow-hidden">
          <div className="absolute inset-0">
            <img
              src={featuredAnime.coverImage}
              alt={featuredAnime.title}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
          </div>
          
          <div className="container relative h-full flex items-center">
            <div className="max-w-2xl space-y-6 animate-fade-in">
              <div className="inline-block">
                <span className="gradient-primary px-4 py-1.5 rounded-full text-sm font-semibold">
                  Featured
                </span>
              </div>
              <h1 className="text-6xl font-display font-bold leading-tight">
                {featuredAnime.title}
              </h1>
              <p className="text-xl text-muted-foreground">
                {featuredAnime.synopsis}
              </p>
              <div className="flex flex-wrap gap-2">
                {featuredAnime.genres.map((genre) => (
                  <span
                    key={genre}
                    className="px-3 py-1 rounded-full bg-card border border-border text-sm"
                  >
                    {genre}
                  </span>
                ))}
              </div>
              <div className="flex gap-4">
                <Link to={`/anime/${featuredAnime.slug}`}>
                  <Button size="lg" className="gradient-primary text-lg px-8">
                    Watch Now
                  </Button>
                </Link>
                <Link to="/anime">
                  <Button size="lg" variant="outline" className="text-lg">
                    Browse All
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Continue Watching */}
      {isAuthenticated && continueWatching.length > 0 && (
        <section className="container py-16">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-primary" />
              <h2 className="text-3xl font-display font-bold">Continue Watching</h2>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {continueWatching.map(progress => {
              const episode = episodes.find(e => e.id === progress.episodeId);
              const anime = animes.find(a => a.id === progress.animeId);
              if (!episode || !anime) return null;
              
              const progressPercent = (progress.currentTime / progress.duration) * 100;

              return (
                <Link
                  key={progress.episodeId}
                  to={`/watch/${anime.slug}/${episode.number}`}
                  className="group"
                >
                  <div className="relative aspect-[2/3] rounded-lg overflow-hidden shadow-card hover:shadow-glow transition-all duration-300 mb-3">
                    <img 
                      src={anime.coverImage} 
                      alt={anime.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center">
                        <Play className="h-8 w-8 text-primary-foreground" />
                      </div>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted">
                      <div 
                        className="h-full bg-primary" 
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>
                  <h3 className="font-semibold text-sm mb-1 line-clamp-1">{anime.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-1">
                    Episode {episode.number}: {episode.title}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Latest Episodes */}
      <section className="container py-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Clock className="h-8 w-8 text-primary" />
            <h2 className="text-3xl font-display font-bold">Latest Episodes</h2>
          </div>
          <Link to="/anime">
            <Button variant="ghost" className="group">
              View All
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {latestEpisodes.map((episode) => {
            const anime = animes.find(a => a.id === episode.animeId);
            if (!anime) return null;
            return (
              <Link
                key={episode.id}
                to={`/watch/${anime.slug}/${episode.number}`}
                className="group"
              >
                <div className="relative overflow-hidden rounded-lg shadow-card transition-all duration-300 hover:scale-105 hover:shadow-xl glow-primary">
                  <div className="aspect-video w-full overflow-hidden bg-muted">
                    <img
                      src={anime.coverImage}
                      alt={anime.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <h3 className="font-semibold text-lg">{anime.title}</h3>
                    <p className="text-sm text-muted-foreground">{episode.title}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Trending */}
      <section className="container py-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-accent" />
            <h2 className="text-3xl font-display font-bold">Trending Now</h2>
          </div>
          <Link to="/anime">
            <Button variant="ghost" className="group">
              View All
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          {trendingAnimes.map((anime) => (
            <AnimeCard key={anime.id} {...anime} />
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border mt-16">
        <div className="container py-8">
          <p className="text-center text-muted-foreground">
            © 2024 AnimeStream. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
