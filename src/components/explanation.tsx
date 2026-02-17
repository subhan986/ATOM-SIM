'use client';

import { useEffect, useState, useTransition } from 'react';
import { generateOrbitalExplanation } from '@/lib/actions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Bot, AlertTriangle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type ExplanationProps = {
  n: number;
  l: number;
  m: number;
};

const orbitalTypes: { [key: number]: 's' | 'p' | 'd' | 'f' } = {
  0: 's',
  1: 'p',
  2: 'd',
  3: 'f',
};

export function Explanation({ n, l, m }: ExplanationProps) {
  const [explanation, setExplanation] = useState('');
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();

  useEffect(() => {
    const orbitalType = orbitalTypes[l];
    if (orbitalType === undefined) {
      setExplanation("This combination of quantum numbers does not correspond to a standard s, p, d, or f orbital.");
      return;
    }

    startTransition(async () => {
      const result = await generateOrbitalExplanation({ n, l, m, orbitalType });
      if (result.success) {
        setExplanation(result.explanation);
      } else {
        setExplanation('');
        toast({
          variant: "destructive",
          title: "AI Explanation Failed",
          description: result.error,
        });
      }
    });
  }, [n, l, m, toast]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Bot size={20} />
          AI Explanation
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isPending ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : explanation ? (
          <p className="text-sm text-muted-foreground leading-relaxed">
            {explanation}
          </p>
        ) : (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Could not load the AI-generated explanation. Please check your connection or try again.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
