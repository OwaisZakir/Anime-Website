import { useState } from 'react';
import { Header } from '@/components/Header';
import { AnimeCard } from '@/components/AnimeCard';
import { useAnime } from '@/contexts/AnimeContext';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Filter } from 'lucide-react';

export default function AnimeList() {
  const { animes } = useAnime();
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [yearFilter, setYearFilter] = useState('all');

  const allGenres = Array.from(new Set(animes.flatMap(anime => anime.genres)));
  const allYears = Array.from(new Set(animes.map(anime => anime.year))).sort((a, b) => b - a);

  const filteredAnimes = animes.filter(anime => {
    const matchesSearch = anime.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         anime.synopsis.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesGenre = genreFilter === 'all' || anime.genres.includes(genreFilter);
    const matchesStatus = statusFilter === 'all' || anime.status === statusFilter;
    const matchesYear = yearFilter === 'all' || anime.year.toString() === yearFilter;

    return matchesSearch && matchesGenre && matchesStatus && matchesYear;
  });

  return (
    <div className="min-h-screen">
      <Header />
      
      <div className="container py-8">
        <h1 className="text-4xl font-display font-bold mb-8">Browse Anime</h1>

        <div className="space-y-6 mb-8">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Filter className="h-4 w-4" />
              <span className="text-sm font-medium">Filters:</span>
            </div>

            <Select value={genreFilter} onValueChange={setGenreFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Genre" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Genres</SelectItem>
                {allGenres.map(genre => (
                  <SelectItem key={genre} value={genre}>{genre}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="ongoing">Ongoing</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>

            <Select value={yearFilter} onValueChange={setYearFilter}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {allYears.map(year => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-muted-foreground">
            {filteredAnimes.length} anime{filteredAnimes.length !== 1 ? 's' : ''} found
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-6">
          {filteredAnimes.map(anime => (
            <AnimeCard key={anime.id} {...anime} />
          ))}
        </div>

        {filteredAnimes.length === 0 && (
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground">No anime found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
