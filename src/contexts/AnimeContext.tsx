import React, { createContext, useContext, useState, useEffect } from 'react';
import animeData from '../data/anime.json';
import episodesData from '../data/episodes.json';

interface Anime {
  id: string;
  title: string;
  slug: string;
  synopsis: string;
  genres: string[];
  coverImage: string;
  status: string;
  year: number;
  episodesCount: number;
}

interface VideoQuality {
  quality: '360p' | '480p' | '720p' | '1080p';
  url: string;
}

interface Subtitle {
  language: string;
  url: string;
}

interface SkipTimes {
  introStart?: number;
  introEnd?: number;
  outroStart?: number;
}

interface Episode {
  id: string;
  animeId: string;
  title: string;
  number: number;
  videoUrl: string;
  videoQualities?: VideoQuality[];
  subtitles?: Subtitle[];
  skipTimes?: SkipTimes;
  duration: number;
}

interface WatchProgress {
  episodeId: string;
  animeId: string;
  currentTime: number;
  duration: number;
  lastWatched: string;
}

interface WatchHistory {
  episodeId: string;
  animeId: string;
  watchedAt: string;
}

interface Notification {
  id: string;
  animeId: string;
  episodeId: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface VideoBookmark {
  id: string;
  episodeId: string;
  animeId: string;
  timestamp: number;
  note: string;
  createdAt: string;
}

interface RecommendationCategory {
  title: string;
  subtitle: string;
  animes: Anime[];
  icon: string;
}

interface AnimeContextType {
  animes: Anime[];
  episodes: Episode[];
  addAnime: (anime: Omit<Anime, 'id'>) => void;
  updateAnime: (id: string, anime: Partial<Anime>) => void;
  deleteAnime: (id: string) => void;
  addEpisode: (episode: Omit<Episode, 'id'>) => void;
  updateEpisode: (id: string, episode: Partial<Episode>) => void;
  deleteEpisode: (id: string) => void;
  getAnimeBySlug: (slug: string) => Anime | undefined;
  getEpisodesByAnimeId: (animeId: string) => Episode[];
  addToWatchlist: (animeId: string) => void;
  removeFromWatchlist: (animeId: string) => void;
  addToFavorites: (animeId: string) => void;
  removeFromFavorites: (animeId: string) => void;
  isInWatchlist: (animeId: string) => boolean;
  isInFavorites: (animeId: string) => boolean;
  searchHistory: string[];
  addToSearchHistory: (query: string) => void;
  saveWatchProgress: (episodeId: string, animeId: string, currentTime: number, duration: number) => void;
  getWatchProgress: (episodeId: string) => WatchProgress | undefined;
  getContinueWatching: () => WatchProgress[];
  addToWatchHistory: (episodeId: string, animeId: string) => void;
  getWatchHistory: () => WatchHistory[];
  getWatchStatistics: () => {
    totalEpisodesWatched: number;
    totalWatchTime: number;
    favoriteGenres: { genre: string; count: number }[];
  };
  getRecommendations: () => Anime[];
  getCategorizedRecommendations: () => RecommendationCategory[];
  notifications: Notification[];
  addNotification: (animeId: string, episodeId: string, message: string) => void;
  markNotificationAsRead: (id: string) => void;
  markAllNotificationsAsRead: () => void;
  deleteNotification: (id: string) => void;
  getUnreadNotificationCount: () => number;
  bookmarks: VideoBookmark[];
  addBookmark: (episodeId: string, animeId: string, timestamp: number, note: string) => void;
  updateBookmark: (id: string, note: string) => void;
  deleteBookmark: (id: string) => void;
  getBookmarksByEpisode: (episodeId: string) => VideoBookmark[];
}

const AnimeContext = createContext<AnimeContextType | undefined>(undefined);

export const AnimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [watchProgress, setWatchProgress] = useState<WatchProgress[]>([]);
  const [watchHistory, setWatchHistory] = useState<WatchHistory[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [bookmarks, setBookmarks] = useState<VideoBookmark[]>([]);

  useEffect(() => {
    const savedAnimes = localStorage.getItem('animestream_animes');
    const savedEpisodes = localStorage.getItem('animestream_episodes');
    const savedSearchHistory = localStorage.getItem('animestream_search_history');
    const savedWatchProgress = localStorage.getItem('animestream_watch_progress');
    const savedWatchHistory = localStorage.getItem('animestream_watch_history');
    const savedNotifications = localStorage.getItem('animestream_notifications');
    const savedBookmarks = localStorage.getItem('animestream_bookmarks');

    setAnimes(savedAnimes ? JSON.parse(savedAnimes) : animeData);
    setEpisodes(savedEpisodes ? JSON.parse(savedEpisodes) : episodesData);
    setSearchHistory(savedSearchHistory ? JSON.parse(savedSearchHistory) : []);
    setWatchProgress(savedWatchProgress ? JSON.parse(savedWatchProgress) : []);
    setWatchHistory(savedWatchHistory ? JSON.parse(savedWatchHistory) : []);
    setNotifications(savedNotifications ? JSON.parse(savedNotifications) : []);
    setBookmarks(savedBookmarks ? JSON.parse(savedBookmarks) : []);
  }, []);

  const saveAnimes = (newAnimes: Anime[]) => {
    setAnimes(newAnimes);
    localStorage.setItem('animestream_animes', JSON.stringify(newAnimes));
  };

  const saveEpisodes = (newEpisodes: Episode[]) => {
    setEpisodes(newEpisodes);
    localStorage.setItem('animestream_episodes', JSON.stringify(newEpisodes));
  };

  const addAnime = (anime: Omit<Anime, 'id'>) => {
    const newAnime = { ...anime, id: `a${Date.now()}` };
    saveAnimes([...animes, newAnime]);
  };

  const updateAnime = (id: string, anime: Partial<Anime>) => {
    saveAnimes(animes.map(a => a.id === id ? { ...a, ...anime } : a));
  };

  const deleteAnime = (id: string) => {
    saveAnimes(animes.filter(a => a.id !== id));
    saveEpisodes(episodes.filter(e => e.animeId !== id));
  };

  const addEpisode = (episode: Omit<Episode, 'id'>) => {
    const newEpisode = { ...episode, id: `e${Date.now()}` };
    saveEpisodes([...episodes, newEpisode]);
  };

  const updateEpisode = (id: string, episode: Partial<Episode>) => {
    saveEpisodes(episodes.map(e => e.id === id ? { ...e, ...episode } : e));
  };

  const deleteEpisode = (id: string) => {
    saveEpisodes(episodes.filter(e => e.id !== id));
  };

  const getAnimeBySlug = (slug: string) => animes.find(a => a.slug === slug);
  const getEpisodesByAnimeId = (animeId: string) => episodes.filter(e => e.animeId === animeId);

  const addToWatchlist = (animeId: string) => {
    const user = JSON.parse(localStorage.getItem('animestream_user') || '{}');
    if (!user.watchlist) user.watchlist = [];
    if (!user.watchlist.includes(animeId)) {
      user.watchlist.push(animeId);
      localStorage.setItem('animestream_user', JSON.stringify(user));
    }
  };

  const removeFromWatchlist = (animeId: string) => {
    const user = JSON.parse(localStorage.getItem('animestream_user') || '{}');
    if (user.watchlist) {
      user.watchlist = user.watchlist.filter((id: string) => id !== animeId);
      localStorage.setItem('animestream_user', JSON.stringify(user));
    }
  };

  const addToFavorites = (animeId: string) => {
    const user = JSON.parse(localStorage.getItem('animestream_user') || '{}');
    if (!user.favorites) user.favorites = [];
    if (!user.favorites.includes(animeId)) {
      user.favorites.push(animeId);
      localStorage.setItem('animestream_user', JSON.stringify(user));
    }
  };

  const removeFromFavorites = (animeId: string) => {
    const user = JSON.parse(localStorage.getItem('animestream_user') || '{}');
    if (user.favorites) {
      user.favorites = user.favorites.filter((id: string) => id !== animeId);
      localStorage.setItem('animestream_user', JSON.stringify(user));
    }
  };

  const isInWatchlist = (animeId: string) => {
    const user = JSON.parse(localStorage.getItem('animestream_user') || '{}');
    return user.watchlist?.includes(animeId) || false;
  };

  const isInFavorites = (animeId: string) => {
    const user = JSON.parse(localStorage.getItem('animestream_user') || '{}');
    return user.favorites?.includes(animeId) || false;
  };

  const addToSearchHistory = (query: string) => {
    const newHistory = [query, ...searchHistory.filter(q => q !== query)].slice(0, 10);
    setSearchHistory(newHistory);
    localStorage.setItem('animestream_search_history', JSON.stringify(newHistory));
  };

  const saveWatchProgress = (episodeId: string, animeId: string, currentTime: number, duration: number) => {
    const newProgress = watchProgress.filter(p => p.episodeId !== episodeId);
    newProgress.push({
      episodeId,
      animeId,
      currentTime,
      duration,
      lastWatched: new Date().toISOString()
    });
    setWatchProgress(newProgress);
    localStorage.setItem('animestream_watch_progress', JSON.stringify(newProgress));
  };

  const getWatchProgress = (episodeId: string) => {
    return watchProgress.find(p => p.episodeId === episodeId);
  };

  const getContinueWatching = () => {
    return watchProgress
      .filter(p => p.currentTime > 10 && p.currentTime / p.duration < 0.9)
      .sort((a, b) => new Date(b.lastWatched).getTime() - new Date(a.lastWatched).getTime())
      .slice(0, 6);
  };

  const addToWatchHistory = (episodeId: string, animeId: string) => {
    const newHistory = watchHistory.filter(h => h.episodeId !== episodeId);
    newHistory.unshift({
      episodeId,
      animeId,
      watchedAt: new Date().toISOString()
    });
    setWatchHistory(newHistory.slice(0, 100));
    localStorage.setItem('animestream_watch_history', JSON.stringify(newHistory.slice(0, 100)));
  };

  const getWatchHistory = () => {
    return watchHistory;
  };

  const getWatchStatistics = () => {
    const totalEpisodesWatched = watchHistory.length;
    const totalWatchTime = watchHistory.reduce((acc, h) => {
      const episode = episodes.find(e => e.id === h.episodeId);
      return acc + (episode?.duration || 0);
    }, 0);

    const genreCounts: { [key: string]: number } = {};
    watchHistory.forEach(h => {
      const episode = episodes.find(e => e.id === h.episodeId);
      if (episode) {
        const anime = animes.find(a => a.id === episode.animeId);
        if (anime) {
          anime.genres.forEach(genre => {
            genreCounts[genre] = (genreCounts[genre] || 0) + 1;
          });
        }
      }
    });

    const favoriteGenres = Object.entries(genreCounts)
      .map(([genre, count]) => ({ genre, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    return {
      totalEpisodesWatched,
      totalWatchTime,
      favoriteGenres
    };
  };

  const getRecommendations = () => {
    const user = JSON.parse(localStorage.getItem('animestream_user') || '{}');
    const watchedAnimeIds = new Set(watchHistory.map(h => h.animeId));
    const favoriteAnimeIds = new Set(user.favorites || []);
    const watchlistAnimeIds = new Set(user.watchlist || []);
    const userRatings = user.ratings || [];

    // Enhanced genre preference calculation with recency weighting
    const genreScores: { [genre: string]: number } = {};
    const animeInteractionScores: { [animeId: string]: number } = {};

    // Build user profile from watch history with recency bias
    watchHistory.forEach((history, index) => {
      const anime = animes.find(a => a.id === history.animeId);
      if (!anime) return;

      const recencyWeight = 1 + (index / watchHistory.length) * 0.5;
      
      anime.genres.forEach(genre => {
        genreScores[genre] = (genreScores[genre] || 0) + (10 * recencyWeight);
      });

      animeInteractionScores[anime.id] = (animeInteractionScores[anime.id] || 0) + recencyWeight;
    });

    // Add rating signals
    userRatings.forEach((rating: { animeId: string; rating: number }) => {
      const anime = animes.find(a => a.id === rating.animeId);
      if (!anime) return;

      const ratingWeight = rating.rating / 5;
      anime.genres.forEach(genre => {
        genreScores[genre] = (genreScores[genre] || 0) + (20 * ratingWeight);
      });
    });

    // Boost genres from favorites
    Array.from(favoriteAnimeIds).forEach(animeId => {
      const anime = animes.find(a => a.id === animeId);
      if (!anime) return;

      anime.genres.forEach(genre => {
        genreScores[genre] = (genreScores[genre] || 0) + 30;
      });
    });

    // Cosine similarity for content-based filtering
    const calculateSimilarity = (anime1: Anime, anime2: Anime): number => {
      const genres1 = new Set(anime1.genres);
      const genres2 = new Set(anime2.genres);
      const intersection = new Set([...genres1].filter(g => genres2.has(g)));
      const unionSize = Math.sqrt(genres1.size) * Math.sqrt(genres2.size);
      return unionSize === 0 ? 0 : intersection.size / unionSize;
    };

    // Content-based filtering scores
    const contentScores: { [animeId: string]: number } = {};
    const likedAnimes = animes.filter(a => 
      favoriteAnimeIds.has(a.id) || 
      (animeInteractionScores[a.id] && animeInteractionScores[a.id] > 2)
    );

    animes.forEach(candidate => {
      if (watchedAnimeIds.has(candidate.id)) return;

      let similarityScore = 0;
      likedAnimes.forEach(liked => {
        similarityScore += calculateSimilarity(candidate, liked) * 50;
      });

      contentScores[candidate.id] = similarityScore;
    });

    // Collaborative filtering simulation
    const collaborativeScores: { [animeId: string]: number } = {};
    const watchedArray = Array.from(watchedAnimeIds);
    
    animes.forEach(candidate => {
      if (watchedAnimeIds.has(candidate.id)) return;

      let coScore = 0;
      watchedArray.forEach(watchedId => {
        const watched = animes.find(a => a.id === watchedId);
        if (watched) {
          coScore += calculateSimilarity(candidate, watched) * 25;
        }
      });

      collaborativeScores[candidate.id] = coScore;
    });

    // Hybrid recommendation system
    const scoredAnimes = animes
      .filter(anime => !watchedAnimeIds.has(anime.id))
      .map(anime => {
        let score = 0;

        // Genre-based scoring
        anime.genres.forEach(genre => {
          if (genreScores[genre]) {
            score += genreScores[genre];
          }
        });

        // Content-based filtering
        score += contentScores[anime.id] || 0;

        // Collaborative filtering
        score += collaborativeScores[anime.id] || 0;

        // Watchlist boost
        if (watchlistAnimeIds.has(anime.id)) score += 40;

        // Status and recency boosts
        if (anime.status === 'ongoing') score += 15;
        const yearsSince2020 = anime.year - 2020;
        if (yearsSince2020 > 0) score += yearsSince2020 * 5;

        // Popularity proxy
        score += Math.min(anime.episodesCount / 4, 10);

        // Diversity bonus
        if (anime.genres.length >= 3) score += 8;

        return { anime, score };
      })
      .sort((a, b) => b.score - a.score);

    // Diversify recommendations
    const result: Anime[] = [];
    const genreCounts: { [genre: string]: number } = {};
    const maxPerGenre = 4;

    for (const item of scoredAnimes) {
      if (result.length >= 18) break;

      const primaryGenre = item.anime.genres[0];
      const currentCount = genreCounts[primaryGenre] || 0;

      if (currentCount < maxPerGenre || result.length < 12) {
        result.push(item.anime);
        item.anime.genres.forEach(genre => {
          genreCounts[genre] = (genreCounts[genre] || 0) + 1;
        });
      }
    }

    // Fill remaining slots
    if (result.length < 18) {
      const remaining = scoredAnimes
        .map(s => s.anime)
        .filter(a => !result.includes(a));
      result.push(...remaining.slice(0, 18 - result.length));
    }

    return result;
  };

  const getCategorizedRecommendations = (): RecommendationCategory[] => {
    const user = JSON.parse(localStorage.getItem('animestream_user') || '{}');
    const watchedAnimeIds = new Set(watchHistory.map(h => h.animeId));
    const stats = getWatchStatistics();
    const topGenres = stats.favoriteGenres.map(g => g.genre);
    
    const categories: RecommendationCategory[] = [];

    // 1. "Because You Watched X" - Similar to recently watched
    if (watchHistory.length > 0) {
      const recentWatched = watchHistory.slice(0, 3).map(h => 
        animes.find(a => a.id === h.animeId)
      ).filter(Boolean) as Anime[];

      if (recentWatched.length > 0) {
        const mostRecent = recentWatched[0];
        const similarAnimes = animes
          .filter(anime => {
            if (watchedAnimeIds.has(anime.id)) return false;
            // Check genre overlap
            const sharedGenres = anime.genres.filter(g => 
              mostRecent.genres.includes(g)
            );
            return sharedGenres.length >= 1;
          })
          .map(anime => {
            // Score based on genre similarity
            const sharedGenres = anime.genres.filter(g => 
              mostRecent.genres.includes(g)
            );
            const score = sharedGenres.length * 10 + 
              (anime.status === 'ongoing' ? 5 : 0) +
              (anime.year >= 2023 ? 5 : 0);
            return { anime, score };
          })
          .sort((a, b) => b.score - a.score)
          .slice(0, 6)
          .map(item => item.anime);

        if (similarAnimes.length > 0) {
          categories.push({
            title: `Because You Watched ${mostRecent.title}`,
            subtitle: `More ${mostRecent.genres[0]} anime you'll love`,
            animes: similarAnimes,
            icon: 'play'
          });
        }
      }
    }

    // 2. "Trending in Your Genres" - Popular ongoing series in favorite genres
    if (topGenres.length > 0) {
      const trendingAnimes = animes
        .filter(anime => {
          if (watchedAnimeIds.has(anime.id)) return false;
          // Must be ongoing and match user's top genres
          return anime.status === 'ongoing' && 
            anime.genres.some(g => topGenres.includes(g));
        })
        .map(anime => {
          let score = 0;
          // Score by genre match
          anime.genres.forEach(genre => {
            const genreRank = topGenres.indexOf(genre);
            if (genreRank !== -1) {
              score += (5 - genreRank) * 10;
            }
          });
          // Boost recent releases
          if (anime.year >= 2024) score += 20;
          else if (anime.year >= 2023) score += 10;
          // Boost longer series (popularity proxy)
          score += Math.min(anime.episodesCount / 2, 15);
          return { anime, score };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 6)
        .map(item => item.anime);

      if (trendingAnimes.length > 0) {
        categories.push({
          title: 'Trending in Your Genres',
          subtitle: `Hot ${topGenres[0]} releases everyone's watching`,
          animes: trendingAnimes,
          icon: 'trending'
        });
      }
    }

    // 3. "Hidden Gems" - Less popular but high quality in user's genres
    const hiddenGems = animes
      .filter(anime => {
        if (watchedAnimeIds.has(anime.id)) return false;
        // Completed series with moderate episode count
        const isModerateLength = anime.episodesCount >= 12 && anime.episodesCount <= 26;
        const matchesGenres = topGenres.length === 0 || 
          anime.genres.some(g => topGenres.includes(g));
        return anime.status === 'completed' && isModerateLength && matchesGenres;
      })
      .map(anime => {
        let score = 0;
        // Lower episode count = more "hidden"
        score += (30 - anime.episodesCount) * 2;
        // Genre match
        if (topGenres.length > 0) {
          anime.genres.forEach(genre => {
            if (topGenres.includes(genre)) score += 15;
          });
        }
        // Older but gold (2018-2022)
        if (anime.year >= 2018 && anime.year <= 2022) score += 10;
        // Diverse genre combinations (unique)
        if (anime.genres.length >= 3) score += 12;
        return { anime, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 6)
      .map(item => item.anime);

    if (hiddenGems.length > 0) {
      categories.push({
        title: 'Hidden Gems',
        subtitle: 'Underrated masterpieces you might have missed',
        animes: hiddenGems,
        icon: 'gem'
      });
    }

    // 4. Fallback: General recommendations if no categories yet
    if (categories.length === 0) {
      const general = getRecommendations().slice(0, 6);
      if (general.length > 0) {
        categories.push({
          title: 'Recommended For You',
          subtitle: 'Start watching to get personalized suggestions',
          animes: general,
          icon: 'sparkles'
        });
      }
    }

    return categories;
  };

  const addNotification = (animeId: string, episodeId: string, message: string) => {
    const newNotification: Notification = {
      id: `n${Date.now()}`,
      animeId,
      episodeId,
      message,
      read: false,
      createdAt: new Date().toISOString()
    };
    const newNotifications = [newNotification, ...notifications];
    setNotifications(newNotifications);
    localStorage.setItem('animestream_notifications', JSON.stringify(newNotifications));
  };

  const markNotificationAsRead = (id: string) => {
    const updatedNotifications = notifications.map(n =>
      n.id === id ? { ...n, read: true } : n
    );
    setNotifications(updatedNotifications);
    localStorage.setItem('animestream_notifications', JSON.stringify(updatedNotifications));
  };

  const markAllNotificationsAsRead = () => {
    const updatedNotifications = notifications.map(n => ({ ...n, read: true }));
    setNotifications(updatedNotifications);
    localStorage.setItem('animestream_notifications', JSON.stringify(updatedNotifications));
  };

  const deleteNotification = (id: string) => {
    const updatedNotifications = notifications.filter(n => n.id !== id);
    setNotifications(updatedNotifications);
    localStorage.setItem('animestream_notifications', JSON.stringify(updatedNotifications));
  };

  const getUnreadNotificationCount = () => {
    return notifications.filter(n => !n.read).length;
  };

  const addBookmark = (episodeId: string, animeId: string, timestamp: number, note: string) => {
    const newBookmark: VideoBookmark = {
      id: `b${Date.now()}`,
      episodeId,
      animeId,
      timestamp,
      note,
      createdAt: new Date().toISOString()
    };
    const newBookmarks = [...bookmarks, newBookmark];
    setBookmarks(newBookmarks);
    localStorage.setItem('animestream_bookmarks', JSON.stringify(newBookmarks));
  };

  const updateBookmark = (id: string, note: string) => {
    const updatedBookmarks = bookmarks.map(b =>
      b.id === id ? { ...b, note } : b
    );
    setBookmarks(updatedBookmarks);
    localStorage.setItem('animestream_bookmarks', JSON.stringify(updatedBookmarks));
  };

  const deleteBookmark = (id: string) => {
    const updatedBookmarks = bookmarks.filter(b => b.id !== id);
    setBookmarks(updatedBookmarks);
    localStorage.setItem('animestream_bookmarks', JSON.stringify(updatedBookmarks));
  };

  const getBookmarksByEpisode = (episodeId: string) => {
    return bookmarks
      .filter(b => b.episodeId === episodeId)
      .sort((a, b) => a.timestamp - b.timestamp);
  };

  return (
    <AnimeContext.Provider
      value={{
        animes,
        episodes,
        addAnime,
        updateAnime,
        deleteAnime,
        addEpisode,
        updateEpisode,
        deleteEpisode,
        getAnimeBySlug,
        getEpisodesByAnimeId,
        addToWatchlist,
        removeFromWatchlist,
        addToFavorites,
        removeFromFavorites,
        isInWatchlist,
        isInFavorites,
        searchHistory,
        addToSearchHistory,
        saveWatchProgress,
        getWatchProgress,
        getContinueWatching,
        addToWatchHistory,
        getWatchHistory,
        getWatchStatistics,
        getRecommendations,
        getCategorizedRecommendations,
        notifications,
        addNotification,
        markNotificationAsRead,
        markAllNotificationsAsRead,
        deleteNotification,
        getUnreadNotificationCount,
        bookmarks,
        addBookmark,
        updateBookmark,
        deleteBookmark,
        getBookmarksByEpisode
      }}
    >
      {children}
    </AnimeContext.Provider>
  );
};

export const useAnime = () => {
  const context = useContext(AnimeContext);
  if (!context) {
    throw new Error('useAnime must be used within AnimeProvider');
  }
  return context;
};
