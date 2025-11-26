import { useRef, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Settings, Subtitles, Wifi, Bookmark, Keyboard, Edit, Trash2, Gauge, PictureInPicture, Minimize2, Play, X } from 'lucide-react';
import { toast } from 'sonner';

interface VideoQuality {
  quality: '360p' | '480p' | '720p' | '1080p';
  url: string;
}

interface Subtitle {
  language: string;
  url: string;
}

interface VideoBookmark {
  id: string;
  episodeId: string;
  animeId: string;
  timestamp: number;
  note: string;
  createdAt: string;
}

interface SkipTimes {
  introStart?: number;
  introEnd?: number;
  outroStart?: number;
}

interface VideoPlayerProps {
  videoUrl: string;
  videoQualities?: VideoQuality[];
  subtitles?: Subtitle[];
  skipTimes?: SkipTimes;
  episodeId: string;
  animeId: string;
  bookmarks?: VideoBookmark[];
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onEnded?: () => void;
  onBookmarkAdd?: (timestamp: number, note: string) => void;
  onBookmarkUpdate?: (id: string, note: string) => void;
  onBookmarkDelete?: (id: string) => void;
  initialTime?: number;
  nextEpisodeUrl?: string;
  onAutoPlayNext?: () => void;
}

export const VideoPlayer = ({
  videoUrl,
  videoQualities = [],
  subtitles = [],
  skipTimes,
  episodeId,
  animeId,
  bookmarks = [],
  onTimeUpdate,
  onEnded,
  onBookmarkAdd,
  onBookmarkUpdate,
  onBookmarkDelete,
  initialTime = 0,
  nextEpisodeUrl,
  onAutoPlayNext
}: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [currentQuality, setCurrentQuality] = useState<string>('auto');
  const [currentSubtitle, setCurrentSubtitle] = useState<string>('off');
  const [connectionSpeed, setConnectionSpeed] = useState<number>(5);
  const [autoQuality, setAutoQuality] = useState(true);
  const [showBookmarkDialog, setShowBookmarkDialog] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState('');
  const [editingBookmark, setEditingBookmark] = useState<VideoBookmark | null>(null);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showSkipIntro, setShowSkipIntro] = useState(false);
  const [showSkipOutro, setShowSkipOutro] = useState(false);
  
  // Premium features
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [theaterMode, setTheaterMode] = useState(false);
  const [showAutoPlayCountdown, setShowAutoPlayCountdown] = useState(false);
  const [autoPlayCountdown, setAutoPlayCountdown] = useState(10);
  const [showSpeedIndicator, setShowSpeedIndicator] = useState(false);
  
  // Sleep timer
  const [sleepTimer, setSleepTimer] = useState<number | null>(null);
  const [sleepTimerRemaining, setSleepTimerRemaining] = useState<number | null>(null);
  const [showSleepTimerDialog, setShowSleepTimerDialog] = useState(false);
  const sleepTimerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const fadeIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Detect connection speed
  useEffect(() => {
    const measureSpeed = async () => {
      if ('connection' in navigator) {
        const connection = (navigator as any).connection;
        const effectiveType = connection?.effectiveType;
        
        const speedMap: { [key: string]: number } = {
          'slow-2g': 0.5,
          '2g': 1,
          '3g': 3,
          '4g': 10
        };
        
        setConnectionSpeed(speedMap[effectiveType] || 5);
      }
    };

    measureSpeed();
    
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      connection?.addEventListener('change', measureSpeed);
      return () => connection?.removeEventListener('change', measureSpeed);
    }
  }, []);

  // Auto quality selection based on connection speed
  useEffect(() => {
    if (autoQuality && videoQualities.length > 0) {
      let selectedQuality = '360p';
      
      if (connectionSpeed >= 10) selectedQuality = '1080p';
      else if (connectionSpeed >= 5) selectedQuality = '720p';
      else if (connectionSpeed >= 2) selectedQuality = '480p';
      
      const quality = videoQualities.find(q => q.quality === selectedQuality);
      if (quality && videoRef.current) {
        const currentTime = videoRef.current.currentTime;
        videoRef.current.src = quality.url;
        videoRef.current.currentTime = currentTime;
        setCurrentQuality(selectedQuality);
      }
    }
  }, [connectionSpeed, autoQuality, videoQualities]);

  // Set initial time
  useEffect(() => {
    if (videoRef.current && initialTime > 0) {
      videoRef.current.currentTime = initialTime;
    }
  }, [initialTime]);

  // Auto-play countdown effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showAutoPlayCountdown && autoPlayCountdown > 0) {
      interval = setInterval(() => {
        setAutoPlayCountdown(prev => {
          if (prev <= 1) {
            setShowAutoPlayCountdown(false);
            onAutoPlayNext?.();
            return 10;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showAutoPlayCountdown, autoPlayCountdown, onAutoPlayNext]);

  // Sleep timer effect
  useEffect(() => {
    if (sleepTimer !== null && sleepTimerRemaining !== null && sleepTimerRemaining > 0) {
      sleepTimerIntervalRef.current = setInterval(() => {
        setSleepTimerRemaining(prev => {
          if (prev === null || prev <= 1) {
            // Timer ended
            handleSleepTimerEnd();
            return null;
          }
          
          // Start fade-out 10 seconds before end
          if (prev === 10 && videoRef.current) {
            startVolumeFadeOut();
          }
          
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (sleepTimerIntervalRef.current) {
        clearInterval(sleepTimerIntervalRef.current);
      }
    };
  }, [sleepTimer, sleepTimerRemaining]);

  // Clean up intervals on unmount
  useEffect(() => {
    return () => {
      if (sleepTimerIntervalRef.current) clearInterval(sleepTimerIntervalRef.current);
      if (fadeIntervalRef.current) clearInterval(fadeIntervalRef.current);
    };
  }, []);

  // Handle time updates
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      const time = video.currentTime;
      setCurrentTime(time);
      
      if (onTimeUpdate) {
        onTimeUpdate(time, video.duration);
      }

      // Show/hide skip buttons based on timestamps
      if (skipTimes) {
        if (skipTimes.introStart !== undefined && skipTimes.introEnd !== undefined) {
          setShowSkipIntro(time >= skipTimes.introStart && time < skipTimes.introEnd);
        }
        if (skipTimes.outroStart !== undefined) {
          setShowSkipOutro(time >= skipTimes.outroStart);
        }
      }
    };

    const handleVideoEnded = () => {
      if (onEnded) onEnded();
      
      // Show auto-play countdown if next episode exists
      if (nextEpisodeUrl && onAutoPlayNext) {
        setShowAutoPlayCountdown(true);
        setAutoPlayCountdown(10);
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleVideoEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleVideoEnded);
    };
  }, [onTimeUpdate, onEnded, skipTimes, nextEpisodeUrl, onAutoPlayNext]);

  const handleQualityChange = (quality: string) => {
    if (quality === 'auto') {
      setAutoQuality(true);
      setCurrentQuality('auto');
    } else {
      setAutoQuality(false);
      const selectedQuality = videoQualities.find(q => q.quality === quality);
      if (selectedQuality && videoRef.current) {
        const currentTime = videoRef.current.currentTime;
        const wasPlaying = !videoRef.current.paused;
        videoRef.current.src = selectedQuality.url;
        videoRef.current.currentTime = currentTime;
        if (wasPlaying) videoRef.current.play();
        setCurrentQuality(quality);
      }
    }
  };

  const handleSubtitleChange = (language: string) => {
    if (videoRef.current) {
      const tracks = videoRef.current.textTracks;
      for (let i = 0; i < tracks.length; i++) {
        tracks[i].mode = tracks[i].language === language ? 'showing' : 'hidden';
      }
      setCurrentSubtitle(language);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAddBookmark = () => {
    if (videoRef.current && onBookmarkAdd) {
      const timestamp = videoRef.current.currentTime;
      onBookmarkAdd(timestamp, bookmarkNote);
      setBookmarkNote('');
      setShowBookmarkDialog(false);
      toast.success('Bookmark added');
    }
  };

  const handleUpdateBookmark = () => {
    if (editingBookmark && onBookmarkUpdate) {
      onBookmarkUpdate(editingBookmark.id, bookmarkNote);
      setEditingBookmark(null);
      setBookmarkNote('');
      toast.success('Bookmark updated');
    }
  };

  const handleDeleteBookmark = (id: string) => {
    if (onBookmarkDelete) {
      onBookmarkDelete(id);
      toast.success('Bookmark deleted');
    }
  };

  const jumpToBookmark = (timestamp: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = timestamp;
    }
  };

  const skipIntro = () => {
    if (videoRef.current && skipTimes?.introEnd) {
      videoRef.current.currentTime = skipTimes.introEnd;
      setShowSkipIntro(false);
      toast.success('Skipped intro');
    }
  };

  const skipOutro = () => {
    if (videoRef.current && skipTimes?.outroStart) {
      videoRef.current.currentTime = videoRef.current.duration - 1;
      setShowSkipOutro(false);
      toast.success('Skipped outro');
    }
  };

  const toggleTheaterMode = () => {
    setTheaterMode(!theaterMode);
    toast.success(theaterMode ? "Theater Mode Off" : "Theater Mode On");
  };

  const togglePictureInPicture = async () => {
    try {
      if (!document.pictureInPictureElement && videoRef.current) {
        await videoRef.current.requestPictureInPicture();
        toast.success("Picture-in-Picture Enabled");
      } else if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        toast.success("Picture-in-Picture Disabled");
      }
    } catch (error) {
      toast.error("PiP Not Supported", {
        description: "Your browser doesn't support Picture-in-Picture"
      });
    }
  };

  const changePlaybackSpeed = (speed: number) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
      setPlaybackSpeed(speed);
      setShowSpeedIndicator(true);
      setTimeout(() => setShowSpeedIndicator(false), 1500);
      toast.success(`Playback Speed: ${speed}x`);
    }
  };

  const cyclePlaybackSpeed = () => {
    const speeds = [0.5, 0.75, 1, 1.25, 1.5, 2, 3];
    const currentIndex = speeds.indexOf(playbackSpeed);
    const nextSpeed = speeds[(currentIndex + 1) % speeds.length];
    changePlaybackSpeed(nextSpeed);
  };

  const cancelAutoPlay = () => {
    setShowAutoPlayCountdown(false);
    setAutoPlayCountdown(10);
    toast.info("Auto-play cancelled");
  };

  // Sleep timer functions
  const setSleepTimerDuration = (minutes: number) => {
    const seconds = minutes * 60;
    setSleepTimer(seconds);
    setSleepTimerRemaining(seconds);
    setShowSleepTimerDialog(false);
    toast.success(`Sleep timer set for ${minutes} minutes`);
  };

  const cancelSleepTimer = () => {
    setSleepTimer(null);
    setSleepTimerRemaining(null);
    if (sleepTimerIntervalRef.current) {
      clearInterval(sleepTimerIntervalRef.current);
    }
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
    }
    // Restore volume
    if (videoRef.current) {
      videoRef.current.volume = 1;
    }
    toast.info("Sleep timer cancelled");
  };

  const startVolumeFadeOut = () => {
    if (!videoRef.current) return;
    
    const video = videoRef.current;
    const startVolume = video.volume;
    const fadeSteps = 10; // 10 steps over 10 seconds
    const volumeDecrement = startVolume / fadeSteps;
    
    fadeIntervalRef.current = setInterval(() => {
      if (video.volume > volumeDecrement) {
        video.volume = Math.max(0, video.volume - volumeDecrement);
      } else {
        video.volume = 0;
        if (fadeIntervalRef.current) {
          clearInterval(fadeIntervalRef.current);
        }
      }
    }, 1000);
  };

  const handleSleepTimerEnd = () => {
    if (videoRef.current && onTimeUpdate) {
      // Save progress before pausing
      onTimeUpdate(videoRef.current.currentTime, videoRef.current.duration);
      videoRef.current.pause();
    }
    
    setSleepTimer(null);
    setSleepTimerRemaining(null);
    
    if (sleepTimerIntervalRef.current) {
      clearInterval(sleepTimerIntervalRef.current);
    }
    if (fadeIntervalRef.current) {
      clearInterval(fadeIntervalRef.current);
    }
    
    toast.success("Sleep timer ended - playback paused");
  };

  const formatSleepTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!videoRef.current) return;
      
      // Don't trigger shortcuts if user is typing in an input
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      const video = videoRef.current;

      switch(e.key.toLowerCase()) {
        case ' ':
        case 'k':
          e.preventDefault();
          if (video.paused) video.play();
          else video.pause();
          break;
        
        case 'arrowleft':
          e.preventDefault();
          video.currentTime = Math.max(0, video.currentTime - 5);
          break;
        
        case 'arrowright':
          e.preventDefault();
          video.currentTime = Math.min(video.duration, video.currentTime + 5);
          break;
        
        case 'arrowup':
          e.preventDefault();
          video.volume = Math.min(1, video.volume + 0.1);
          break;
        
        case 'arrowdown':
          e.preventDefault();
          video.volume = Math.max(0, video.volume - 0.1);
          break;
        
        case 'm':
          e.preventDefault();
          video.muted = !video.muted;
          break;
        
        case 'f':
          e.preventDefault();
          if (document.fullscreenElement) {
            document.exitFullscreen();
          } else {
            video.requestFullscreen();
          }
          break;
        
        case 'b':
          e.preventDefault();
          setShowBookmarkDialog(true);
          break;
        
        case '?':
          e.preventDefault();
          setShowKeyboardHelp(true);
          break;

        // Quality shortcuts
        case '1':
          e.preventDefault();
          handleQualityChange('360p');
          break;
        case '2':
          e.preventDefault();
          handleQualityChange('480p');
          break;
        case '3':
          e.preventDefault();
          handleQualityChange('720p');
          break;
        case '4':
          e.preventDefault();
          handleQualityChange('1080p');
          break;
        case '0':
          e.preventDefault();
          handleQualityChange('auto');
          break;
        
        case 's':
          e.preventDefault();
          if (showSkipIntro) skipIntro();
          else if (showSkipOutro) skipOutro();
          break;
        
        case 'p':
          e.preventDefault();
          cyclePlaybackSpeed();
          break;
        
        case 't':
          e.preventDefault();
          toggleTheaterMode();
          break;
        
        case 'i':
          e.preventDefault();
          togglePictureInPicture();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [videoQualities, showSkipIntro, showSkipOutro]);

  return (
    <div 
      ref={containerRef}
      className={`relative w-full bg-black rounded-lg overflow-hidden shadow-card glow-primary group transition-all duration-300 ${
        theaterMode ? 'theater-mode' : 'aspect-video'
      }`}
    >
      {/* Theater Mode Backdrop */}
      {theaterMode && (
        <div className="fixed inset-0 bg-black/95 -z-10 pointer-events-none" />
      )}

      <video
        ref={videoRef}
        controls
        autoPlay
        className="w-full h-full"
        src={videoUrl}
        crossOrigin="anonymous"
      >
        {subtitles.map((subtitle) => (
          <track
            key={subtitle.language}
            kind="subtitles"
            src={subtitle.url}
            srcLang={subtitle.language}
            label={subtitle.language}
          />
        ))}
        Your browser does not support the video tag.
      </video>

      {/* Skip Intro Button */}
      {showSkipIntro && (
        <Button
          onClick={skipIntro}
          className="absolute bottom-24 right-4 bg-primary/90 hover:bg-primary animate-fade-in z-10"
        >
          Skip Intro
        </Button>
      )}

      {/* Skip Outro Button */}
      {showSkipOutro && (
        <Button
          onClick={skipOutro}
          className="absolute bottom-24 right-4 bg-primary/90 hover:bg-primary animate-fade-in z-10"
        >
          Skip Outro
        </Button>
      )}

      {/* Playback Speed Indicator */}
      {showSpeedIndicator && (
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/80 px-8 py-4 rounded-lg animate-fade-in z-20">
          <p className="text-2xl font-bold text-white">{playbackSpeed}x</p>
        </div>
      )}

      {/* Sleep Timer Display */}
      {sleepTimerRemaining !== null && (
        <div className="absolute top-4 left-4 bg-black/80 px-4 py-2 rounded-lg z-10 animate-fade-in">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
            <span className="text-sm font-semibold text-white">
              Sleep: {formatSleepTimer(sleepTimerRemaining)}
            </span>
            <Button
              size="icon"
              variant="ghost"
              className="h-6 w-6 text-white hover:text-destructive"
              onClick={cancelSleepTimer}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )}

      {/* Auto-play Next Episode Countdown */}
      {showAutoPlayCountdown && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-30 animate-fade-in">
          <div className="bg-card border border-border rounded-lg p-8 max-w-md w-full mx-4">
            <h3 className="text-2xl font-bold mb-4">Next Episode</h3>
            <p className="text-muted-foreground mb-6">
              Starting in {autoPlayCountdown} seconds...
            </p>
            <div className="flex gap-4">
              <Button onClick={cancelAutoPlay} variant="outline" className="flex-1">
                <X className="mr-2 h-4 w-4" />
                Cancel
              </Button>
              <Button onClick={onAutoPlayNext} className="flex-1 gradient-primary">
                <Play className="mr-2 h-4 w-4" />
                Play Now
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Controls Overlay */}
      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
        {/* Playback Speed */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="secondary" 
              size="sm"
              className="bg-background/90 backdrop-blur-sm hover:bg-background"
              title="Playback Speed (P)"
            >
              <Gauge className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-background border-border">
            <div className="px-2 py-1 text-sm font-semibold">Speed</div>
            {[0.5, 0.75, 1, 1.25, 1.5, 2, 3].map((speed) => (
              <DropdownMenuItem
                key={speed}
                onClick={() => changePlaybackSpeed(speed)}
                className={playbackSpeed === speed ? 'text-primary font-semibold' : ''}
              >
                {speed}x {playbackSpeed === speed && '✓'}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Picture-in-Picture */}
        <Button 
          variant="secondary" 
          size="sm"
          className="bg-background/90 backdrop-blur-sm hover:bg-background"
          onClick={togglePictureInPicture}
          title="Picture-in-Picture (I)"
        >
          <PictureInPicture className="h-4 w-4" />
        </Button>

        {/* Theater Mode */}
        <Button 
          variant="secondary" 
          size="sm"
          className={`bg-background/90 backdrop-blur-sm hover:bg-background ${theaterMode ? 'text-primary' : ''}`}
          onClick={toggleTheaterMode}
          title="Theater Mode (T)"
        >
          <Minimize2 className="h-4 w-4" />
        </Button>

        {/* Sleep Timer */}
        <Dialog open={showSleepTimerDialog} onOpenChange={setShowSleepTimerDialog}>
          <DialogTrigger asChild>
            <Button 
              variant="secondary" 
              size="sm"
              className={`bg-background/90 backdrop-blur-sm hover:bg-background ${sleepTimerRemaining !== null ? 'text-primary' : ''}`}
              title="Sleep Timer"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-background border-border z-50">
            <DialogHeader>
              <DialogTitle>Sleep Timer</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Set a timer to automatically pause playback after a specified duration.
              </p>
              <div className="grid grid-cols-3 gap-3">
                {[15, 30, 45, 60, 90, 120].map((mins) => (
                  <Button
                    key={mins}
                    onClick={() => setSleepTimerDuration(mins)}
                    variant="outline"
                    className="h-16 flex flex-col gap-1"
                  >
                    <span className="text-lg font-bold">{mins}</span>
                    <span className="text-xs text-muted-foreground">minutes</span>
                  </Button>
                ))}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Custom Duration (minutes)</label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    min="1"
                    max="480"
                    placeholder="Enter minutes"
                    id="customSleepTimer"
                    className="flex-1"
                  />
                  <Button 
                    onClick={() => {
                      const input = document.getElementById('customSleepTimer') as HTMLInputElement;
                      const mins = parseInt(input.value);
                      if (mins > 0 && mins <= 480) {
                        setSleepTimerDuration(mins);
                      } else {
                        toast.error('Please enter a value between 1 and 480 minutes');
                      }
                    }}
                    className="gradient-primary"
                  >
                    Set
                  </Button>
                </div>
              </div>
              {sleepTimerRemaining !== null && (
                <div className="p-4 bg-muted rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">Timer Active</p>
                      <p className="text-lg font-bold text-primary">{formatSleepTimer(sleepTimerRemaining)}</p>
                    </div>
                    <Button onClick={cancelSleepTimer} variant="destructive">
                      Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Quality & Subtitles */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="secondary" 
              size="sm"
              className="bg-background/90 backdrop-blur-sm hover:bg-background"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="bg-background border-border w-56">
            <div className="px-2 py-1 text-sm font-semibold">Quality</div>
            <DropdownMenuItem
              onClick={() => handleQualityChange('auto')}
              className={currentQuality === 'auto' ? 'text-primary' : ''}
            >
              Auto {currentQuality === 'auto' && '✓'}
            </DropdownMenuItem>
            {videoQualities.map((quality) => (
              <DropdownMenuItem
                key={quality.quality}
                onClick={() => handleQualityChange(quality.quality)}
                className={currentQuality === quality.quality ? 'text-primary' : ''}
              >
                {quality.quality} {currentQuality === quality.quality && '✓'}
              </DropdownMenuItem>
            ))}
            <div className="h-px bg-border my-1" />
            <div className="px-2 py-1 text-sm font-semibold">Subtitles</div>
            <DropdownMenuItem
              onClick={() => handleSubtitleChange('off')}
              className={currentSubtitle === 'off' ? 'text-primary' : ''}
            >
              Off {currentSubtitle === 'off' && '✓'}
            </DropdownMenuItem>
            {subtitles.map((subtitle) => (
              <DropdownMenuItem
                key={subtitle.language}
                onClick={() => handleSubtitleChange(subtitle.language)}
                className={currentSubtitle === subtitle.language ? 'text-primary' : ''}
              >
                {subtitle.language} {currentSubtitle === subtitle.language && '✓'}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Keyboard Help */}
        <Dialog open={showKeyboardHelp} onOpenChange={setShowKeyboardHelp}>
          <DialogTrigger asChild>
            <Button 
              variant="secondary" 
              size="sm"
              className="bg-background/90 backdrop-blur-sm hover:bg-background"
            >
              <Keyboard className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-background border-border z-50">
            <DialogHeader>
              <DialogTitle>Keyboard Shortcuts</DialogTitle>
            </DialogHeader>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><kbd className="px-2 py-1 bg-muted rounded">Space</kbd> / <kbd className="px-2 py-1 bg-muted rounded">K</kbd> Play/Pause</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">←</kbd> Rewind 5s</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">→</kbd> Forward 5s</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">↑</kbd> Volume up</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">↓</kbd> Volume down</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">M</kbd> Mute</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">F</kbd> Fullscreen</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">B</kbd> Add Bookmark</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">P</kbd> Cycle Speed</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">T</kbd> Theater Mode</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">I</kbd> Picture-in-Picture</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">S</kbd> Skip Intro/Outro</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">0</kbd> Auto Quality</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">1-4</kbd> Set Quality</div>
              <div><kbd className="px-2 py-1 bg-muted rounded">?</kbd> Show shortcuts</div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Bookmarks */}
        <Dialog open={showBookmarkDialog} onOpenChange={setShowBookmarkDialog}>
          <DialogTrigger asChild>
            <Button 
              variant="secondary" 
              size="sm"
              className="bg-background/90 backdrop-blur-sm hover:bg-background"
            >
              <Bookmark className="h-4 w-4 mr-2" />
              Bookmarks
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-background border-border z-50 max-w-2xl">
            <DialogHeader>
              <DialogTitle>Video Bookmarks</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Add Bookmark at Current Time</label>
                <div className="flex gap-2">
                  <Textarea
                    placeholder="Add a note for this bookmark..."
                    value={bookmarkNote}
                    onChange={(e) => setBookmarkNote(e.target.value)}
                    className="flex-1"
                    rows={2}
                  />
                  <Button onClick={handleAddBookmark} className="gradient-primary">
                    <Bookmark className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {bookmarks.length > 0 && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Saved Bookmarks</label>
                  <ScrollArea className="h-64">
                    <div className="space-y-2">
                      {bookmarks.map((bookmark) => (
                        <div
                          key={bookmark.id}
                          className="p-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1">
                              <button
                                onClick={() => jumpToBookmark(bookmark.timestamp)}
                                className="text-sm font-semibold text-primary hover:underline"
                              >
                                {formatTime(bookmark.timestamp)}
                              </button>
                              {editingBookmark?.id === bookmark.id ? (
                                <div className="mt-2 space-y-2">
                                  <Textarea
                                    value={bookmarkNote}
                                    onChange={(e) => setBookmarkNote(e.target.value)}
                                    rows={2}
                                  />
                                  <div className="flex gap-2">
                                    <Button size="sm" onClick={handleUpdateBookmark}>Save</Button>
                                    <Button 
                                      size="sm" 
                                      variant="outline"
                                      onClick={() => {
                                        setEditingBookmark(null);
                                        setBookmarkNote('');
                                      }}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </div>
                              ) : (
                                <p className="text-sm text-muted-foreground mt-1">{bookmark.note}</p>
                              )}
                            </div>
                            {!editingBookmark && (
                              <div className="flex gap-1">
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => {
                                    setEditingBookmark(bookmark);
                                    setBookmarkNote(bookmark.note);
                                  }}
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  onClick={() => handleDeleteBookmark(bookmark.id)}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};
