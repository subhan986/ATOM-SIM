'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { BrainCircuit, SlidersHorizontal } from 'lucide-react';

type CalabiYauControlsProps = {
  animationSpeed: number;
  onAnimationSpeedChange: (value: number) => void;
  paramA: number;
  onParamAChange: (value: number) => void;
  paramB: number;
  onParamBChange: (value: number) => void;
};

export function CalabiYauControls({
  animationSpeed,
  onAnimationSpeedChange,
  paramA,
  onParamAChange,
  paramB,
  onParamBChange,
}: CalabiYauControlsProps) {
  return (
    <div className="space-y-4 p-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <SlidersHorizontal size={20} />
            Manifold Parameters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="speed-slider">Animation Speed: {animationSpeed.toFixed(1)}</Label>
            <Slider
              id="speed-slider"
              min={0}
              max={2}
              step={0.1}
              value={[animationSpeed]}
              onValueChange={(value) => onAnimationSpeedChange(value[0])}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="param-a-slider">Parameter A: {paramA.toFixed(2)}</Label>
            <Slider
              id="param-a-slider"
              min={0.1}
              max={2.0}
              step={0.05}
              value={[paramA]}
              onValueChange={(value) => onParamAChange(value[0])}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="param-b-slider">Parameter B: {paramB.toFixed(2)}</Label>
            <Slider
              id="param-b-slider"
              min={0.1}
              max={2.0}
              step={0.05}
              value={[paramB]}
              onValueChange={(value) => onParamBChange(value[0])}
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
             <CardTitle className="flex items-center gap-2 text-lg">
                <BrainCircuit size={20} />
                About
            </CardTitle>
        </CardHeader>
        <CardContent>
           <p className="text-xs text-muted-foreground">
            Calabi-Yau manifolds are complex, multi-dimensional shapes proposed by string theory to be the form of extra dimensions of the universe, curled up at a subatomic scale. This is a 3D artistic representation.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
