import { useState, useEffect, useRef } from 'react';
import { Search, X, Clock, TrendingUp, Mic, Image as ImageIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAnime } from '@/contexts/AnimeContext';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

interface SearchResult {
  id: string;
  title: string;
  slug: string;
  coverImage: string;
  genres: string[];
  year: number;
  type: string;
}

export const AdvancedSearchBar = () => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [isListening, setIsListening] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { animes, addToSearchHistory } = useAnime();

  // Load search history
  useEffect(() => {
    const history = localStorage.getItem('animestream_search_history');
    if (history) {
      setSearchHistory(JSON.parse(history));
    }
  }, []);

  // Debounce search query (300ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  // Perform search
  useEffect(() => {
    if (debouncedQuery.trim()) {
      const searchResults = performSearch(debouncedQuery);
      setResults(searchResults);
      setIsOpen(true);
    } else {
      setResults([]);
      if (!query) setIsOpen(false);
    }
  }, [debouncedQuery, animes]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcuts (Ctrl/Cmd + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const performSearch = (searchQuery: string): SearchResult[] => {
    const normalizedQuery = searchQuery.toLowerCase().trim();
    
    // Synonyms mapping for better search
    const synonyms: Record<string, string[]> = {
      'action': ['shounen', 'fighting', 'battle', 'combat'],
      'romance': ['love', 'romantic', 'shoujo', 'dating'],
      'comedy': ['funny', 'humor', 'hilarious', 'laugh'],
      'drama': ['serious', 'emotional', 'tragic', 'sad'],
      'fantasy': ['magic', 'magical', 'supernatural', 'wizard'],
      'sci-fi': ['science fiction', 'space', 'futuristic', 'technology']
    };

    // Expand query with synonyms
    let expandedTerms = [normalizedQuery];
    Object.entries(synonyms).forEach(([key, values]) => {
      if (values.some(v => normalizedQuery.includes(v))) {
        expandedTerms.push(key);
      }
      if (normalizedQuery.includes(key)) {
        expandedTerms.push(...values);
      }
    });

    return animes
      .map(anime => {
        let score = 0;
        const title = anime.title.toLowerCase();
        const synopsis = anime.synopsis.toLowerCase();
        const genres = anime.genres.map(g => g.toLowerCase());

        // Exact title match - highest priority
        if (title === normalizedQuery) score += 100;
        else if (title.startsWith(normalizedQuery)) score += 50;
        else if (title.includes(normalizedQuery)) score += 30;

        // Synonym and expanded terms matching
        expandedTerms.forEach(term => {
          if (title.includes(term)) score += 20;
          if (synopsis.includes(term)) score += 10;
          if (genres.some(g => g.includes(term))) score += 15;
        });

        // Year match
        if (anime.year.toString() === normalizedQuery) score += 25;

        // Status match
        if (anime.status.toLowerCase().includes(normalizedQuery)) score += 20;

        return { anime, score };
      })
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map(item => ({
        id: item.anime.id,
        title: item.anime.title,
        slug: item.anime.slug,
        coverImage: item.anime.coverImage,
        genres: item.anime.genres,
        year: item.anime.year,
        type: item.anime.status
      }));
  };

  const handleSearch = (searchQuery: string) => {
    if (!searchQuery.trim()) return;

    // Save to history
    const newHistory = [searchQuery, ...searchHistory.filter(h => h !== searchQuery)].slice(0, 10);
    setSearchHistory(newHistory);
    localStorage.setItem('animestream_search_history', JSON.stringify(newHistory));
    addToSearchHistory(searchQuery);

    setQuery('');
    setIsOpen(false);
    navigate(`/browse?q=${encodeURIComponent(searchQuery)}`);
  };

  const handleSelectResult = (result: SearchResult) => {
    const newHistory = [result.title, ...searchHistory.filter(h => h !== result.title)].slice(0, 10);
    setSearchHistory(newHistory);
    localStorage.setItem('animestream_search_history', JSON.stringify(newHistory));
    
    setQuery('');
    setIsOpen(false);
    navigate(`/anime/${result.slug}`);
  };

  const handleHistorySelect = (historyItem: string) => {
    setQuery(historyItem);
    setIsOpen(true);
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('animestream_search_history');
    toast.success('Search history cleared');
  };

  // Voice search integration
  const startVoiceSearch = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Voice search not supported in this browser');
      return;
    }

    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();

    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      toast.info('🎤 Listening... Speak now');
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      setIsListening(false);
      toast.success(`Heard: "${transcript}"`);
    };

    recognition.onerror = () => {
      setIsListening(false);
      toast.error('Voice search failed');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // Typo correction using Levenshtein distance
  const getSuggestion = (query: string): string | null => {
    if (results.length > 0 || query.length < 3) return null;

    const allTitles = animes.map(a => a.title.toLowerCase());
    const distances = allTitles.map(title => {
      return { title, distance: levenshteinDistance(query.toLowerCase(), title) };
    });

    const closest = distances.sort((a, b) => a.distance - b.distance)[0];
    if (closest && closest.distance <= 3 && closest.distance > 0) {
      return animes.find(a => a.title.toLowerCase() === closest.title)?.title || null;
    }

    return null;
  };

  const levenshteinDistance = (a: string, b: string): number => {
    const matrix: number[][] = [];

    for (let i = 0; i <= b.length; i++) {
      matrix[i] = [i];
    }

    for (let j = 0; j <= a.length; j++) {
      matrix[0][j] = j;
    }

    for (let i = 1; i <= b.length; i++) {
      for (let j = 1; j <= a.length; j++) {
        if (b.charAt(i - 1) === a.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }

    return matrix[b.length][a.length];
  };

  const suggestion = query.length >= 3 && results.length === 0 ? getSuggestion(query) : null;

  return (
    <div className="relative w-full max-w-2xl">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          ref={inputRef}
          type="text"
          placeholder="Search anime... (Ctrl+K)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && query.trim()) {
              handleSearch(query);
            }
          }}
          className="pl-10 pr-20 h-11 bg-card border-border"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={startVoiceSearch}
            disabled={isListening}
            title="Voice Search"
          >
            <Mic className={`h-4 w-4 ${isListening ? 'text-destructive animate-pulse' : ''}`} />
          </Button>
          {query && (
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => {
                setQuery('');
                setIsOpen(false);
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Dropdown with proper z-index and background */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className="absolute top-full mt-2 w-full bg-card border border-border rounded-lg shadow-2xl z-[100] max-h-[500px] overflow-hidden animate-fade-in"
        >
          <ScrollArea className="max-h-[500px]">
            {/* "Did you mean?" Suggestion */}
            {suggestion && (
              <div className="p-3 border-b border-border bg-muted/50">
                <p className="text-sm text-muted-foreground">
                  Did you mean:{' '}
                  <button
                    onClick={() => setQuery(suggestion)}
                    className="text-primary hover:underline font-medium"
                  >
                    {suggestion}
                  </button>
                  ?
                </p>
              </div>
            )}

            {/* Search Results */}
            {results.length > 0 && (
              <div className="p-2 bg-card">
                <p className="text-xs text-muted-foreground px-2 py-1 font-medium">RESULTS</p>
                {results.map((result) => (
                  <button
                    key={result.id}
                    onClick={() => handleSelectResult(result)}
                    className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors"
                  >
                    <img
                      src={result.coverImage}
                      alt={result.title}
                      className="w-12 h-16 object-cover rounded"
                      loading="lazy"
                    />
                    <div className="flex-1 text-left">
                      <p className="font-medium line-clamp-1">{result.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {result.genres.slice(0, 2).join(', ')} • {result.year}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Search History */}
            {query.trim() === '' && searchHistory.length > 0 && (
              <div className="p-2 bg-card">
                <div className="flex items-center justify-between px-2 py-1">
                  <p className="text-xs text-muted-foreground font-medium flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    RECENT SEARCHES
                  </p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearHistory}
                    className="h-6 text-xs"
                  >
                    Clear
                  </Button>
                </div>
                {searchHistory.slice(0, 5).map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleHistorySelect(item)}
                    className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors text-left"
                  >
                    <Clock className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="flex-1 line-clamp-1">{item}</span>
                  </button>
                ))}
              </div>
            )}

            {/* No Results */}
            {query.trim() !== '' && results.length === 0 && !suggestion && (
              <div className="p-6 text-center bg-card">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-3 opacity-50" />
                <p className="text-sm text-muted-foreground mb-2">No results found</p>
                <p className="text-xs text-muted-foreground">
                  Try adjusting your search or browse all anime
                </p>
              </div>
            )}

            {/* Trending/Popular Searches */}
            {query.trim() === '' && searchHistory.length === 0 && (
              <div className="p-2 bg-card">
                <p className="text-xs text-muted-foreground px-2 py-1 font-medium flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  TRENDING SEARCHES
                </p>
                {['Action', 'Fantasy', 'Sci-Fi', 'Comedy', 'Drama', 'Romance'].map((term, index) => (
                  <button
                    key={index}
                    onClick={() => setQuery(term)}
                    className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors text-left"
                  >
                    <TrendingUp className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                    <span className="flex-1">{term}</span>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
        </div>
      )}
    </div>
  );
};
