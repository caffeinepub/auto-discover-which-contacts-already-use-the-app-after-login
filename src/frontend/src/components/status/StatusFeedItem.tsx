import { Card, CardContent } from '@/components/ui/card';
import { useGetUserProfile } from '../../hooks/useProfile';
import DisplayName from '../user/DisplayName';
import type { StatusPost } from '../../backend';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { User } from 'lucide-react';

interface StatusFeedItemProps {
  status: StatusPost;
}

export default function StatusFeedItem({ status }: StatusFeedItemProps) {
  const { data: userProfile } = useGetUserProfile(status.userId.toString());

  const timeAgo = () => {
    const now = Date.now() * 1_000_000;
    const diff = now - Number(status.timestamp);
    const hours = Math.floor(diff / (1_000_000_000 * 60 * 60));
    
    if (hours < 1) return 'Just now';
    if (hours === 1) return '1 hour ago';
    return `${hours} hours ago`;
  };

  return (
    <Card>
      <CardContent className="pt-6 space-y-4">
        <div className="flex items-center gap-3">
          <Avatar>
            {userProfile?.avatar ? (
              <AvatarImage src={userProfile.avatar.getDirectURL()} alt={userProfile.displayName} />
            ) : (
              <AvatarFallback>
                <User className="w-5 h-5" />
              </AvatarFallback>
            )}
          </Avatar>
          <div className="flex-1 min-w-0">
            {userProfile && (
              <DisplayName
                displayName={userProfile.displayName}
                membership={userProfile.membership}
                className="font-semibold"
              />
            )}
            <p className="text-xs text-muted-foreground">{timeAgo()}</p>
          </div>
        </div>
        
        {status.image && (
          <img
            src={status.image.getDirectURL()}
            alt="Status"
            className="w-full rounded-lg"
          />
        )}
        
        <p className="whitespace-pre-wrap">{status.content}</p>
      </CardContent>
    </Card>
  );
}
