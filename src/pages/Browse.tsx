import { Header } from '@/components/Header';
import { LazyAnimeCard } from '@/components/LazyAnimeCard';
import { useAnime } from '@/contexts/AnimeContext';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Filter, SlidersHorizontal } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export default function Browse() {
  const { animes } = useAnime();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('recent');

  // Get all unique genres
  const allGenres = Array.from(
    new Set(animes.flatMap(anime => anime.genres))
  ).sort();

  // Filter and sort animes
  let filteredAnimes = animes.filter(anime => {
    const matchesSearch = anime.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      anime.synopsis.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = selectedGenre === 'all' || anime.genres.includes(selectedGenre);
    const matchesStatus = selectedStatus === 'all' || anime.status === selectedStatus;
    
    return matchesSearch && matchesGenre && matchesStatus;
  });

  // Sort animes
  filteredAnimes = filteredAnimes.sort((a, b) => {
    switch (sortBy) {
      case 'recent':
        return b.year - a.year;
      case 'oldest':
        return a.year - b.year;
      case 'name':
        return a.title.localeCompare(b.title);
      case 'episodes':
        return b.episodesCount - a.episodesCount;
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-5xl font-display font-bold bg-gradient-to-r from-primary via-primary/80 to-primary/60 bg-clip-text text-transparent mb-2">
            Browse Anime
          </h1>
          <p className="text-muted-foreground text-lg">
            Discover your next favorite series from our collection
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8 space-y-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search anime by title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-lg"
            />
          </div>

          {/* Filter Buttons */}
          <div className="flex flex-wrap gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <Filter className="h-4 w-4" />
                  Genre: {selectedGenre === 'all' ? 'All' : selectedGenre}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="max-h-96 overflow-y-auto">
                <DropdownMenuItem onClick={() => setSelectedGenre('all')}>
                  All Genres
                </DropdownMenuItem>
                {allGenres.map(genre => (
                  <DropdownMenuItem key={genre} onClick={() => setSelectedGenre(genre)}>
                    {genre}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  Status: {selectedStatus === 'all' ? 'All' : selectedStatus}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setSelectedStatus('all')}>
                  All Status
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSelectedStatus('ongoing')}>
                  Ongoing
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSelectedStatus('completed')}>
                  Completed
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  Sort: {sortBy === 'recent' ? 'Recent' : sortBy === 'oldest' ? 'Oldest' : sortBy === 'name' ? 'Name' : 'Episodes'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => setSortBy('recent')}>
                  Recent First
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy('oldest')}>
                  Oldest First
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy('name')}>
                  Name (A-Z)
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy('episodes')}>
                  Most Episodes
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {(searchQuery || selectedGenre !== 'all' || selectedStatus !== 'all') && (
              <Button 
                variant="ghost" 
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGenre('all');
                  setSelectedStatus('all');
                }}
              >
                Clear Filters
              </Button>
            )}
          </div>

          {/* Active Filters */}
          <div className="flex flex-wrap gap-2">
            {selectedGenre !== 'all' && (
              <Badge variant="secondary" className="gap-2">
                {selectedGenre}
                <button onClick={() => setSelectedGenre('all')} className="hover:text-destructive">
                  ×
                </button>
              </Badge>
            )}
            {selectedStatus !== 'all' && (
              <Badge variant="secondary" className="gap-2">
                {selectedStatus}
                <button onClick={() => setSelectedStatus('all')} className="hover:text-destructive">
                  ×
                </button>
              </Badge>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="mb-4">
          <p className="text-muted-foreground">
            Showing <strong>{filteredAnimes.length}</strong> of <strong>{animes.length}</strong> anime
          </p>
        </div>

        {/* Anime Grid */}
        {filteredAnimes.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-6 animate-fade-in" style={{ animationDelay: '200ms' }}>
            {filteredAnimes.map((anime, index) => (
              <div key={anime.id} style={{ animationDelay: `${200 + (index * 30)}ms` }}>
                <LazyAnimeCard {...anime} />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h2 className="text-2xl font-display font-bold mb-2">No Results Found</h2>
            <p className="text-muted-foreground mb-4">
              Try adjusting your filters or search query
            </p>
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchQuery('');
                setSelectedGenre('all');
                setSelectedStatus('all');
              }}
            >
              Clear All Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
