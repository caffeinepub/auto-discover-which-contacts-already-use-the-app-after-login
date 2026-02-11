import { useState, useRef, useEffect } from 'react';
import { useGetMessagesWithUser, useGetGroupMessages } from '../hooks/useQueries';
import { ScrollArea } from '@/components/ui/scroll-area';
import MessageBubble from '../components/chat/MessageBubble';
import ChatComposer from '../components/chat/ChatComposer';
import type { ChatContext } from '../App';
import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';

interface ChatThreadPageProps {
  context: ChatContext;
  onOpenGroupDetails?: (groupId: bigint) => void;
}

export default function ChatThreadPage({ context, onOpenGroupDetails }: ChatThreadPageProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { data: directMessages = [] } = useGetMessagesWithUser(
    context.type === '1:1' ? context.userId : undefined
  );
  const { data: groupMessages = [] } = useGetGroupMessages(
    context.type === 'group' ? context.groupId : undefined
  );

  const messages = context.type === '1:1' ? directMessages : groupMessages;

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  return (
    <div className="h-full flex flex-col">
      {/* Messages */}
      <ScrollArea className="flex-1 px-4" ref={scrollRef}>
        <div className="space-y-4 py-4">
          {messages.map((message) => (
            <MessageBubble
              key={message.id.toString()}
              message={message}
              context={context}
            />
          ))}
        </div>
      </ScrollArea>

      {/* Composer */}
      <div className="border-t border-border">
        <ChatComposer context={context} />
      </div>
    </div>
  );
}
