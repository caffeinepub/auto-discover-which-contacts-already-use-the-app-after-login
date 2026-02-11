import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { rewriteTemplates, generateQuickReplies } from '../../utils/localAi';
import { Sparkles } from 'lucide-react';

interface AIPanelProps {
  currentDraft: string;
  onInsert: (text: string) => void;
}

export default function AIPanel({ currentDraft, onInsert }: AIPanelProps) {
  const quickReplies = generateQuickReplies();

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          AI Assistant
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="rewrite" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="rewrite">Rewrite</TabsTrigger>
            <TabsTrigger value="replies">Quick Replies</TabsTrigger>
          </TabsList>
          
          <TabsContent value="rewrite" className="space-y-2 mt-4">
            {currentDraft ? (
              <div className="space-y-2">
                {rewriteTemplates.map((template) => (
                  <Button
                    key={template.id}
                    variant="outline"
                    size="sm"
                    className="w-full justify-start"
                    onClick={() => onInsert(template.transform(currentDraft))}
                  >
                    <span className="font-medium">{template.name}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      {template.description}
                    </span>
                  </Button>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground text-center py-4">
                Type a message to see rewrite options
              </p>
            )}
          </TabsContent>
          
          <TabsContent value="replies" className="space-y-2 mt-4">
            {quickReplies.map((reply, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => onInsert(reply)}
              >
                {reply}
              </Button>
            ))}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
