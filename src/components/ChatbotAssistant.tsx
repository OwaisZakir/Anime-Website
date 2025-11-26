import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useAnime } from '@/contexts/AnimeContext';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export const ChatbotAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'assistant',
      content: "Hi! I'm your anime assistant. Ask me anything about finding anime, or describe what you're in the mood for!"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { animes } = useAnime();

  const getAIResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Mood-based recommendations
    if (lowerMessage.includes('sad') || lowerMessage.includes('depressed') || lowerMessage.includes('down')) {
      const uplifting = animes.filter(a => 
        a.genres.includes('Comedy') || a.genres.includes('Slice of Life')
      );
      if (uplifting.length > 0) {
        const rec = uplifting[Math.floor(Math.random() * uplifting.length)];
        return `When you're feeling down, I recommend "${rec.title}"! It's a ${rec.genres.join(', ')} anime that'll lift your spirits. ${rec.synopsis}`;
      }
    }

    if (lowerMessage.includes('excited') || lowerMessage.includes('pumped') || lowerMessage.includes('energy')) {
      const action = animes.filter(a => a.genres.includes('Action'));
      if (action.length > 0) {
        const rec = action[Math.floor(Math.random() * action.length)];
        return `Perfect! For that energy, check out "${rec.title}"! ${rec.synopsis} It's packed with ${rec.genres.join(', ')} action!`;
      }
    }

    if (lowerMessage.includes('relax') || lowerMessage.includes('chill') || lowerMessage.includes('calm')) {
      const chill = animes.filter(a => 
        a.genres.includes('Slice of Life') || a.genres.includes('Fantasy')
      );
      if (chill.length > 0) {
        const rec = chill[Math.floor(Math.random() * chill.length)];
        return `For relaxing, "${rec.title}" is perfect. ${rec.synopsis} It's a soothing ${rec.genres.join(', ')} experience.`;
      }
    }

    // Genre search
    const genres = ['action', 'comedy', 'drama', 'fantasy', 'sci-fi', 'slice of life', 'romance'];
    for (const genre of genres) {
      if (lowerMessage.includes(genre)) {
        const genreAnimes = animes.filter(a => 
          a.genres.some(g => g.toLowerCase().includes(genre))
        );
        if (genreAnimes.length > 0) {
          const recs = genreAnimes.slice(0, 3);
          return `Great taste! Here are some ${genre} anime:\n\n${recs.map(a => 
            `• "${a.title}" - ${a.synopsis.substring(0, 80)}...`
          ).join('\n\n')}`;
        }
      }
    }

    // Status-based
    if (lowerMessage.includes('ongoing') || lowerMessage.includes('airing')) {
      const ongoing = animes.filter(a => a.status === 'ongoing');
      if (ongoing.length > 0) {
        const rec = ongoing[Math.floor(Math.random() * ongoing.length)];
        return `Currently airing: "${rec.title}"! ${rec.synopsis} New episodes coming out regularly!`;
      }
    }

    if (lowerMessage.includes('completed') || lowerMessage.includes('binge')) {
      const completed = animes.filter(a => a.status === 'completed');
      if (completed.length > 0) {
        const rec = completed[Math.floor(Math.random() * completed.length)];
        return `Perfect for binging: "${rec.title}" (${rec.episodesCount} episodes). ${rec.synopsis}`;
      }
    }

    // Recent releases
    if (lowerMessage.includes('new') || lowerMessage.includes('recent') || lowerMessage.includes('2024') || lowerMessage.includes('2025')) {
      const recent = animes.filter(a => a.year >= 2024).sort((a, b) => b.year - a.year);
      if (recent.length > 0) {
        const rec = recent[0];
        return `Latest release: "${rec.title}" (${rec.year})! ${rec.synopsis} Check it out!`;
      }
    }

    // Default helpful response
    const randomAnime = animes[Math.floor(Math.random() * animes.length)];
    return `I can help you find anime! Try asking me:
• "I'm feeling sad" - Get mood-based recommendations
• "Show me action anime" - Search by genre
• "What's new?" - Latest releases
• "Something to binge" - Completed series

Or try "${randomAnime.title}" - ${randomAnime.synopsis}`;
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setIsLoading(true);

    // Add user message
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);

    // Simulate thinking
    setTimeout(() => {
      const response = getAIResponse(userMessage);
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      setIsLoading(false);
    }, 800);
  };

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <Button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-2xl gradient-primary hover:scale-110 transition-transform z-50"
          size="icon"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-card border border-border rounded-2xl shadow-2xl flex flex-col z-50 animate-scale-in">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border bg-gradient-to-r from-primary/10 to-transparent">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-full">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold">Anime Assistant</h3>
                <p className="text-xs text-muted-foreground">Always here to help!</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsOpen(false)}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Messages */}
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-muted rounded-2xl px-4 py-2">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Input */}
          <div className="p-4 border-t border-border">
            <div className="flex gap-2">
              <Input
                placeholder="Ask me anything..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                disabled={isLoading}
                className="flex-1"
              />
              <Button 
                onClick={handleSend} 
                disabled={!input.trim() || isLoading}
                size="icon"
                className="gradient-primary"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
