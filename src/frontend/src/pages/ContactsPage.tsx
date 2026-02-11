import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Info } from 'lucide-react';
import { useGetContacts, useMatchAppUserContacts } from '../hooks/useQueries';
import EmptyState from '../components/empty/EmptyState';
import ContactUpsertDialog from '../components/contacts/ContactUpsertDialog';
import ContactsList from '../components/contacts/ContactsList';
import { Alert, AlertDescription } from '@/components/ui/alert';
import type { ChatContext } from '../App';

interface ContactsPageProps {
  onOpenChat: (context: ChatContext) => void;
}

export default function ContactsPage({ onOpenChat }: ContactsPageProps) {
  const { data: contacts = [], isLoading: contactsLoading } = useGetContacts();
  const { data: matchMap, isLoading: matchesLoading, error: matchError } = useMatchAppUserContacts();
  const [showAddContact, setShowAddContact] = useState(false);

  const isLoading = contactsLoading || matchesLoading;

  if (contactsLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">Loading contacts...</p>
      </div>
    );
  }

  if (contacts.length === 0) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-auto">
          <div className="p-4">
            <Alert className="mb-4">
              <Info className="h-4 w-4" />
              <AlertDescription>
                This web app cannot sync your device contacts. Add contacts manually to your in-app contact list, and we'll show you which ones are on Messenger.
              </AlertDescription>
            </Alert>
          </div>
          <EmptyState
            imagePath="/assets/generated/empty-contacts.dim_1200x800.png"
            title="No contacts yet"
            description="Add contacts to start chatting with friends and family"
          />
        </div>
        <div className="p-4 border-t border-border">
          <Button onClick={() => setShowAddContact(true)} className="w-full" size="lg">
            <Plus className="w-5 h-5 mr-2" />
            Add Contact
          </Button>
        </div>
        <ContactUpsertDialog open={showAddContact} onOpenChange={setShowAddContact} />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-auto">
        <div className="p-4">
          <Alert className="mb-4">
            <Info className="h-4 w-4" />
            <AlertDescription>
              Add contacts to your in-app list below. Contacts who are registered on Messenger will be marked as "On Messenger" and you can start chatting with them.
            </AlertDescription>
          </Alert>
        </div>
        {matchError && (
          <div className="px-4 pb-4">
            <Alert variant="destructive">
              <AlertDescription>
                {matchError instanceof Error ? matchError.message : 'Failed to load contact matches'}
              </AlertDescription>
            </Alert>
          </div>
        )}
        {matchesLoading ? (
          <div className="flex items-center justify-center py-8">
            <p className="text-muted-foreground">Discovering contacts...</p>
          </div>
        ) : (
          <ContactsList contacts={contacts} matchMap={matchMap || new Map()} onOpenChat={onOpenChat} />
        )}
      </div>
      <div className="p-4 border-t border-border">
        <Button onClick={() => setShowAddContact(true)} className="w-full" size="lg">
          <Plus className="w-5 h-5 mr-2" />
          Add Contact
        </Button>
      </div>
      <ContactUpsertDialog open={showAddContact} onOpenChange={setShowAddContact} />
    </div>
  );
}
