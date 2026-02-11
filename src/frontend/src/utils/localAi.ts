// Local AI utilities - no external API calls

export interface RewriteTemplate {
  id: string;
  name: string;
  description: string;
  transform: (text: string) => string;
}

export const rewriteTemplates: RewriteTemplate[] = [
  {
    id: 'shorter',
    name: 'Make Shorter',
    description: 'Condense your message',
    transform: (text: string) => {
      const words = text.split(' ');
      if (words.length <= 5) return text;
      return words.slice(0, Math.ceil(words.length / 2)).join(' ') + '...';
    },
  },
  {
    id: 'formal',
    name: 'More Formal',
    description: 'Professional tone',
    transform: (text: string) => {
      return text
        .replace(/hey|hi|hello/gi, 'Greetings')
        .replace(/thanks|thx/gi, 'Thank you')
        .replace(/ok|okay/gi, 'Understood')
        .replace(/!/g, '.');
    },
  },
  {
    id: 'friendly',
    name: 'More Friendly',
    description: 'Casual and warm',
    transform: (text: string) => {
      const friendly = text + ' 😊';
      return friendly.replace(/\./g, '!');
    },
  },
  {
    id: 'enthusiastic',
    name: 'Enthusiastic',
    description: 'Add excitement',
    transform: (text: string) => {
      return text.replace(/\./g, '!') + ' 🎉';
    },
  },
];

export function generateQuickReplies(lastMessage?: string): string[] {
  if (!lastMessage) {
    return ['Thanks!', 'Sounds good 👍', 'Got it!'];
  }

  const lower = lastMessage.toLowerCase();
  
  if (lower.includes('?')) {
    return ['Yes, definitely!', 'Let me check', 'Not sure yet'];
  }
  
  if (lower.includes('thank')) {
    return ['You\'re welcome!', 'Happy to help!', 'Anytime! 😊'];
  }
  
  if (lower.includes('sorry')) {
    return ['No worries!', 'It\'s okay', 'All good!'];
  }
  
  if (lower.length > 100) {
    return ['Interesting!', 'Tell me more', 'I see'];
  }
  
  return ['Sounds good!', 'Got it 👍', 'Thanks for letting me know'];
}

export interface StatusTemplate {
  id: string;
  category: string;
  text: string;
}

export const statusTemplates: StatusTemplate[] = [
  { id: '1', category: 'Mood', text: 'Feeling great today! ✨' },
  { id: '2', category: 'Mood', text: 'Living my best life 🌟' },
  { id: '3', category: 'Mood', text: 'Grateful for today 🙏' },
  { id: '4', category: 'Activity', text: 'Coffee time ☕' },
  { id: '5', category: 'Activity', text: 'Working hard 💪' },
  { id: '6', category: 'Activity', text: 'Weekend vibes 🎉' },
  { id: '7', category: 'Quotes', text: 'Make today amazing!' },
  { id: '8', category: 'Quotes', text: 'Stay positive, work hard' },
  { id: '9', category: 'Quotes', text: 'Good vibes only ✌️' },
];
