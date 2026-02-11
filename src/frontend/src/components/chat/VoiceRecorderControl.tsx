import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Mic, Square, Play, X, Send } from 'lucide-react';
import { useAudioRecorder } from '../../hooks/useAudioRecorder';
import { ExternalBlob } from '../../backend';
import { toast } from 'sonner';

interface VoiceRecorderControlProps {
  onSend: (audioBlob: ExternalBlob) => void;
  onCancel: () => void;
}

export default function VoiceRecorderControl({ onSend, onCancel }: VoiceRecorderControlProps) {
  const {
    isRecording,
    audioBlob,
    previewUrl,
    startRecording,
    stopRecording,
    cancelRecording,
    getAudioBytes,
  } = useAudioRecorder();

  const handleSend = async () => {
    const bytes = await getAudioBytes();
    if (!bytes) {
      toast.error('No audio recorded');
      return;
    }

    // Cast to Uint8Array<ArrayBuffer> to match ExternalBlob.fromBytes signature
    const blob = ExternalBlob.fromBytes(bytes as Uint8Array<ArrayBuffer>);
    onSend(blob);
  };

  return (
    <div className="p-4 bg-accent/50 space-y-4">
      <div className="flex items-center justify-center gap-4">
        {!isRecording && !audioBlob && (
          <Button size="lg" onClick={startRecording} className="rounded-full w-16 h-16">
            <Mic className="w-6 h-6" />
          </Button>
        )}

        {isRecording && (
          <>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-destructive rounded-full animate-pulse" />
              <span className="text-sm font-medium">Recording...</span>
            </div>
            <Button size="lg" onClick={stopRecording} variant="destructive" className="rounded-full">
              <Square className="w-5 h-5" />
            </Button>
          </>
        )}

        {audioBlob && previewUrl && (
          <div className="flex items-center gap-2 w-full">
            <audio src={previewUrl} controls className="flex-1" />
            <Button size="icon" onClick={handleSend} title="Send">
              <Send className="w-5 h-5" />
            </Button>
            <Button size="icon" variant="ghost" onClick={cancelRecording} title="Cancel">
              <X className="w-5 h-5" />
            </Button>
          </div>
        )}
      </div>

      {!audioBlob && (
        <Button variant="outline" onClick={onCancel} className="w-full">
          Cancel
        </Button>
      )}
    </div>
  );
}
