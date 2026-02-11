import { ReactNode } from 'react';
import BottomNav from './BottomNav';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Info } from 'lucide-react';
import type { ActiveView, ChatContext } from '../../App';
import DisplayName from '../user/DisplayName';
import { useGetUserProfile, useGetCallerUserProfile } from '../../hooks/useProfile';
import { useGetGroup } from '../../hooks/useQueries';

interface AppShellProps {
  children: ReactNode;
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  showBackButton?: boolean;
  onBack?: () => void;
  chatContext?: ChatContext | null;
}

export default function AppShell({
  children,
  activeView,
  onNavigate,
  showBackButton,
  onBack,
  chatContext,
}: AppShellProps) {
  const { data: currentProfile } = useGetCallerUserProfile();
  const { data: chatUserProfile } = useGetUserProfile(
    chatContext?.type === '1:1' ? chatContext.userId : undefined
  );
  const { data: groupData } = useGetGroup(
    chatContext?.type === 'group' ? chatContext.groupId : undefined
  );

  const getHeaderTitle = () => {
    if (activeView === 'chat-thread' && chatContext) {
      if (chatContext.type === '1:1' && chatUserProfile) {
        return (
          <DisplayName
            displayName={chatUserProfile.displayName}
            membership={chatUserProfile.membership}
          />
        );
      }
      if (chatContext.type === 'group' && groupData) {
        return groupData.name;
      }
      return chatContext.name || 'Chat';
    }
    if (activeView === 'group-details') return 'Group Details';
    return 'Messenger';
  };

  const showGroupInfo = activeView === 'chat-thread' && chatContext?.type === 'group';

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border safe-top">
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {showBackButton && onBack && (
              <Button variant="ghost" size="icon" onClick={onBack} className="shrink-0">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            )}
            <h1 className="text-lg font-semibold truncate">{getHeaderTitle()}</h1>
          </div>
          {showGroupInfo && chatContext?.groupId && (
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onBack && onBack()}
              className="shrink-0"
            >
              <Info className="w-5 h-5" />
            </Button>
          )}
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-hidden">{children}</main>

      {/* Bottom navigation - hide on thread/details views */}
      {activeView !== 'chat-thread' && activeView !== 'group-details' && (
        <BottomNav activeView={activeView} onNavigate={onNavigate} />
      )}
    </div>
  );
}
