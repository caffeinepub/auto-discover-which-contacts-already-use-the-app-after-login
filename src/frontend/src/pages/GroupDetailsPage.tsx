import { useGetGroup } from '../hooks/useQueries';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import GroupMembersList from '../components/groups/GroupMembersList';
import AddMemberDialog from '../components/groups/AddMemberDialog';
import { Button } from '@/components/ui/button';
import { UserPlus } from 'lucide-react';
import { useState } from 'react';

interface GroupDetailsPageProps {
  groupId: bigint;
}

export default function GroupDetailsPage({ groupId }: GroupDetailsPageProps) {
  const { data: group, isLoading } = useGetGroup(groupId);
  const [showAddMember, setShowAddMember] = useState(false);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">Loading group details...</p>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">Group not found</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto">
      <div className="max-w-2xl mx-auto p-4 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{group.name}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {group.members.length} {group.members.length === 1 ? 'member' : 'members'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Members</CardTitle>
            <Button size="sm" onClick={() => setShowAddMember(true)}>
              <UserPlus className="w-4 h-4 mr-2" />
              Add
            </Button>
          </CardHeader>
          <CardContent>
            <GroupMembersList group={group} />
          </CardContent>
        </Card>

        <AddMemberDialog
          open={showAddMember}
          onOpenChange={setShowAddMember}
          groupId={groupId}
        />
      </div>
    </div>
  );
}
