import { Badge } from '@/components/ui/badge';
import { Crown, Zap } from 'lucide-react';
import type { MembershipTier } from '../../backend';

interface MembershipBadgeProps {
  tier: MembershipTier;
}

export default function MembershipBadge({ tier }: MembershipBadgeProps) {
  if (tier === 'free') {
    return <Badge variant="secondary">Free</Badge>;
  }

  if (tier === 'pro') {
    return (
      <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0">
        <Zap className="w-3 h-3 mr-1" />
        Pro
      </Badge>
    );
  }

  return (
    <Badge className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white border-0">
      <Crown className="w-3 h-3 mr-1" />
      God
    </Badge>
  );
}
