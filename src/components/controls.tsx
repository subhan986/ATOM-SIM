'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Waves, Atom, SlidersHorizontal } from 'lucide-react';

type ControlsProps = {
  n: number;
  l: number;
  m: number;
  bohrView: boolean;
  density: number;
  onNChange: (value: string) => void;
  onLChange: (value: string) => void;
  onMChange: (value: string) => void;
  onBohrViewChange: (checked: boolean) => void;
  onDensityChange: (value: number) => void;
};

const orbitalTypes = ['s', 'p', 'd', 'f'];

export function Controls({
  n,
  l,
  m,
  bohrView,
  density,
  onNChange,
  onLChange,
  onMChange,
  onBohrViewChange,
  onDensityChange,
}: ControlsProps) {
  const nOptions = [1, 2, 3, 4, 5, 6, 7];
  const lOptions = Array.from({ length: n }, (_, i) => i);
  const mOptions = Array.from({ length: 2 * l + 1 }, (_, i) => i - l);

  const orbitalType = l < orbitalTypes.length ? orbitalTypes[l] : '?';

  return (
    <div className="space-y-4 p-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Waves size={20} />
            Quantum Numbers
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="n-select">Principal (n): {n}</Label>
            <Select value={String(n)} onValueChange={onNChange}>
              <SelectTrigger id="n-select"><SelectValue /></SelectTrigger>
              <SelectContent>
                {nOptions.map((val) => (
                  <SelectItem key={val} value={String(val)}>{val}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="l-select">Azimuthal (l): {l} ({orbitalType}-orbital)</Label>
            <Select value={String(l)} onValueChange={onLChange}>
              <SelectTrigger id="l-select"><SelectValue /></SelectTrigger>
              <SelectContent>
                {lOptions.map((val) => (
                  <SelectItem key={val} value={String(val)}>{val}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="m-select">Magnetic (m): {m}</Label>
            <Select value={String(m)} onValueChange={onMChange}>
              <SelectTrigger id="m-select"><SelectValue /></SelectTrigger>
              <SelectContent>
                {mOptions.map((val) => (
                  <SelectItem key={val} value={String(val)}>{val}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <SlidersHorizontal size={20} />
            Visualization
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-3">
            <Label htmlFor="density-slider">Point Density: {density.toLocaleString()}</Label>
            <Slider
              id="density-slider"
              min={10000}
              max={200000}
              step={1000}
              value={[density]}
              onValueChange={(value) => onDensityChange(value[0])}
            />
          </div>
          <div className="flex items-center justify-between space-x-2">
            <Label htmlFor="bohr-switch" className="flex items-center gap-2">
              <Atom size={16}/>
              Compare with Bohr Model
            </Label>
            <Switch
              id="bohr-switch"
              checked={bohrView}
              onCheckedChange={onBohrViewChange}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
