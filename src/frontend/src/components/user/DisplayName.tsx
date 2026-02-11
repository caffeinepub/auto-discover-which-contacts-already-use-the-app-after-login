import type { MembershipTier } from '../../backend';

interface DisplayNameProps {
  displayName: string;
  membership: MembershipTier;
  className?: string;
}

export default function DisplayName({ displayName, membership, className = '' }: DisplayNameProps) {
  if (membership === 'god') {
    return <span className={`god-name ${className}`}>{displayName}</span>;
  }

  return <span className={className}>{displayName}</span>;
}
