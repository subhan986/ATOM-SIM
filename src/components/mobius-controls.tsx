'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { SlidersHorizontal } from 'lucide-react';

type MobiusControlsProps = {
  twists: number;
  onTwistsChange: (value: number) => void;
  width: number;
  onWidthChange: (value: number) => void;
  segments: number;
  onSegmentsChange: (value: number) => void;
};

export function MobiusControls({
  twists,
  onTwistsChange,
  width,
  onWidthChange,
  segments,
  onSegmentsChange,
}: MobiusControlsProps) {
  return (
    <div className="space-y-4 p-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <SlidersHorizontal size={20} />
            Möbius Parameters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="twists-slider">Twists: {twists}</Label>
            <Slider
              id="twists-slider"
              min={1}
              max={10}
              step={1}
              value={[twists]}
              onValueChange={(value) => onTwistsChange(value[0])}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="width-slider">
              Width: {width.toFixed(2)}
            </Label>
            <Slider
              id="width-slider"
              min={0.1}
              max={3}
              step={0.1}
              value={[width]}
              onValueChange={(value) => onWidthChange(value[0])}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="segments-slider">Detail: {segments}</Label>
            <Slider
              id="segments-slider"
              min={20}
              max={500}
              step={10}
              value={[segments]}
              onValueChange={(value) => onSegmentsChange(value[0])}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
