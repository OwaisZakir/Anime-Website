import { useState, useEffect } from 'react';
import { Header } from '@/components/Header';
import { useAuth } from '@/contexts/AuthContext';
import { useAnime } from '@/contexts/AnimeContext';
import { useProfile } from '@/hooks/useProfile';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Navigate, Link } from 'react-router-dom';
import { Clock, TrendingUp, User, Settings } from 'lucide-react';
import { toast } from 'sonner';

export default function Profile() {
  const { user, isAuthenticated, userRole } = useAuth();
  const { profile, updateProfile } = useProfile();
  const { animes, episodes, getWatchHistory, getWatchStatistics } = useAnime();
  const [name, setName] = useState('');

  useEffect(() => {
    if (profile) {
      setName(profile.name);
    }
  }, [profile]);

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  const watchHistory = getWatchHistory();
  const statistics = getWatchStatistics();

  const recentWatchHistory = watchHistory.slice(0, 10).map(h => {
    const episode = episodes.find(e => e.id === h.episodeId);
    const anime = animes.find(a => a.id === h.animeId);
    return { ...h, episode, anime };
  }).filter(h => h.episode && h.anime);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const handleUpdateProfile = async () => {
    const { error } = await updateProfile({ name });
    if (!error) {
      toast.success('Profile updated successfully!');
    } else {
      toast.error('Failed to update profile');
    }
  };

  return (
    <div className="min-h-screen">
      <Header />

      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold mb-2">My Profile</h1>
          <p className="text-muted-foreground">Manage your account and view your anime statistics</p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">
              <TrendingUp className="mr-2 h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="history">
              <Clock className="mr-2 h-4 w-4" />
              Watch History
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="mr-2 h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-3">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Episodes Watched</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{statistics.totalEpisodesWatched}</div>
                  <p className="text-xs text-muted-foreground">Total episodes completed</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Watch Time</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{formatDuration(statistics.totalWatchTime)}</div>
                  <p className="text-xs text-muted-foreground">Time spent watching</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Top Genre</CardTitle>
                  <User className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {statistics.favoriteGenres[0]?.genre || 'N/A'}
                  </div>
                  <p className="text-xs text-muted-foreground">Most watched genre</p>
                </CardContent>
              </Card>
            </div>

            {statistics.favoriteGenres.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Favorite Genres</CardTitle>
                  <CardDescription>Your most watched anime genres</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {statistics.favoriteGenres.map((genre, index) => (
                      <div key={genre.genre} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="font-semibold text-primary">#{index + 1}</span>
                          <span>{genre.genre}</span>
                        </div>
                        <span className="text-muted-foreground">{genre.count} episodes</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Recent Watch History</CardTitle>
                <CardDescription>Your recently watched episodes</CardDescription>
              </CardHeader>
              <CardContent>
                {recentWatchHistory.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">No watch history yet. Start watching some anime!</p>
                ) : (
                  <div className="space-y-4">
                    {recentWatchHistory.map((item) => (
                      <Link 
                        key={item.episodeId} 
                        to={`/watch/${item.anime!.slug}/${item.episode!.number}`}
                        className="flex items-center gap-4 p-4 rounded-lg border border-border hover:border-primary transition-colors"
                      >
                        <img 
                          src={item.anime!.coverImage} 
                          alt={item.anime!.title}
                          className="w-16 h-24 object-cover rounded"
                        />
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.anime!.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            Episode {item.episode!.number}: {item.episode!.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(item.watchedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Account Settings</CardTitle>
                <CardDescription>Update your account information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input 
                    id="name" 
                    value={name} 
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input 
                    id="email" 
                    value={profile?.email} 
                    disabled
                  />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Input 
                    value={userRole || 'user'} 
                    disabled
                  />
                </div>
                <Button onClick={handleUpdateProfile} className="gradient-primary">
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
