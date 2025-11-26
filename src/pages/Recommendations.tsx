import { Header } from '@/components/Header';
import { LazyAnimeCard } from '@/components/LazyAnimeCard';
import { useAnime } from '@/contexts/AnimeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate, Link } from 'react-router-dom';
import { 
  Sparkles, 
  TrendingUp, 
  Brain, 
  Zap, 
  Target, 
  Play, 
  Gem,
  ChevronRight,
  Activity
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export default function Recommendations() {
  const { isAuthenticated } = useAuth();
  const { getCategorizedRecommendations, getWatchStatistics } = useAnime();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const categories = getCategorizedRecommendations();
  const statistics = getWatchStatistics();

  const getIconForCategory = (iconName: string) => {
    switch (iconName) {
      case 'play': return <Play className="h-5 w-5" />;
      case 'trending': return <TrendingUp className="h-5 w-5" />;
      case 'gem': return <Gem className="h-5 w-5" />;
      default: return <Sparkles className="h-5 w-5" />;
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="container py-8">
        {/* Hero Section */}
        <div className="mb-12 animate-fade-in">
          <div className="flex items-start gap-4 mb-4">
            <div className="p-4 bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl border border-primary/20 shadow-lg">
              <Brain className="h-10 w-10 text-primary" />
            </div>
            <div className="flex-1">
              <h1 className="text-5xl font-display font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent mb-2">
                AI-Powered Recommendations
              </h1>
              <p className="text-muted-foreground text-lg">
                Advanced collaborative filtering & content analysis engine tailored to your taste
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 mt-6">
            <Badge variant="secondary" className="px-4 py-2 hover-scale cursor-default">
              <Zap className="h-3 w-3 mr-2" />
              Collaborative Filtering
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 hover-scale cursor-default">
              <Target className="h-3 w-3 mr-2" />
              Content-Based Analysis
            </Badge>
            <Badge variant="secondary" className="px-4 py-2 hover-scale cursor-default">
              <Activity className="h-3 w-3 mr-2" />
              Real-time Learning
            </Badge>
          </div>
        </div>

        {statistics.totalEpisodesWatched === 0 ? (
          <div className="text-center py-20 animate-scale-in">
            <div className="max-w-md mx-auto">
              <div className="relative inline-block mb-8">
                <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full animate-pulse" />
                <Brain className="h-24 w-24 text-primary mx-auto relative animate-fade-in" />
              </div>
              <h2 className="text-4xl font-display font-bold mb-4 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text text-transparent">
                Start Your AI Journey
              </h2>
              <p className="text-muted-foreground mb-8 text-lg leading-relaxed">
                Watch a few episodes to train your personal AI recommendation engine. 
                The more you watch, the smarter it gets!
              </p>
              <Link to="/browse">
                <Button size="lg" className="gradient-primary shadow-xl hover:shadow-2xl transition-all hover-scale">
                  <Sparkles className="h-5 w-5 mr-2" />
                  Explore Anime
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* AI Analysis Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16 animate-fade-in">
              <div className="group p-6 rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20 hover:border-primary/40 transition-all duration-300 hover-scale">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Brain className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg">AI Analysis</h3>
                </div>
                <p className="text-4xl font-bold text-primary mb-2 font-display">
                  {statistics.totalEpisodesWatched}
                </p>
                <p className="text-sm text-muted-foreground">Episodes analyzed for your profile</p>
              </div>
              
              <div className="group p-6 rounded-2xl bg-gradient-to-br from-secondary/10 via-secondary/5 to-transparent border border-secondary/20 hover:border-secondary/40 transition-all duration-300 hover-scale">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-secondary/10 rounded-lg">
                    <Target className="h-5 w-5 text-secondary" />
                  </div>
                  <h3 className="font-semibold text-lg">Precision</h3>
                </div>
                <p className="text-4xl font-bold text-secondary mb-2 font-display">
                  {statistics.favoriteGenres.length}
                </p>
                <p className="text-sm text-muted-foreground">Genre preferences identified</p>
              </div>
              
              <div className="group p-6 rounded-2xl bg-gradient-to-br from-accent/10 via-accent/5 to-transparent border border-accent/20 hover:border-accent/40 transition-all duration-300 hover-scale">
                <div className="flex items-center gap-3 mb-3">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <Sparkles className="h-5 w-5 text-accent" />
                  </div>
                  <h3 className="font-semibold text-lg">Recommendations</h3>
                </div>
                <p className="text-4xl font-bold text-accent mb-2 font-display">
                  {categories.reduce((acc, cat) => acc + cat.animes.length, 0)}
                </p>
                <p className="text-sm text-muted-foreground">Perfect matches found</p>
              </div>
            </div>

            {/* Recommendation Categories */}
            {categories.map((category, idx) => (
              <section 
                key={category.title} 
                className="mb-16 animate-fade-in"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="flex items-center justify-between mb-6 group">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-xl border border-primary/20 group-hover:border-primary/40 transition-colors">
                      {getIconForCategory(category.icon)}
                    </div>
                    <div>
                      <h2 className="text-3xl font-display font-bold mb-1 flex items-center gap-2">
                        {category.title}
                        <ChevronRight className="h-6 w-6 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                      </h2>
                      <p className="text-muted-foreground">{category.subtitle}</p>
                    </div>
                  </div>
                  
                  {statistics.favoriteGenres.length > 0 && idx === 0 && (
                    <div className="hidden lg:flex gap-2 flex-wrap">
                      {statistics.favoriteGenres.slice(0, 3).map(genre => (
                        <Badge
                          key={genre.genre}
                          variant="outline"
                          className="border-primary/30 hover:border-primary/50 transition-colors hover-scale cursor-default"
                        >
                          {genre.genre}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-6">
                  {category.animes.map((anime, animeIdx) => (
                    <div 
                      key={anime.id}
                      style={{ animationDelay: `${(idx * 100) + (animeIdx * 50)}ms` }}
                    >
                      <LazyAnimeCard {...anime} />
                    </div>
                  ))}
                </div>

                {category.animes.length === 0 && (
                  <div className="text-center py-12 bg-muted/10 rounded-lg border border-dashed border-muted">
                    <p className="text-muted-foreground">
                      No recommendations in this category yet. Keep watching!
                    </p>
                  </div>
                )}
              </section>
            ))}

            {categories.length === 0 && (
              <div className="text-center py-20 animate-fade-in">
                <Sparkles className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-xl text-muted-foreground mb-6">
                  You've explored most of our collection!
                </p>
                <Link to="/browse">
                  <Button variant="outline" size="lg" className="hover-scale">
                    <ChevronRight className="h-4 w-4 mr-2" />
                    Browse All Anime
                  </Button>
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
