import { Header } from '@/components/Header';
import { useAnime } from '@/contexts/AnimeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { 
  BarChart3, 
  Clock, 
  TrendingUp, 
  Award, 
  Film,
  Calendar,
  Target,
  Sparkles
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

export default function Analytics() {
  const { isAuthenticated } = useAuth();
  const { getWatchStatistics, getWatchHistory, animes, episodes } = useAnime();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const statistics = getWatchStatistics();
  const watchHistory = getWatchHistory();

  // Calculate completion rates
  const completionRates = animes.map(anime => {
    const animeEpisodes = episodes.filter(ep => ep.animeId === anime.id);
    const watchedEpisodes = watchHistory.filter(h => 
      animeEpisodes.some(ep => ep.id === h.episodeId)
    ).length;
    const completionRate = animeEpisodes.length > 0 
      ? (watchedEpisodes / animeEpisodes.length) * 100 
      : 0;
    
    return {
      anime,
      watched: watchedEpisodes,
      total: animeEpisodes.length,
      completionRate: Math.round(completionRate)
    };
  }).filter(item => item.watched > 0)
    .sort((a, b) => b.completionRate - a.completionRate);

  // Calculate viewing patterns
  const viewingPatternsByDay = watchHistory.reduce((acc, history) => {
    const date = new Date(history.watchedAt);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
    acc[dayName] = (acc[dayName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const viewingPatternsByMonth = watchHistory.reduce((acc, history) => {
    const date = new Date(history.watchedAt);
    const monthName = date.toLocaleDateString('en-US', { month: 'short' });
    acc[monthName] = (acc[monthName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Find most active day
  const mostActiveDay = Object.entries(viewingPatternsByDay)
    .sort(([, a], [, b]) => b - a)[0];

  // Calculate average episodes per day
  const oldestWatch = watchHistory.length > 0 
    ? new Date(watchHistory[watchHistory.length - 1].watchedAt)
    : new Date();
  const daysSinceStart = Math.max(
    Math.floor((Date.now() - oldestWatch.getTime()) / (1000 * 60 * 60 * 24)),
    1
  );
  const avgEpisodesPerDay = (watchHistory.length / daysSinceStart).toFixed(1);

  // Format watch time
  const formatWatchTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="container py-8">
        {/* Hero Section */}
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-4 bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl border border-primary/20">
              <BarChart3 className="h-10 w-10 text-primary" />
            </div>
            <div>
              <h1 className="text-5xl font-display font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent">
                Watch Analytics
              </h1>
              <p className="text-muted-foreground text-lg mt-1">
                Your complete viewing statistics and patterns
              </p>
            </div>
          </div>
        </div>

        {watchHistory.length === 0 ? (
          <div className="text-center py-20 animate-scale-in">
            <BarChart3 className="h-20 w-20 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h2 className="text-3xl font-display font-bold mb-2">No Data Yet</h2>
            <p className="text-muted-foreground text-lg">
              Start watching anime to see your analytics!
            </p>
          </div>
        ) : (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-fade-in">
              <Card className="hover-scale cursor-default border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Episodes</CardTitle>
                  <Film className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary font-display">
                    {statistics.totalEpisodesWatched}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {avgEpisodesPerDay} episodes/day average
                  </p>
                </CardContent>
              </Card>

              <Card className="hover-scale cursor-default border-secondary/20 bg-gradient-to-br from-secondary/5 to-transparent">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Watch Time</CardTitle>
                  <Clock className="h-4 w-4 text-secondary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-secondary font-display">
                    {formatWatchTime(statistics.totalWatchTime)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Total viewing time
                  </p>
                </CardContent>
              </Card>

              <Card className="hover-scale cursor-default border-accent/20 bg-gradient-to-br from-accent/5 to-transparent">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Top Genre</CardTitle>
                  <TrendingUp className="h-4 w-4 text-accent" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-accent font-display">
                    {statistics.favoriteGenres[0]?.genre || 'N/A'}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {statistics.favoriteGenres[0]?.count || 0} episodes watched
                  </p>
                </CardContent>
              </Card>

              <Card className="hover-scale cursor-default border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Most Active</CardTitle>
                  <Calendar className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-primary font-display">
                    {mostActiveDay?.[0] || 'N/A'}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {mostActiveDay?.[1] || 0} episodes watched
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Genre Breakdown */}
            <Card className="mb-8 animate-fade-in" style={{ animationDelay: '100ms' }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-primary" />
                  Favorite Genres
                </CardTitle>
                <CardDescription>Your genre preferences based on watch history</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {statistics.favoriteGenres.slice(0, 5).map((genre, index) => {
                    const percentage = (genre.count / statistics.totalEpisodesWatched) * 100;
                    return (
                      <div key={genre.genre} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="font-semibold">
                              #{index + 1}
                            </Badge>
                            <span className="font-medium">{genre.genre}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {genre.count} episodes ({Math.round(percentage)}%)
                          </span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Completion Rates */}
            <Card className="mb-8 animate-fade-in" style={{ animationDelay: '200ms' }}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-primary" />
                  Completion Rates
                </CardTitle>
                <CardDescription>How much you've completed for each anime</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {completionRates.slice(0, 8).map((item) => (
                    <div key={item.anime.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <img 
                            src={item.anime.coverImage} 
                            alt={item.anime.title}
                            className="w-12 h-16 object-cover rounded"
                          />
                          <div>
                            <p className="font-medium">{item.anime.title}</p>
                            <p className="text-sm text-muted-foreground">
                              {item.watched} / {item.total} episodes
                            </p>
                          </div>
                        </div>
                        <Badge 
                          variant={item.completionRate === 100 ? "default" : "secondary"}
                          className="text-lg font-bold"
                        >
                          {item.completionRate}%
                        </Badge>
                      </div>
                      <Progress value={item.completionRate} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Viewing Patterns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in" style={{ animationDelay: '300ms' }}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    Weekly Pattern
                  </CardTitle>
                  <CardDescription>Episodes watched by day of week</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => {
                      const count = viewingPatternsByDay[day] || 0;
                      const maxCount = Math.max(...Object.values(viewingPatternsByDay));
                      const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
                      
                      return (
                        <div key={day} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="font-medium">{day}</span>
                            <span className="text-muted-foreground">{count} episodes</span>
                          </div>
                          <Progress value={percentage} className="h-2" />
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    Insights
                  </CardTitle>
                  <CardDescription>Your viewing behavior analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                      <p className="text-sm font-medium mb-1">🎯 Consistency</p>
                      <p className="text-muted-foreground text-sm">
                        You watch an average of <strong>{avgEpisodesPerDay}</strong> episodes per day
                      </p>
                    </div>
                    
                    <div className="p-4 rounded-lg bg-secondary/10 border border-secondary/20">
                      <p className="text-sm font-medium mb-1">🏆 Top Achievement</p>
                      <p className="text-muted-foreground text-sm">
                        {completionRates.filter(r => r.completionRate === 100).length} anime completed
                      </p>
                    </div>
                    
                    <div className="p-4 rounded-lg bg-accent/10 border border-accent/20">
                      <p className="text-sm font-medium mb-1">📺 Watch Style</p>
                      <p className="text-muted-foreground text-sm">
                        Most active on <strong>{mostActiveDay?.[0]}</strong>
                      </p>
                    </div>

                    <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                      <p className="text-sm font-medium mb-1">⏱️ Time Investment</p>
                      <p className="text-muted-foreground text-sm">
                        {Math.floor(statistics.totalWatchTime / 3600)} hours of entertainment
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
