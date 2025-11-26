import { useState } from 'react';
import { useAnime } from '@/contexts/AnimeContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Pencil, Trash2, Video, Subtitles, X, FastForward } from 'lucide-react';
import { toast } from 'sonner';

interface VideoQuality {
  quality: '360p' | '480p' | '720p' | '1080p';
  url: string;
}

interface Subtitle {
  language: string;
  url: string;
}

export const EpisodeManagerEnhanced = () => {
  const { animes, episodes, addEpisode, updateEpisode, deleteEpisode, addNotification, isInWatchlist } = useAnime();
  const { isAuthenticated } = useAuth();
  const [editingEpisode, setEditingEpisode] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    animeId: '',
    title: '',
    number: 1,
    videoUrl: '',
    duration: 1400,
    videoQualities: [] as VideoQuality[],
    subtitles: [] as Subtitle[],
    skipTimes: {
      introStart: undefined as number | undefined,
      introEnd: undefined as number | undefined,
      outroStart: undefined as number | undefined
    }
  });

  const [newQuality, setNewQuality] = useState<VideoQuality>({
    quality: '720p',
    url: ''
  });

  const [newSubtitle, setNewSubtitle] = useState<Subtitle>({
    language: '',
    url: ''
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
      duration: episode.duration,
      videoQualities: episode.videoQualities || [],
      subtitles: episode.subtitles || [],
      skipTimes: episode.skipTimes || {
        introStart: undefined,
        introEnd: undefined,
        outroStart: undefined
      }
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
      duration: 1400,
      videoQualities: [],
      subtitles: [],
      skipTimes: {
        introStart: undefined,
        introEnd: undefined,
        outroStart: undefined
      }
    });
    setNewQuality({ quality: '720p', url: '' });
    setNewSubtitle({ language: '', url: '' });
  };

  const addQuality = () => {
    if (newQuality.url) {
      setFormData({
        ...formData,
        videoQualities: [...formData.videoQualities, newQuality]
      });
      setNewQuality({ quality: '720p', url: '' });
      toast.success('Quality option added');
    }
  };

  const removeQuality = (index: number) => {
    setFormData({
      ...formData,
      videoQualities: formData.videoQualities.filter((_, i) => i !== index)
    });
  };

  const addSubtitle = () => {
    if (newSubtitle.language && newSubtitle.url) {
      setFormData({
        ...formData,
        subtitles: [...formData.subtitles, newSubtitle]
      });
      setNewSubtitle({ language: '', url: '' });
      toast.success('Subtitle added');
    }
  };

  const removeSubtitle = (index: number) => {
    setFormData({
      ...formData,
      subtitles: formData.subtitles.filter((_, i) => i !== index)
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
        
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingEpisode ? 'Edit Episode' : 'Add New Episode'}</DialogTitle>
          </DialogHeader>
          
          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="quality">
                <Video className="h-4 w-4 mr-2" />
                Quality
              </TabsTrigger>
              <TabsTrigger value="subtitles">
                <Subtitles className="h-4 w-4 mr-2" />
                Subtitles
              </TabsTrigger>
              <TabsTrigger value="skip">
                <FastForward className="h-4 w-4 mr-2" />
                Skip Times
              </TabsTrigger>
            </TabsList>

            <form onSubmit={handleSubmit}>
              <TabsContent value="basic" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="animeId">Anime *</Label>
                  <Select value={formData.animeId} onValueChange={(value) => setFormData({...formData, animeId: value})} required>
                    <SelectTrigger id="animeId">
                      <SelectValue placeholder="Select anime" />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border z-50">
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
                  <Label htmlFor="videoUrl">Default Video URL *</Label>
                  <Input
                    id="videoUrl"
                    type="url"
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({...formData, videoUrl: e.target.value})}
                    required
                  />
                  <p className="text-xs text-muted-foreground">This is the fallback video URL</p>
                </div>
              </TabsContent>

              <TabsContent value="quality" className="space-y-4">
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Select value={newQuality.quality} onValueChange={(value: any) => setNewQuality({...newQuality, quality: value})}>
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-background border-border z-50">
                        <SelectItem value="360p">360p</SelectItem>
                        <SelectItem value="480p">480p</SelectItem>
                        <SelectItem value="720p">720p</SelectItem>
                        <SelectItem value="1080p">1080p</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input
                      placeholder="Video URL for this quality"
                      value={newQuality.url}
                      onChange={(e) => setNewQuality({...newQuality, url: e.target.value})}
                      className="flex-1"
                    />
                    <Button type="button" onClick={addQuality} variant="outline">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {formData.videoQualities.length > 0 && (
                    <div className="space-y-2">
                      <Label>Added Quality Options</Label>
                      {formData.videoQualities.map((quality, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                          <span className="font-semibold w-16">{quality.quality}</span>
                          <span className="text-sm text-muted-foreground flex-1 truncate">{quality.url}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeQuality(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="subtitles" className="space-y-4">
                <div className="space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Language (e.g., English, Spanish)"
                      value={newSubtitle.language}
                      onChange={(e) => setNewSubtitle({...newSubtitle, language: e.target.value})}
                      className="w-48"
                    />
                    <Input
                      placeholder="Subtitle file URL (.vtt or .srt)"
                      value={newSubtitle.url}
                      onChange={(e) => setNewSubtitle({...newSubtitle, url: e.target.value})}
                      className="flex-1"
                    />
                    <Button type="button" onClick={addSubtitle} variant="outline">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  {formData.subtitles.length > 0 && (
                    <div className="space-y-2">
                      <Label>Added Subtitles</Label>
                      {formData.subtitles.map((subtitle, index) => (
                        <div key={index} className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                          <span className="font-semibold w-32">{subtitle.language}</span>
                          <span className="text-sm text-muted-foreground flex-1 truncate">{subtitle.url}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeSubtitle(index)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="skip" className="space-y-4">
                <div className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Configure intro and outro skip times (in seconds). Leave empty to disable skip buttons.
                  </p>
                  
                  <div className="space-y-4 p-4 border border-border rounded-lg">
                    <h3 className="font-semibold">Intro Skip</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="introStart">Intro Start (seconds)</Label>
                        <Input
                          id="introStart"
                          type="number"
                          placeholder="e.g., 0"
                          value={formData.skipTimes.introStart ?? ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            skipTimes: {
                              ...formData.skipTimes,
                              introStart: e.target.value ? parseFloat(e.target.value) : undefined
                            }
                          })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="introEnd">Intro End (seconds)</Label>
                        <Input
                          id="introEnd"
                          type="number"
                          placeholder="e.g., 90"
                          value={formData.skipTimes.introEnd ?? ''}
                          onChange={(e) => setFormData({
                            ...formData,
                            skipTimes: {
                              ...formData.skipTimes,
                              introEnd: e.target.value ? parseFloat(e.target.value) : undefined
                            }
                          })}
                        />
                      </div>
                    </div>
                    {formData.skipTimes.introStart !== undefined && formData.skipTimes.introEnd !== undefined && (
                      <p className="text-xs text-muted-foreground">
                        Skip button will appear from {formData.skipTimes.introStart}s to {formData.skipTimes.introEnd}s
                      </p>
                    )}
                  </div>

                  <div className="space-y-4 p-4 border border-border rounded-lg">
                    <h3 className="font-semibold">Outro Skip</h3>
                    <div className="space-y-2">
                      <Label htmlFor="outroStart">Outro Start (seconds)</Label>
                      <Input
                        id="outroStart"
                        type="number"
                        placeholder="e.g., 1320"
                        value={formData.skipTimes.outroStart ?? ''}
                        onChange={(e) => setFormData({
                          ...formData,
                          skipTimes: {
                            ...formData.skipTimes,
                            outroStart: e.target.value ? parseFloat(e.target.value) : undefined
                          }
                        })}
                      />
                      <p className="text-xs text-muted-foreground">
                        When the outro starts (typically the ending song)
                      </p>
                    </div>
                    {formData.skipTimes.outroStart !== undefined && (
                      <p className="text-xs text-muted-foreground">
                        Skip button will appear from {formData.skipTimes.outroStart}s onwards
                      </p>
                    )}
                  </div>

                  <div className="p-4 bg-muted rounded-lg">
                    <h4 className="font-medium mb-2">Tips:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                      <li>Set intro times for opening themes (usually 0-90s)</li>
                      <li>Set outro start for ending themes (episode duration - 90s)</li>
                      <li>Times should be in seconds</li>
                      <li>Users can press 'S' to skip when buttons appear</li>
                    </ul>
                  </div>
                </div>
              </TabsContent>

              <div className="mt-6">
                <Button type="submit" className="w-full gradient-primary">
                  {editingEpisode ? 'Update Episode' : 'Add Episode'}
                </Button>
              </div>
            </form>
          </Tabs>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4">
        {episodes.map(episode => {
          const anime = animes.find(a => a.id === episode.animeId);
          return (
            <Card key={episode.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">
                      {anime?.title} - Episode {episode.number}
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">{episode.title}</p>
                    <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                      <span>Duration: {Math.floor(episode.duration / 60)} min</span>
                      {episode.videoQualities && episode.videoQualities.length > 0 && (
                        <span className="flex items-center gap-1">
                          <Video className="h-3 w-3" />
                          {episode.videoQualities.length} quality options
                        </span>
                      )}
                      {episode.subtitles && episode.subtitles.length > 0 && (
                        <span className="flex items-center gap-1">
                          <Subtitles className="h-3 w-3" />
                          {episode.subtitles.length} subtitle(s)
                        </span>
                      )}
                      {episode.skipTimes && (episode.skipTimes.introStart !== undefined || episode.skipTimes.outroStart !== undefined) && (
                        <span className="text-primary">⚡ Skip times configured</span>
                      )}
                    </div>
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
