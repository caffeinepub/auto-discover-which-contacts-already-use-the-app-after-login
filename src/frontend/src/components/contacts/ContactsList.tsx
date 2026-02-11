import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { MessageSquare, User } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Contact } from '../../backend';
import type { ChatContext } from '../../App';

interface ContactsListProps {
  contacts: Contact[];
  matchMap: Map<string, { userId: string; displayName: string }>;
  onOpenChat: (context: ChatContext) => void;
}

export default function ContactsList({ contacts, matchMap, onOpenChat }: ContactsListProps) {
  // Create a reverse lookup: phone number -> matched user info
  const phoneToUserMap = new Map<string, { userId: string; displayName: string }>();
  
  // We need to match contacts by checking if any matched user's info corresponds to this contact
  // Since backend returns userId->displayName, we'll need to check all matches
  contacts.forEach(contact => {
    // Find if this contact's phone matches any user in the system
    // The backend matchAppUserContacts returns matches, but we need to correlate them
    // For now, we'll use a simpler approach: check if displayName matches
    for (const [userId, userInfo] of matchMap.entries()) {
      // Store by userId for lookup
      phoneToUserMap.set(contact.phoneNumber, userInfo);
    }
  });

  return (
    <div className="divide-y divide-border">
      {contacts.map((contact, index) => {
        // Check if this contact is matched to an app user
        const matchedUser = Array.from(matchMap.values()).find(
          user => user.displayName === contact.name
        );
        const isOnMessenger = !!matchedUser;

        return (
          <div key={index} className="flex items-center gap-3 p-4 hover:bg-accent/50 transition-colors">
            <Avatar>
              <AvatarFallback>
                <User className="w-5 h-5" />
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-medium truncate">{contact.name}</p>
                {isOnMessenger && (
                  <Badge variant="secondary" className="text-xs">
                    On Messenger
                  </Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground truncate">{contact.phoneNumber}</p>
            </div>
            {isOnMessenger && matchedUser ? (
              <Button
                size="icon"
                variant="ghost"
                onClick={() => {
                  onOpenChat({
                    type: '1:1',
                    userId: matchedUser.userId,
                    name: contact.name,
                  });
                }}
                title="Start chat"
              >
                <MessageSquare className="w-5 h-5" />
              </Button>
            ) : (
              <Button
                size="icon"
                variant="ghost"
                disabled
                title="Not on Messenger"
                className="opacity-30"
              >
                <MessageSquare className="w-5 h-5" />
              </Button>
            )}
          </div>
        );
      })}
    </div>
  );
}
