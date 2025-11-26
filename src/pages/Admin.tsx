import { Navigate } from 'react-router-dom';
import { Header } from '@/components/Header';
import { useAuth } from '@/contexts/AuthContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield } from 'lucide-react';
import { AnimeManager } from '@/components/admin/AnimeManager';
import { EpisodeManagerEnhanced } from '@/components/admin/EpisodeManagerEnhanced';

export default function Admin() {
  const { isAdmin } = useAuth();

  if (!isAdmin) {
    return <Navigate to="/" />;
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="container py-8">
        <div className="flex items-center gap-3 mb-8">
          <Shield className="h-8 w-8 text-accent" />
          <h1 className="text-4xl font-display font-bold">Admin Panel</h1>
        </div>

        <Tabs defaultValue="anime" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="anime">Manage Anime</TabsTrigger>
            <TabsTrigger value="episodes">Manage Episodes</TabsTrigger>
          </TabsList>

          <TabsContent value="anime">
            <AnimeManager />
          </TabsContent>

          <TabsContent value="episodes">
            <EpisodeManagerEnhanced />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
