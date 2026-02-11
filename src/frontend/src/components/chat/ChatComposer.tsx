import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Mic, Sparkles } from 'lucide-react';
import { useSendMessage, useSendGroupMessage } from '../../hooks/useQueries';
import VoiceRecorderControl from './VoiceRecorderControl';
import AIPanel from '../ai/AIPanel';
import type { ChatContext } from '../../App';
import { toast } from 'sonner';
import { ExternalBlob } from '../../backend';

interface ChatComposerProps {
  context: ChatContext;
}

export default function ChatComposer({ context }: ChatComposerProps) {
  const [message, setMessage] = useState('');
  const [showVoiceRecorder, setShowVoiceRecorder] = useState(false);
  const [showAI, setShowAI] = useState(false);
  
  const sendDirectMessage = useSendMessage();
  const sendGroupMsg = useSendGroupMessage();

  const handleSend = async () => {
    if (!message.trim()) return;

    try {
      if (context.type === '1:1' && context.userId) {
        await sendDirectMessage.mutateAsync({
          receiver: context.userId,
          content: message.trim(),
        });
      } else if (context.type === 'group' && context.groupId) {
        await sendGroupMsg.mutateAsync({
          groupId: context.groupId,
          content: message.trim(),
        });
      }
      setMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  };

  const handleVoiceSent = async (audioBlob: ExternalBlob) => {
    try {
      if (context.type === '1:1' && context.userId) {
        await sendDirectMessage.mutateAsync({
          receiver: context.userId,
          content: '',
          attachment: audioBlob,
        });
      } else if (context.type === 'group' && context.groupId) {
        await sendGroupMsg.mutateAsync({
          groupId: context.groupId,
          content: '',
          attachment: audioBlob,
        });
      }
      setShowVoiceRecorder(false);
      toast.success('Voice message sent');
    } catch (error) {
      console.error('Error sending voice message:', error);
      toast.error('Failed to send voice message');
    }
  };

  const handleAIInsert = (text: string) => {
    setMessage(text);
    setShowAI(false);
  };

  if (showVoiceRecorder) {
    return <VoiceRecorderControl onSend={handleVoiceSent} onCancel={() => setShowVoiceRecorder(false)} />;
  }

  return (
    <div className="p-4 space-y-2">
      <div className="flex gap-2">
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type a message..."
          className="min-h-[44px] max-h-32 resize-none"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />
        <div className="flex flex-col gap-2">
          <Button
            size="icon"
            variant="outline"
            onClick={() => setShowAI(!showAI)}
            title="AI Assistant"
          >
            <Sparkles className="w-5 h-5" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            onClick={() => setShowVoiceRecorder(true)}
            title="Voice message"
          >
            <Mic className="w-5 h-5" />
          </Button>
          <Button
            size="icon"
            onClick={handleSend}
            disabled={!message.trim() || sendDirectMessage.isPending || sendGroupMsg.isPending}
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
      {showAI && <AIPanel currentDraft={message} onInsert={handleAIInsert} />}
    </div>
  );
}
