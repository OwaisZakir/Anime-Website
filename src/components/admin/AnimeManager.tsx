import { useState } from 'react';
import { useAnime } from '@/contexts/AnimeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export const AnimeManager = () => {
  const { animes, addAnime, updateAnime, deleteAnime } = useAnime();
  const [editingAnime, setEditingAnime] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    synopsis: '',
    genres: '',
    coverImage: '',
    status: 'ongoing',
    year: new Date().getFullYear(),
    episodesCount: 0
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const animeData = {
      ...formData,
      genres: formData.genres.split(',').map(g => g.trim()),
    };

    if (editingAnime) {
      updateAnime(editingAnime.id, animeData);
      toast.success('Anime updated successfully');
    } else {
      addAnime(animeData);
      toast.success('Anime added successfully');
    }

    resetForm();
    setDialogOpen(false);
  };

  const handleEdit = (anime: any) => {
    setEditingAnime(anime);
    setFormData({
      title: anime.title,
      slug: anime.slug,
      synopsis: anime.synopsis,
      genres: anime.genres.join(', '),
      coverImage: anime.coverImage,
      status: anime.status,
      year: anime.year,
      episodesCount: anime.episodesCount
    });
    setDialogOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this anime?')) {
      deleteAnime(id);
      toast.success('Anime deleted successfully');
    }
  };

  const resetForm = () => {
    setEditingAnime(null);
    setFormData({
      title: '',
      slug: '',
      synopsis: '',
      genres: '',
      coverImage: '',
      status: 'ongoing',
      year: new Date().getFullYear(),
      episodesCount: 0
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
            Add New Anime
          </Button>
        </DialogTrigger>
        
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingAnime ? 'Edit Anime' : 'Add New Anime'}</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="slug">Slug *</Label>
                <Input
                  id="slug"
                  value={formData.slug}
                  onChange={(e) => setFormData({...formData, slug: e.target.value})}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="synopsis">Synopsis *</Label>
              <Textarea
                id="synopsis"
                value={formData.synopsis}
                onChange={(e) => setFormData({...formData, synopsis: e.target.value})}
                required
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="genres">Genres (comma separated) *</Label>
              <Input
                id="genres"
                value={formData.genres}
                onChange={(e) => setFormData({...formData, genres: e.target.value})}
                placeholder="Action, Sci-Fi, Drama"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="coverImage">Cover Image URL *</Label>
              <Input
                id="coverImage"
                type="url"
                value={formData.coverImage}
                onChange={(e) => setFormData({...formData, coverImage: e.target.value})}
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="year">Year</Label>
                <Input
                  id="year"
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData({...formData, year: parseInt(e.target.value)})}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="episodesCount">Episodes</Label>
                <Input
                  id="episodesCount"
                  type="number"
                  value={formData.episodesCount}
                  onChange={(e) => setFormData({...formData, episodesCount: parseInt(e.target.value)})}
                  required
                />
              </div>
            </div>

            <Button type="submit" className="w-full gradient-primary">
              {editingAnime ? 'Update Anime' : 'Add Anime'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <div className="grid gap-4">
        {animes.map(anime => (
          <Card key={anime.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex gap-4">
                  <img src={anime.coverImage} alt={anime.title} className="w-20 h-28 object-cover rounded" />
                  <div>
                    <CardTitle className="mb-2">{anime.title}</CardTitle>
                    <p className="text-sm text-muted-foreground mb-2">{anime.synopsis}</p>
                    <div className="flex flex-wrap gap-2 text-sm">
                      <span>{anime.genres.join(', ')}</span>
                      <span>•</span>
                      <span>{anime.year}</span>
                      <span>•</span>
                      <span>{anime.status}</span>
                      <span>•</span>
                      <span>{anime.episodesCount} episodes</span>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="icon" onClick={() => handleEdit(anime)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button variant="destructive" size="icon" onClick={() => handleDelete(anime.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  );
};
