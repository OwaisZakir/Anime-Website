import { useParams, Link } from 'react-router-dom';
import { Header } from '@/components/Header';
import { AnimeCard } from '@/components/AnimeCard';
import { useAnime } from '@/contexts/AnimeContext';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function Genre() {
  const { genre } = useParams();
  const { animes } = useAnime();

  const genreName = genre?.split('-').map(word => 
    word.charAt(0).toUpperCase() + word.slice(1)
  ).join(' ') || '';

  const genreAnimes = animes.filter(anime => 
    anime.genres.some(g => g.toLowerCase() === genreName.toLowerCase())
  );

  const featuredAnime = genreAnimes[0];
  const otherAnimes = genreAnimes.slice(1);

  return (
    <div className="min-h-screen">
      <Header />

      <div className="container py-8">
        <Link to="/browse">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Browse
          </Button>
        </Link>

        <div className="mb-8">
          <h1 className="text-4xl font-display font-bold mb-2">{genreName} Anime</h1>
          <p className="text-muted-foreground">
            Discover the best {genreName.toLowerCase()} anime series
          </p>
        </div>

        {featuredAnime && (
          <div className="mb-12">
            <h2 className="text-2xl font-display font-bold mb-6">Featured {genreName}</h2>
            <div className="relative h-[400px] rounded-xl overflow-hidden">
              <img 
                src={featuredAnime.coverImage} 
                alt={featuredAnime.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-8">
                <h3 className="text-3xl font-display font-bold mb-2">{featuredAnime.title}</h3>
                <p className="text-lg text-muted-foreground mb-4 max-w-2xl">{featuredAnime.synopsis}</p>
                <div className="flex gap-4">
                  <Link to={`/anime/${featuredAnime.slug}`}>
                    <Button className="gradient-primary">View Details</Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {otherAnimes.length > 0 && (
          <div>
            <h2 className="text-2xl font-display font-bold mb-6">More {genreName} Anime</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-6">
              {otherAnimes.map(anime => (
                <AnimeCard key={anime.id} {...anime} />
              ))}
            </div>
          </div>
        )}

        {genreAnimes.length === 0 && (
          <div className="text-center py-16">
            <p className="text-xl text-muted-foreground">No {genreName.toLowerCase()} anime available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
