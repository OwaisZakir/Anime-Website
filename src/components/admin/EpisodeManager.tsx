import { useState } from 'react';
import { useAnime } from '@/contexts/AnimeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export const EpisodeManager = () => {
  const { animes, episodes, addEpisode, updateEpisode, deleteEpisode, addNotification, isInWatchlist } = useAnime();
  const { isAuthenticated } = useAuth();
  const [editingEpisode, setEditingEpisode] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    animeId: '',
    title: '',
    number: 1,
    videoUrl: '',
    duration: 1400
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (editingEpisode) {
      updateEpisode(editingEpisode.id, formData);
      toast.success('Episode updated successfully');
    } else {
      const newEpisodeId = `e${Date.now()}`;
      addEpisode({ ...formData, id: newEpisodeId } as any);
      
      // Send notification if anime is in user's watchlist
      if (isAuthenticated && isInWatchlist(formData.animeId)) {
        const anime = animes.find(a => a.id === formData.animeId);
        if (anime) {
          addNotification(
            formData.animeId,
            newEpisodeId,
            `New episode of ${anime.title}: Episode ${formData.number} - ${formData.title}`
          );
          toast.success('Episode added and notification sent to watchlist users');
        }
      } else {
        toast.success('Episode added successfully');
      }
    }

    resetForm();
    setDialogOpen(false);
  };

  const handleEdit = (episode: any) => {
    setEditingEpisode(episode);
    setFormData({
      animeId: episode.animeId,
      title: episode.title,
      number: episode.number,
      videoUrl: episode.videoUrl,
      duration: episode.duration
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this episode?')) {
      deleteEpisode(id);
      toast.success('Episode deleted successfully');
    }
  };

  const resetForm = () => {
    setEditingEpisode(null);
    setFormData({
      animeId: '',
      title: '',
      number: 1,
      videoUrl: '',
      duration: 1400
    });
  };

  return (
    <div className="space-y-6">
      <Dialog open={dialogOpen} onOpenChange={(open) => {
        setDialogOpen(open);
        if (!open) resetForm();
      }}>
        <DialogTrigger asChild>
          <Button className="gradient-primary">
            <Plus className="mr-2 h-4 w-4" />
            Add New Episode
          </Button>
        </DialogTrigger>
        
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingEpisode ? 'Edit Episode' : 'Add New Episode'}</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="animeId">Anime *</Label>
              <Select value={formData.animeId} onValueChange={(value) => setFormData({...formData, animeId: value})} required>
                <SelectTrigger id="animeId">
                  <SelectValue placeholder="Select anime" />
                </SelectTrigger>
                <SelectContent>
                  {animes.map(anime => (
                    <SelectItem key={anime.id} value={anime.id}>{anime.title}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="number">Episode Number *</Label>
                <Input
                  id="number"
                  type="number"
                  value={formData.number}
                  onChange={(e) => setFormData({...formData, number: parseInt(e.target.value)})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration (seconds) *</Label>
                <Input
                  id="duration"
                  type="number"
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: parseInt(e.target.value)})}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="title">Episode Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
                placeholder="Ep 1 - Title"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="videoUrl">Video URL *</Label>
              <Input
                id="videoUrl"
                type="url"
                value={formData.videoUrl}
                onChange={(e) => setFormData({...formData, videoUrl: e.target.value})}
                required
              />
            </div>

            <Button type="submit" className="w-full gradient-primary">
              {editingEpisode ? 'Update Episode' : 'Add Episode'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4">
        {episodes.map(episode => {
          const anime = animes.find(a => a.id === episode.animeId);
          return (
            <Card key={episode.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg">
                      {anime?.title} - Episode {episode.number}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{episode.title}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Duration: {Math.floor(episode.duration / 60)} min
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={() => handleEdit(episode)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="destructive" size="icon" onClick={() => handleDelete(episode.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
