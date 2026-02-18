'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { SlidersHorizontal } from 'lucide-react';

type TesseractControlsProps = {
  rotationSpeedXY: number;
  onRotationSpeedXYChange: (value: number) => void;
  rotationSpeedZW: number;
  onRotationSpeedZWChange: (value: number) => void;
};

export function TesseractControls({
  rotationSpeedXY,
  onRotationSpeedXYChange,
  rotationSpeedZW,
  onRotationSpeedZWChange,
}: TesseractControlsProps) {
  return (
    <div className="space-y-4 p-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <SlidersHorizontal size={20} />
            4D Rotation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="xy-speed-slider">XY Plane Speed: {rotationSpeedXY.toFixed(1)}</Label>
            <Slider
              id="xy-speed-slider"
              min={0}
              max={10}
              step={0.1}
              value={[rotationSpeedXY]}
              onValueChange={(value) => onRotationSpeedXYChange(value[0])}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="zw-speed-slider">
              ZW Plane Speed: {rotationSpeedZW.toFixed(1)}
            </Label>
            <Slider
              id="zw-speed-slider"
              min={0}
              max={10}
              step={0.1}
              value={[rotationSpeedZW]}
              onValueChange={(value) => onRotationSpeedZWChange(value[0])}
            />
          </div>
           <p className="text-xs text-muted-foreground pt-2">
            The tesseract is also undergoing constant rotation in other 4D planes to create a dynamic effect.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
