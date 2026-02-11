import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSaveCallerUserProfile } from '../../hooks/useProfile';
import AvatarPicker from './AvatarPicker';
import { ExternalBlob, type UserProfile, MembershipTier } from '../../backend';
import { toast } from 'sonner';

interface ProfileSetupDialogProps {
  open: boolean;
  existingProfile?: UserProfile;
}

export default function ProfileSetupDialog({ open, existingProfile }: ProfileSetupDialogProps) {
  const [displayName, setDisplayName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [avatarBlob, setAvatarBlob] = useState<ExternalBlob | null>(null);
  
  const saveProfile = useSaveCallerUserProfile();

  // Prefill form if editing existing profile
  useEffect(() => {
    if (existingProfile) {
      setDisplayName(existingProfile.displayName);
      setPhoneNumber(existingProfile.phoneNumber);
      if (existingProfile.avatar) {
        setAvatarBlob(existingProfile.avatar);
      }
    }
  }, [existingProfile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!displayName.trim() || !phoneNumber.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const profile: UserProfile = {
        displayName: displayName.trim(),
        phoneNumber: phoneNumber.trim(),
        avatar: avatarBlob || undefined,
        membership: existingProfile?.membership || MembershipTier.free,
      };

      await saveProfile.mutateAsync(profile);
      toast.success(existingProfile ? 'Profile updated successfully!' : 'Profile created successfully!');
    } catch (error) {
      console.error('Error saving profile:', error);
      toast.error('Failed to save profile');
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>
            {existingProfile ? 'Complete Your Profile' : 'Welcome to Messenger'}
          </DialogTitle>
          <DialogDescription>
            {existingProfile 
              ? 'Please add your phone number to enable contact discovery'
              : "Let's set up your profile to get started"}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <AvatarPicker value={avatarBlob} onChange={setAvatarBlob} />
          
          <div className="space-y-2">
            <Label htmlFor="displayName">Display Name *</Label>
            <Input
              id="displayName"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Enter your name"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number *</Label>
            <Input
              id="phoneNumber"
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+1 234 567 8900"
              required
            />
            <p className="text-xs text-muted-foreground">
              Required for contact discovery - we'll show you which of your contacts are on Messenger
            </p>
          </div>
          
          <Button type="submit" className="w-full" disabled={saveProfile.isPending}>
            {saveProfile.isPending ? 'Saving...' : existingProfile ? 'Update Profile' : 'Create Profile'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
