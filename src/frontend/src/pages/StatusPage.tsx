import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useGetRecentStatuses } from '../hooks/useQueries';
import EmptyState from '../components/empty/EmptyState';
import StatusComposer from '../components/status/StatusComposer';
import StatusFeedItem from '../components/status/StatusFeedItem';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function StatusPage() {
  const { data: statuses = [], isLoading } = useGetRecentStatuses();
  const [showComposer, setShowComposer] = useState(false);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <p className="text-muted-foreground">Loading statuses...</p>
      </div>
    );
  }

  if (statuses.length === 0) {
    return (
      <div className="h-full flex flex-col">
        <div className="flex-1 overflow-auto">
          <EmptyState
            imagePath="/assets/generated/empty-status.dim_1200x800.png"
            title="No status updates"
            description="Share what's on your mind with a status update"
          />
        </div>
        <div className="p-4 border-t border-border">
          <Button onClick={() => setShowComposer(true)} className="w-full" size="lg">
            <Plus className="w-5 h-5 mr-2" />
            Post Status
          </Button>
        </div>
        <StatusComposer open={showComposer} onOpenChange={setShowComposer} />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      <ScrollArea className="flex-1">
        <div className="space-y-4 p-4">
          {statuses.map((status) => (
            <StatusFeedItem key={status.id.toString()} status={status} />
          ))}
        </div>
      </ScrollArea>
      <div className="p-4 border-t border-border">
        <Button onClick={() => setShowComposer(true)} className="w-full" size="lg">
          <Plus className="w-5 h-5 mr-2" />
          Post Status
        </Button>
      </div>
      <StatusComposer open={showComposer} onOpenChange={setShowComposer} />
    </div>
  );
}
