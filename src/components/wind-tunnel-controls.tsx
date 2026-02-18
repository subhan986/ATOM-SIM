'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Wind, SlidersHorizontal } from 'lucide-react';

type WindTunnelControlsProps = {
  flowSpeed: number;
  onFlowSpeedChange: (value: number) => void;
};

export function WindTunnelControls({
  flowSpeed,
  onFlowSpeedChange,
}: WindTunnelControlsProps) {
  return (
    <div className="space-y-4 p-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <SlidersHorizontal size={20} />
            Simulation Parameters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="flow-speed-slider">Flow Speed: {flowSpeed.toFixed(3)}</Label>
            <Slider
              id="flow-speed-slider"
              min={0}
              max={0.2}
              step={0.001}
              value={[flowSpeed]}
              onValueChange={(value) => onFlowSpeedChange(value[0])}
            />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
             <CardTitle className="flex items-center gap-2 text-lg">
                <Wind size={20} />
                About
            </CardTitle>
        </CardHeader>
        <CardContent>
           <p className="text-xs text-muted-foreground">
            This simulation demonstrates airflow around different objects. The particles are deflected based on an approximation of aerodynamic drag for each shape.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
