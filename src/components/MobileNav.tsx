import { Link } from 'react-router-dom';
import { Home, Search, User, Star, Bookmark, Shield, Sparkles, BarChart3, Film, Tv, Drama as DramaIcon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from './ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from './ui/sheet';
import { Menu } from 'lucide-react';
import { useState } from 'react';

export const MobileNav = () => {
  const { isAuthenticated, isAdmin, user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-[280px] sm:w-[350px]">
        <SheetHeader>
          <SheetTitle>Menu</SheetTitle>
        </SheetHeader>
        
        <nav className="flex flex-col gap-4 mt-6">
          <Link 
            to="/" 
            className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
            onClick={() => setOpen(false)}
          >
            <Home className="h-5 w-5" />
            Home
          </Link>
          
          <Link 
            to="/browse" 
            className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
            onClick={() => setOpen(false)}
          >
            <Search className="h-5 w-5" />
            Browse
          </Link>
          
          <Link 
            to="/movies" 
            className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
            onClick={() => setOpen(false)}
          >
            <Film className="h-5 w-5" />
            Movies
          </Link>
          
          <Link 
            to="/cartoons" 
            className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
            onClick={() => setOpen(false)}
          >
            <Tv className="h-5 w-5" />
            Cartoons
          </Link>
          
          <Link 
            to="/drama" 
            className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
            onClick={() => setOpen(false)}
          >
            <DramaIcon className="h-5 w-5" />
            Drama
          </Link>
          
          {isAuthenticated ? (
            <>
              <Link 
                to="/recommendations" 
                className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
                onClick={() => setOpen(false)}
              >
                <Sparkles className="h-5 w-5" />
                For You
              </Link>
              
              <Link 
                to="/analytics" 
                className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
                onClick={() => setOpen(false)}
              >
                <BarChart3 className="h-5 w-5" />
                Analytics
              </Link>
              
              <Link 
                to="/watchlist" 
                className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
                onClick={() => setOpen(false)}
              >
                <Bookmark className="h-5 w-5" />
                Watchlist
              </Link>
              
              <Link 
                to="/favorites" 
                className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
                onClick={() => setOpen(false)}
              >
                <Star className="h-5 w-5" />
                Favorites
              </Link>
              
              <Link 
                to="/profile" 
                className="flex items-center gap-3 text-lg hover:text-primary transition-colors"
                onClick={() => setOpen(false)}
              >
                <User className="h-5 w-5" />
                Profile
              </Link>
              
              {isAdmin && (
                <Link 
                  to="/admin" 
                  className="flex items-center gap-3 text-lg hover:text-accent transition-colors"
                  onClick={() => setOpen(false)}
                >
                  <Shield className="h-5 w-5" />
                  Admin Panel
                </Link>
              )}
            </>
          ) : (
            <Link to="/login">
              <Button className="w-full gradient-primary">
                Login
              </Button>
            </Link>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
};
