'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { SlidersHorizontal, Waves } from 'lucide-react';

type KleinBottleControlsProps = {
  animationSpeed: number;
  onAnimationSpeedChange: (value: number) => void;
  wireframe: boolean;
  onWireframeChange: (value: boolean) => void;
};

export function KleinBottleControls({
  animationSpeed,
  onAnimationSpeedChange,
  wireframe,
  onWireframeChange,
}: KleinBottleControlsProps) {
  return (
    <div className="space-y-4 p-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <SlidersHorizontal size={20} />
            Bottle Parameters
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
          <div className="flex items-center justify-between space-x-2">
            <Label htmlFor="wireframe-switch" className="flex items-center gap-2">
                <Waves size={16} />
                Show Wireframe
            </Label>
            <Switch
                id="wireframe-switch"
                checked={wireframe}
                onCheckedChange={onWireframeChange}
            />
          </div>
           <p className="text-xs text-muted-foreground pt-2">
            A Klein bottle is a non-orientable surface, meaning it has no distinct "inside" and "outside".
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
