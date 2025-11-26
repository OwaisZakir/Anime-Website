import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Moon, Sun, Smartphone, Sparkles } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';

export const ThemeSwitcher = () => {
  const { theme, setTheme } = useTheme();

  const themes = [
    { value: 'dark', label: 'Dark', icon: Moon, description: 'Default dark theme' },
    { value: 'light', label: 'Light', icon: Sun, description: 'Light theme' },
    { value: 'amoled', label: 'AMOLED', icon: Smartphone, description: 'Pure black' },
    { value: 'anime', label: 'Anime', icon: Sparkles, description: 'Dynamic colors' },
  ];

  const currentTheme = themes.find(t => t.value === theme);
  const Icon = currentTheme?.icon || Moon;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" title="Change Theme">
          <Icon className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56 bg-background border-border">
        <div className="px-2 py-1 text-sm font-semibold">Theme</div>
        {themes.map((t) => {
          const ThemeIcon = t.icon;
          return (
            <DropdownMenuItem
              key={t.value}
              onClick={() => setTheme(t.value as any)}
              className={theme === t.value ? 'bg-accent' : ''}
            >
              <ThemeIcon className="mr-2 h-4 w-4" />
              <div className="flex flex-col">
                <span>{t.label}</span>
                <span className="text-xs text-muted-foreground">{t.description}</span>
              </div>
              {theme === t.value && <span className="ml-auto">✓</span>}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
