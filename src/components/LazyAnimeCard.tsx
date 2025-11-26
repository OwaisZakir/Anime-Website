import { useState, useEffect, useRef } from 'react';
import { AnimeCard } from './AnimeCard';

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

interface LazyAnimeCardProps extends Anime {}

export const LazyAnimeCard = (props: LazyAnimeCardProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '50px',
        threshold: 0.1
      }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={cardRef} className="min-h-[300px]">
      {isVisible ? (
        <div className="animate-fade-in">
          <AnimeCard {...props} />
        </div>
      ) : (
        <div className="w-full aspect-[2/3] bg-muted/20 animate-pulse rounded-lg" />
      )}
    </div>
  );
};
