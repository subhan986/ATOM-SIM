'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Waves, Atom, SlidersHorizontal, Orbit, Sigma, CircleDotDashed, Star } from 'lucide-react';

type ControlsProps = {
  n: number;
  l: number;
  m: number;
  bohrView: boolean;
  density: number;
  onNChange: (value: number) => void;
  onLChange: (value: number) => void;
  onMChange: (value: number) => void;
  onBohrViewChange: (checked: boolean) => void;
  onDensityChange: (value: number) => void;
  particleType: 'orbital' | 'wave' | 'blackhole';
  onParticleTypeChange: (value: 'orbital' | 'wave' | 'blackhole') => void;
  wavelength: number;
  onWavelengthChange: (value: number) => void;
  colorScale: number;
  onColorScaleChange: (value: number) => void;
  pointSize: number;
  onPointSizeChange: (value: number) => void;
  blackHoleMass: number;
  onBlackHoleMassChange: (value: number) => void;
  starCount: number;
  onStarCountChange: (value: number) => void;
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
  particleType,
  onParticleTypeChange,
  wavelength,
  onWavelengthChange,
  colorScale,
  onColorScaleChange,
  pointSize,
  onPointSizeChange,
  blackHoleMass,
  onBlackHoleMassChange,
  starCount,
  onStarCountChange,
}: ControlsProps) {
  const orbitalTypeDisplay = l < orbitalTypes.length ? orbitalTypes[l] : '?';

  return (
    <div className="space-y-4 p-2">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Orbit size={20} />
            Simulation Mode
          </CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup
            value={particleType}
            onValueChange={onParticleTypeChange as (value: string) => void}
            className="space-y-1"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="orbital" id="r1" />
              <Label htmlFor="r1">Electron Orbitals</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="wave" id="r2" />
              <Label htmlFor="r2">Wave-Particle Duality</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="blackhole" id="r3" />
              <Label htmlFor="r3">Black Hole</Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {particleType === 'orbital' && (
        <>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Waves size={20} />
                Quantum Numbers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="n-slider">Principal (n): {n}</Label>
                <Slider
                  id="n-slider"
                  min={1}
                  max={7}
                  step={1}
                  value={[n]}
                  onValueChange={(value) => onNChange(value[0])}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="l-slider">
                  Azimuthal (l): {l} ({orbitalTypeDisplay}-orbital)
                </Label>
                <Slider
                  id="l-slider"
                  min={0}
                  max={n > 0 ? n - 1 : 0}
                  step={1}
                  value={[l]}
                  onValueChange={(value) => onLChange(value[0])}
                  disabled={n <= 0}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="m-slider">Magnetic (m): {m}</Label>
                <Slider
                  id="m-slider"
                  min={-l}
                  max={l}
                  step={1}
                  value={[m]}
                  onValueChange={(value) => onMChange(value[0])}
                  disabled={l < 0}
                />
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
                <Label htmlFor="density-slider">
                  Point Density: {density.toLocaleString()}
                </Label>
                <Slider
                  id="density-slider"
                  min={10000}
                  max={250000}
                  step={1000}
                  value={[density]}
                  onValueChange={(value) => onDensityChange(value[0])}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="color-scale-slider">
                  Color Scale: {colorScale.toFixed(1)}
                </Label>
                <Slider
                  id="color-scale-slider"
                  min={0.1}
                  max={2.0}
                  step={0.1}
                  value={[colorScale]}
                  onValueChange={(value) => onColorScaleChange(value[0])}
                />
              </div>
              <div className="space-y-3">
                <Label htmlFor="point-size-slider">
                  Point Size: {pointSize.toFixed(2)}
                </Label>
                <Slider
                  id="point-size-slider"
                  min={0.01}
                  max={0.2}
                  step={0.01}
                  value={[pointSize]}
                  onValueChange={(value) => onPointSizeChange(value[0])}
                />
              </div>
              <div className="flex items-center justify-between space-x-2">
                <Label htmlFor="bohr-switch" className="flex items-center gap-2">
                  <Atom size={16} />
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
        </>
      )}

      {particleType === 'wave' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sigma size={20} />
              Wave Properties
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="wavelength-slider">
                de Broglie Wavelength: {wavelength}
              </Label>
              <Slider
                id="wavelength-slider"
                min={2}
                max={50}
                step={1}
                value={[wavelength]}
                onValueChange={(value) => onWavelengthChange(value[0])}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {particleType === 'blackhole' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CircleDotDashed size={20} />
              Black Hole Properties
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="mass-slider">
                Mass: {blackHoleMass}
              </Label>
              <Slider
                id="mass-slider"
                min={1}
                max={20}
                step={1}
                value={[blackHoleMass]}
                onValueChange={(value) => onBlackHoleMassChange(value[0])}
              />
            </div>
            <div className="space-y-3">
              <Label htmlFor="stars-slider">
                Star Density: {starCount.toLocaleString()}
              </Label>
              <Slider
                id="stars-slider"
                min={1000}
                max={20000}
                step={1000}
                value={[starCount]}
                onValueChange={(value) => onStarCountChange(value[0])}
              />
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
