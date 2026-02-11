import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import EmptyState from '../components/empty/EmptyState';
import CreateGroupDialog from '../components/groups/CreateGroupDialog';
import type { ChatContext } from '../App';

interface ChatsPageProps {
  onOpenChat: (context: ChatContext) => void;
}

export default function ChatsPage({ onOpenChat }: ChatsPageProps) {
  const [showCreateGroup, setShowCreateGroup] = useState(false);

  // For now, show empty state
  // In a real app, we'd track recent conversations
  const hasChats = false;

  const handleGroupCreated = (groupId: bigint, name: string) => {
    setShowCreateGroup(false);
    onOpenChat({ type: 'group', groupId, name });
  };

  if (!hasChats) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-auto">
          <EmptyState
            imagePath="/assets/generated/empty-chats.dim_1200x800.png"
            title="No chats yet"
            description="Start a conversation with your contacts or create a group chat"
          />
        </div>
        <div className="p-4 border-t border-border">
          <Button onClick={() => setShowCreateGroup(true)} className="w-full" size="lg">
            <Plus className="w-5 h-5 mr-2" />
            New Group Chat
          </Button>
        </div>
        <CreateGroupDialog
          open={showCreateGroup}
          onOpenChange={setShowCreateGroup}
          onGroupCreated={handleGroupCreated}
        />
      </div>
    );
  }

  return (
    <div className="h-full">
      {/* Chat list would go here */}
    </div>
  );
}
