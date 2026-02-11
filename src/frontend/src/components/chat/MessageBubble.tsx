import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { useGetUserProfile } from '../../hooks/useProfile';
import { useDeleteMessage, useDeleteGroupMessage } from '../../hooks/useQueries';
import DisplayName from '../user/DisplayName';
import AttachmentRenderer from './AttachmentRenderer';
import type { Message } from '../../backend';
import type { ChatContext } from '../../App';
import { Button } from '@/components/ui/button';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreVertical } from 'lucide-react';

interface MessageBubbleProps {
  message: Message;
  context: ChatContext;
}

export default function MessageBubble({ message, context }: MessageBubbleProps) {
  const { identity } = useInternetIdentity();
  const { data: senderProfile } = useGetUserProfile(message.sender.toString());
  const deleteMessage = useDeleteMessage();
  const deleteGroupMessage = useDeleteGroupMessage();

  const isOwnMessage = identity?.getPrincipal().toString() === message.sender.toString();
  const isDeleted = message.deleted;

  const handleDelete = async () => {
    try {
      if (context.type === '1:1' && context.userId) {
        await deleteMessage.mutateAsync({ userId: context.userId, messageId: message.id });
        toast.success('Message deleted');
      } else if (context.type === 'group' && context.groupId) {
        await deleteGroupMessage.mutateAsync({ groupId: context.groupId, messageId: message.id });
        toast.success('Message deleted');
      }
    } catch (error: any) {
      console.error('Error deleting message:', error);
      toast.error(error.message || 'Failed to delete message');
    }
  };

  if (isDeleted) {
    return (
      <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
        <div className="max-w-[75%] px-4 py-2 rounded-2xl bg-muted/50 italic text-muted-foreground text-sm">
          This message was deleted
        </div>
      </div>
    );
  }

  const timestamp = new Date(Number(message.timestamp) / 1_000_000).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[75%] space-y-1`}>
        {context.type === 'group' && !isOwnMessage && senderProfile && (
          <div className="px-2 text-xs font-medium">
            <DisplayName
              displayName={senderProfile.displayName}
              membership={senderProfile.membership}
            />
          </div>
        )}
        <div className="relative group">
          <div
            className={`px-4 py-2 rounded-2xl ${
              isOwnMessage
                ? 'message-sent text-foreground rounded-br-sm'
                : 'message-received text-foreground rounded-bl-sm'
            }`}
          >
            {message.attachment && <AttachmentRenderer attachment={message.attachment} />}
            {message.content && <p className="whitespace-pre-wrap break-words">{message.content}</p>}
            <p className="text-xs opacity-70 mt-1">{timestamp}</p>
          </div>
          {isOwnMessage && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute -right-10 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleDelete} className="text-destructive">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </div>
  );
}
