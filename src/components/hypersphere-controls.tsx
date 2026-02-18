'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Globe, SlidersHorizontal } from 'lucide-react';

type HypersphereControlsProps = {
  animationSpeed: number;
  onAnimationSpeedChange: (value: number) => void;
  density: number;
  onDensityChange: (value: number) => void;
  pointSize: number;
  onPointSizeChange: (value: number) => void;
};

export function HypersphereControls({
  animationSpeed,
  onAnimationSpeedChange,
  density,
  onDensityChange,
  pointSize,
  onPointSizeChange,
}: HypersphereControlsProps) {
  return (
    <div className="space-y-4 p-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <SlidersHorizontal size={20} />
            4D Parameters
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
          <div className="space-y-2">
            <Label htmlFor="density-slider">Point Density: {density.toLocaleString()}</Label>
            <Slider
              id="density-slider"
              min={5000}
              max={50000}
              step={1000}
              value={[density]}
              onValueChange={(value) => onDensityChange(value[0])}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="point-size-slider">Point Size: {pointSize.toFixed(3)}</Label>
            <Slider
              id="point-size-slider"
              min={0.001}
              max={0.05}
              step={0.001}
              value={[pointSize]}
              onValueChange={(value) => onPointSizeChange(value[0])}
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
             <CardTitle className="flex items-center gap-2 text-lg">
                <Globe size={20} />
                About
            </CardTitle>
        </CardHeader>
        <CardContent>
           <p className="text-xs text-muted-foreground">
            A hypersphere (or 3-sphere) is a four-dimensional shape. This is a stereographic projection of it into 3D space, which makes it appear to turn itself inside out as it rotates through the 4th dimension.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
