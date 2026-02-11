import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { User, Crown, Trash2 } from 'lucide-react';
import { useGetUserProfile, useGetCallerUserProfile } from '../../hooks/useProfile';
import { useRemoveGroupMember } from '../../hooks/useQueries';
import DisplayName from '../user/DisplayName';
import type { GroupChatView } from '../../backend';
import { toast } from 'sonner';

interface GroupMembersListProps {
  group: GroupChatView;
}

export default function GroupMembersList({ group }: GroupMembersListProps) {
  const { data: currentProfile } = useGetCallerUserProfile();
  const removeMember = useRemoveGroupMember();

  const isCurrentUserAdmin = currentProfile && group.admins.some(
    admin => admin.toString() === currentProfile.displayName
  );

  const handleRemove = async (memberId: string) => {
    try {
      await removeMember.mutateAsync({ groupId: group.id, memberId });
      toast.success('Member removed');
    } catch (error: any) {
      console.error('Error removing member:', error);
      toast.error(error.message || 'Failed to remove member');
    }
  };

  return (
    <div className="space-y-2">
      {group.members.map((memberId) => {
        const isAdmin = group.admins.some(admin => admin.toString() === memberId.toString());
        return (
          <MemberRow
            key={memberId.toString()}
            memberId={memberId.toString()}
            isAdmin={isAdmin}
            canRemove={!!isCurrentUserAdmin}
            onRemove={handleRemove}
          />
        );
      })}
    </div>
  );
}

function MemberRow({
  memberId,
  isAdmin,
  canRemove,
  onRemove,
}: {
  memberId: string;
  isAdmin: boolean;
  canRemove: boolean;
  onRemove: (id: string) => void;
}) {
  const { data: profile } = useGetUserProfile(memberId);

  if (!profile) return null;

  return (
    <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent/50">
      <Avatar className="w-10 h-10">
        <AvatarFallback>
          <User className="w-5 h-5" />
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <DisplayName
          displayName={profile.displayName}
          membership={profile.membership}
          className="font-medium"
        />
        {isAdmin && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Crown className="w-3 h-3" />
            Admin
          </div>
        )}
      </div>
      {canRemove && !isAdmin && (
        <Button
          size="icon"
          variant="ghost"
          onClick={() => onRemove(memberId)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
}
