import { useState, useEffect } from 'react';
import { useInternetIdentity } from './hooks/useInternetIdentity';
import { useGetCallerUserProfile } from './hooks/useProfile';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import AppShell from './components/layout/AppShell';
import ProfileSetupDialog from './components/profile/ProfileSetupDialog';
import ChatsPage from './pages/ChatsPage';
import StatusPage from './pages/StatusPage';
import ContactsPage from './pages/ContactsPage';
import SettingsPage from './pages/SettingsPage';
import ChatThreadPage from './pages/ChatThreadPage';
import GroupDetailsPage from './pages/GroupDetailsPage';
import { Button } from '@/components/ui/button';
import { MessageSquare } from 'lucide-react';

export type ActiveView = 'chats' | 'status' | 'contacts' | 'settings' | 'chat-thread' | 'group-details';

export interface ChatContext {
  type: '1:1' | 'group';
  userId?: string;
  groupId?: bigint;
  name?: string;
}

function App() {
  const { identity, login, loginStatus } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched } = useGetCallerUserProfile();
  
  const [activeView, setActiveView] = useState<ActiveView>('chats');
  const [chatContext, setChatContext] = useState<ChatContext | null>(null);
  const [groupDetailsId, setGroupDetailsId] = useState<bigint | null>(null);

  const isAuthenticated = !!identity;
  
  // Show profile setup if:
  // 1. User is authenticated
  // 2. Profile is not loading
  // 3. Profile data has been fetched
  // 4. Either profile is null OR phoneNumber is empty
  const showProfileSetup = 
    isAuthenticated && 
    !profileLoading && 
    isFetched && 
    (userProfile === null || (userProfile && !userProfile.phoneNumber.trim()));

  // Navigate to chat thread
  const openChatThread = (context: ChatContext) => {
    setChatContext(context);
    setActiveView('chat-thread');
  };

  // Navigate to group details
  const openGroupDetails = (groupId: bigint) => {
    setGroupDetailsId(groupId);
    setActiveView('group-details');
  };

  // Navigate back from thread or group details
  const navigateBack = () => {
    if (activeView === 'group-details') {
      setActiveView('chat-thread');
      setGroupDetailsId(null);
    } else {
      setActiveView('chats');
      setChatContext(null);
    }
  };

  // Login screen
  if (!isAuthenticated) {
    return (
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10 p-4">
          <div className="max-w-md w-full space-y-8 text-center">
            <div className="space-y-4">
              <div className="w-24 h-24 mx-auto bg-primary rounded-3xl flex items-center justify-center shadow-lg">
                <MessageSquare className="w-12 h-12 text-primary-foreground" />
              </div>
              <h1 className="text-4xl font-bold tracking-tight">Messenger</h1>
              <p className="text-muted-foreground text-lg">
                Connect with friends and family through secure messaging
              </p>
            </div>
            
            <div className="space-y-4 pt-8">
              <Button
                onClick={login}
                disabled={loginStatus === 'logging-in'}
                size="lg"
                className="w-full text-lg h-14 rounded-2xl"
              >
                {loginStatus === 'logging-in' ? 'Connecting...' : 'Get Started'}
              </Button>
              <p className="text-sm text-muted-foreground">
                Secure authentication powered by Internet Identity
              </p>
            </div>
          </div>
        </div>
        <Toaster />
      </ThemeProvider>
    );
  }

  // Profile setup
  if (showProfileSetup) {
    return (
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <ProfileSetupDialog open={true} existingProfile={userProfile || undefined} />
        <Toaster />
      </ThemeProvider>
    );
  }

  // Main app
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <AppShell
        activeView={activeView}
        onNavigate={setActiveView}
        showBackButton={activeView === 'chat-thread' || activeView === 'group-details'}
        onBack={navigateBack}
        chatContext={chatContext}
      >
        {activeView === 'chats' && <ChatsPage onOpenChat={openChatThread} />}
        {activeView === 'status' && <StatusPage />}
        {activeView === 'contacts' && <ContactsPage onOpenChat={openChatThread} />}
        {activeView === 'settings' && <SettingsPage />}
        {activeView === 'chat-thread' && chatContext && (
          <ChatThreadPage
            context={chatContext}
            onOpenGroupDetails={openGroupDetails}
          />
        )}
        {activeView === 'group-details' && groupDetailsId && (
          <GroupDetailsPage groupId={groupDetailsId} />
        )}
      </AppShell>
      <Toaster />
    </ThemeProvider>
  );
}

export default App;
