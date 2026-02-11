import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useGetContacts, useAddGroupMember } from '../../hooks/useQueries';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface AddMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: bigint;
}

export default function AddMemberDialog({ open, onOpenChange, groupId }: AddMemberDialogProps) {
  const { data: contacts = [] } = useGetContacts();
  const addMember = useAddGroupMember();
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedContacts.length === 0) {
      toast.error('Please select at least one contact');
      return;
    }

    // Note: In a real app, we'd need to resolve phone numbers to user IDs
    // For now, this demonstrates the UI flow
    toast.info('Contact-to-user mapping not yet implemented');
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Members</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2 max-h-64 overflow-auto">
            {contacts.map((contact, index) => (
              <div key={index} className="flex items-center space-x-2">
                <Checkbox
                  id={`contact-${index}`}
                  checked={selectedContacts.includes(contact.phoneNumber)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      setSelectedContacts([...selectedContacts, contact.phoneNumber]);
                    } else {
                      setSelectedContacts(selectedContacts.filter(p => p !== contact.phoneNumber));
                    }
                  }}
                />
                <Label htmlFor={`contact-${index}`} className="flex-1 cursor-pointer">
                  <div>
                    <p className="font-medium">{contact.name}</p>
                    <p className="text-sm text-muted-foreground">{contact.phoneNumber}</p>
                  </div>
                </Label>
              </div>
            ))}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={addMember.isPending}>
              {addMember.isPending ? 'Adding...' : 'Add Members'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
