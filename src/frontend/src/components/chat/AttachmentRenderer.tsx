import { useEffect, useState } from 'react';
import { Play, Pause } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { ExternalBlob } from '../../backend';

interface AttachmentRendererProps {
  attachment: ExternalBlob;
}

export default function AttachmentRenderer({ attachment }: AttachmentRendererProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioElement, setAudioElement] = useState<HTMLAudioElement | null>(null);

  const url = attachment.getDirectURL();

  useEffect(() => {
    const audio = new Audio(url);
    audio.onended = () => setIsPlaying(false);
    setAudioElement(audio);

    return () => {
      audio.pause();
      audio.src = '';
    };
  }, [url]);

  const togglePlay = () => {
    if (!audioElement) return;

    if (isPlaying) {
      audioElement.pause();
    } else {
      audioElement.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Voice message player
  return (
    <div className="flex items-center gap-2 mb-2">
      <Button
        size="icon"
        variant="ghost"
        onClick={togglePlay}
        className="shrink-0 w-8 h-8"
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </Button>
      <div className="flex-1 h-1 bg-foreground/20 rounded-full">
        <div className="h-full bg-foreground/60 rounded-full w-0" />
      </div>
      <span className="text-xs opacity-70">0:00</span>
    </div>
  );
}
