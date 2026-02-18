'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { GitCommit, SlidersHorizontal } from 'lucide-react';

type CliffordTorusControlsProps = {
  animationSpeed: number;
  onAnimationSpeedChange: (value: number) => void;
  density: number;
  onDensityChange: (value: number) => void;
  pointSize: number;
  onPointSizeChange: (value: number) => void;
};

export function CliffordTorusControls({
  animationSpeed,
  onAnimationSpeedChange,
  density,
  onDensityChange,
  pointSize,
  onPointSizeChange,
}: CliffordTorusControlsProps) {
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
              max={100000}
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
                <GitCommit size={20} />
                About
            </CardTitle>
        </CardHeader>
        <CardContent>
           <p className="text-xs text-muted-foreground">
            The Clifford Torus is a surface in 4D space, analogous to a standard donut-shaped torus in 3D. It can be thought of as the Cartesian product of two circles. This is a stereographic projection of it into 3D space.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
