'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { SlidersHorizontal } from 'lucide-react';

type PenroseControlsProps = {
  animationSpeed: number;
  onAnimationSpeedChange: (value: number) => void;
};

export function PenroseControls({
  animationSpeed,
  onAnimationSpeedChange,
}: PenroseControlsProps) {
  return (
    <div className="space-y-4 p-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <SlidersHorizontal size={20} />
            Parameters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="speed-slider">Animation Speed: {animationSpeed.toFixed(1)}</Label>
            <Slider
              id="speed-slider"
              min={0}
              max={5}
              step={0.1}
              value={[animationSpeed]}
              onValueChange={(value) => onAnimationSpeedChange(value[0])}
            />
          </div>
           <p className="text-xs text-muted-foreground pt-2">
            The Penrose triangle is an impossible object. The 3D view is a trick of perspective—camera rotation is disabled to maintain the illusion.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
