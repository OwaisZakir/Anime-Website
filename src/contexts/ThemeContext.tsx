import React, { createContext, useContext, useState, useEffect } from 'react';

export type ThemeType = 'dark' | 'light' | 'amoled' | 'anime';

interface ThemeContextType {
  theme: ThemeType;
  setTheme: (theme: ThemeType) => void;
  animeColors?: {
    primary: string;
    secondary: string;
  };
  setAnimeColors: (colors: { primary: string; secondary: string }) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeType>('dark');
  const [animeColors, setAnimeColors] = useState<{ primary: string; secondary: string }>();

  useEffect(() => {
    // Load saved theme
    const savedTheme = localStorage.getItem('animestream_theme') as ThemeType;
    const savedColors = localStorage.getItem('animestream_anime_colors');
    
    if (savedTheme) {
      setThemeState(savedTheme);
      applyTheme(savedTheme);
    } else {
      // Check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const systemTheme = prefersDark ? 'dark' : 'light';
      setThemeState(systemTheme);
      applyTheme(systemTheme);
    }

    if (savedColors) {
      setAnimeColors(JSON.parse(savedColors));
    }

    // Listen for system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem('animestream_theme')) {
        const newTheme = e.matches ? 'dark' : 'light';
        setThemeState(newTheme);
        applyTheme(newTheme);
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const applyTheme = (newTheme: ThemeType) => {
    const root = document.documentElement;
    
    // Remove all theme classes
    root.classList.remove('dark', 'light', 'amoled', 'anime');
    
    // Add new theme class
    root.classList.add(newTheme);
  };

  const setTheme = (newTheme: ThemeType) => {
    setThemeState(newTheme);
    applyTheme(newTheme);
    localStorage.setItem('animestream_theme', newTheme);
  };

  const handleSetAnimeColors = (colors: { primary: string; secondary: string }) => {
    setAnimeColors(colors);
    localStorage.setItem('animestream_anime_colors', JSON.stringify(colors));
    
    if (theme === 'anime') {
      const root = document.documentElement;
      root.style.setProperty('--anime-primary', colors.primary);
      root.style.setProperty('--anime-secondary', colors.secondary);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, animeColors, setAnimeColors: handleSetAnimeColors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
