import { useAnime } from '@/contexts/AnimeContext';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Bell, Check, X } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export const NotificationCenter = () => {
  const { 
    notifications, 
    animes, 
    episodes,
    markNotificationAsRead, 
    markAllNotificationsAsRead,
    deleteNotification 
  } = useAnime();

  if (notifications.length === 0) {
    return (
      <div className="w-80 p-6 text-center">
        <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">No notifications yet</p>
      </div>
    );
  }

  return (
    <div className="w-80">
      <div className="p-4 border-b border-border flex items-center justify-between">
        <h3 className="font-semibold">Notifications</h3>
        {notifications.some(n => !n.read) && (
          <Button 
            variant="ghost" 
            size="sm"
            onClick={markAllNotificationsAsRead}
          >
            <Check className="h-4 w-4 mr-1" />
            Mark all read
          </Button>
        )}
      </div>
      <ScrollArea className="h-[400px]">
        <div className="p-2">
          {notifications.map(notification => {
            const anime = animes.find(a => a.id === notification.animeId);
            const episode = episodes.find(e => e.id === notification.episodeId);
            
            if (!anime || !episode) return null;

            return (
              <div
                key={notification.id}
                className={`p-3 rounded-lg mb-2 transition-colors ${
                  notification.read ? 'bg-card' : 'bg-primary/5 border border-primary/20'
                }`}
              >
                <div className="flex items-start gap-3">
                  <img 
                    src={anime.coverImage} 
                    alt={anime.title}
                    className="w-12 h-16 object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <Link
                      to={`/watch/${anime.slug}/${episode.number}`}
                      onClick={() => markNotificationAsRead(notification.id)}
                      className="block hover:text-primary transition-colors"
                    >
                      <p className="text-sm font-medium line-clamp-2 mb-1">
                        {notification.message}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                      </p>
                    </Link>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteNotification(notification.id)}
                    className="h-6 w-6 p-0"
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
};
