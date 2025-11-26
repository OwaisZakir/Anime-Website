import { Link } from 'react-router-dom';
import { Play, User, LogOut, Star, Bookmark, Shield, ChevronDown, Bell, Sparkles, Film, Tv, Drama as DramaIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useAnime } from '@/contexts/AnimeContext';
import { useProfile } from '@/hooks/useProfile';
import { NotificationCenter } from './NotificationCenter';
import { ThemeSwitcher } from './ThemeSwitcher';
import { AdvancedSearchBar } from './AdvancedSearchBar';
import { MobileNav } from './MobileNav';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';

export const Header = () => {
  const { logout, isAuthenticated, isAdmin } = useAuth();
  const { profile } = useProfile();
  const { animes, getUnreadNotificationCount } = useAnime();
  
  const allGenres = Array.from(new Set(animes.flatMap(anime => anime.genres)));
  const unreadCount = getUnreadNotificationCount();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container">
        {/* Top Row: Logo + Mobile Menu + Search + User Actions */}
        <div className="flex h-16 items-center justify-between gap-2 md:gap-4">
          <div className="flex items-center gap-2">
            <MobileNav />
            <Link to="/" className="flex items-center space-x-2">
              <div className="gradient-primary rounded-lg p-2">
                <Play className="h-5 w-5 md:h-6 md:w-6 text-primary-foreground" fill="currentColor" />
              </div>
              <span className="font-display text-lg md:text-2xl font-bold hidden sm:inline">AnimeStream</span>
            </Link>
          </div>

          {/* Centered Search Bar */}
          <div className="flex-1 max-w-2xl hidden md:block">
            <AdvancedSearchBar />
          </div>

          {/* Right Side Actions */}
          <nav className="flex items-center gap-2 flex-shrink-0">
            {isAuthenticated ? (
              <>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative rounded-full">
                      <Bell className="h-5 w-5" />
                      {unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-semibold">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="end" className="p-0 w-auto z-[100] bg-card">
                    <NotificationCenter />
                  </PopoverContent>
                </Popover>
                
                <ThemeSwitcher />
                
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="rounded-full">
                      <User className="h-5 w-5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56 z-[100] bg-card">
                    <div className="px-2 py-1.5">
                      <p className="text-sm font-medium">{profile?.name || 'User'}</p>
                      <p className="text-xs text-muted-foreground">{profile?.email}</p>
                    </div>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/profile" className="cursor-pointer">
                        <User className="mr-2 h-4 w-4" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/analytics" className="cursor-pointer">
                        <Sparkles className="mr-2 h-4 w-4" />
                        Analytics
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/recommendations" className="cursor-pointer">
                        <Sparkles className="mr-2 h-4 w-4" />
                        Recommendations
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/watchlist" className="cursor-pointer">
                        <Bookmark className="mr-2 h-4 w-4" />
                        Watchlist
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/favorites" className="cursor-pointer">
                        <Star className="mr-2 h-4 w-4" />
                        Favorites
                      </Link>
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem asChild>
                        <Link to="/admin" className="cursor-pointer">
                          <Shield className="mr-2 h-4 w-4" />
                          Admin Panel
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={logout} className="cursor-pointer text-destructive">
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Link to="/login">
                <Button variant="default" size="sm" className="gradient-primary">
                  Login
                </Button>
              </Link>
            )}
          </nav>
        </div>

        {/* Bottom Row: Navigation Links (desktop) */}
        <div className="hidden md:flex h-12 items-center gap-6 border-t border-border/40">
          <Link to="/browse" className="text-sm font-medium transition-colors hover:text-primary">
            Browse
          </Link>
          
          <Link to="/movies" className="text-sm font-medium transition-colors hover:text-primary flex items-center gap-1">
            <Film className="h-4 w-4" />
            Movies
          </Link>
          
          <Link to="/cartoons" className="text-sm font-medium transition-colors hover:text-primary flex items-center gap-1">
            <Tv className="h-4 w-4" />
            Cartoons
          </Link>
          
          <Link to="/drama" className="text-sm font-medium transition-colors hover:text-primary flex items-center gap-1">
            <DramaIcon className="h-4 w-4" />
            Drama
          </Link>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="text-sm font-medium h-8 px-2">
                Genres
                <ChevronDown className="ml-1 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="z-[100] bg-card max-h-96 overflow-y-auto">
              {allGenres.map(genre => (
                <DropdownMenuItem key={genre} asChild>
                  <Link to={`/genre/${genre.toLowerCase().replace(/\s+/g, '-')}`}>
                    {genre}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          
          {isAuthenticated && (
            <>
              <Link to="/recommendations" className="text-sm font-medium transition-colors hover:text-primary">
                <Sparkles className="inline h-4 w-4 mr-1" />
                For You
              </Link>
              <Link to="/analytics" className="text-sm font-medium transition-colors hover:text-primary">
                Analytics
              </Link>
              <Link to="/watchlist" className="text-sm font-medium transition-colors hover:text-primary">
                Watchlist
              </Link>
              <Link to="/favorites" className="text-sm font-medium transition-colors hover:text-primary">
                Favorites
              </Link>
              {isAdmin && (
                <Link to="/admin" className="text-sm font-medium transition-colors hover:text-accent">
                  Admin
                </Link>
              )}
            </>
          )}
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden py-3 border-t border-border/40">
          <AdvancedSearchBar />
        </div>
      </div>
    </header>
  );
};
