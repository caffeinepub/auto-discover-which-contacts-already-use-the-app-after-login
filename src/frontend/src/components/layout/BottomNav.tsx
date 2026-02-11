import { MessageSquare, Radio, Users, Settings } from 'lucide-react';
import type { ActiveView } from '../../App';

interface BottomNavProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
}

export default function BottomNav({ activeView, onNavigate }: BottomNavProps) {
  const tabs = [
    { id: 'chats' as ActiveView, label: 'Chats', icon: MessageSquare },
    { id: 'status' as ActiveView, label: 'Status', icon: Radio },
    { id: 'contacts' as ActiveView, label: 'Contacts', icon: Users },
    { id: 'settings' as ActiveView, label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="bg-card border-t border-border safe-bottom">
      <div className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 flex-1 h-full transition-colors ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`}
            >
              <Icon className={`w-6 h-6 ${isActive ? 'fill-current' : ''}`} />
              <span className="text-xs font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
