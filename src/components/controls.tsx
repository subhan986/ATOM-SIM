'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Waves, Atom, SlidersHorizontal, Orbit, Sigma, CircleDotDashed, Star, Telescope, Checkbox, Move3d } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Explanation } from './explanation';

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
  // Black Hole
  blackHoleMass: number;
  onBlackHoleMassChange: (value: number) => void;
  starCount: number;
  onStarCountChange: (value: number) => void;
  accretionDisk: boolean;
  onAccretionDiskChange: (checked: boolean) => void;
  observerMotion: boolean;
  onObserverMotionChange: (checked: boolean) => void;
  observerDistance: number;
  onObserverDistanceChange: (value: number) => void;
  aberration: boolean;
  onAberrationChange: (checked: boolean) => void;
  beaming: boolean;
  onBeamingChange: (checked: boolean) => void;
  dopplerShift: boolean;
  onDopplerShiftChange: (checked: boolean) => void;
  gravitationalTimeDilation: boolean;
  onGravitationalTimeDilationChange: (checked: boolean) => void;
  lorentzContraction: boolean;
  onLorentzContractionChange: (checked: boolean) => void;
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
  accretionDisk,
  onAccretionDiskChange,
  observerMotion,
  onObserverMotionChange,
  observerDistance,
  onObserverDistanceChange,
  aberration,
  onAberrationChange,
  beaming,
  onBeamingChange,
  dopplerShift,
  onDopplerShiftChange,
  gravitationalTimeDilation,
  onGravitationalTimeDilationChange,
  lorentzContraction,
  onLorentzContractionChange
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
          <Explanation n={n} l={l} m={m} />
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
        <div className='space-y-4'>
          <Card>
            <CardContent className='pt-6 space-y-4'>
               <div className="space-y-2">
                <Label>Quality</Label>
                 <Select defaultValue='medium'>
                  <SelectTrigger>
                    <SelectValue placeholder="Select quality" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                  </SelectContent>
                </Select>
              </div>
               <div className="flex items-center space-x-2">
                  <Switch
                    id="accretion-disk-switch"
                    checked={accretionDisk}
                    onCheckedChange={onAccretionDiskChange}
                  />
                  <Label htmlFor="accretion-disk-switch">Accretion Disk</Label>
              </div>
            </CardContent>
          </Card>
          <Accordion type="multiple" className="w-full" defaultValue={['item-1', 'item-2']}>
            <AccordionItem value="item-1">
              <AccordionTrigger className='font-semibold'>Observer</AccordionTrigger>
              <AccordionContent className='space-y-4'>
                <div className="flex items-center space-x-2">
                  <Switch
                      id="observer-motion-switch"
                      checked={observerMotion}
                      onCheckedChange={onObserverMotionChange}
                    />
                  <Label htmlFor="observer-motion-switch">Motion</Label>
                </div>
                <div className="space-y-3">
                  <Label htmlFor="distance-slider">
                    Distance: {observerDistance}
                  </Label>
                  <Slider
                    id="distance-slider"
                    min={5}
                    max={50}
                    step={1}
                    value={[observerDistance]}
                    onValueChange={(v) => onObserverDistanceChange(v[0])}
                  />
                </div>
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="item-2">
              <AccordionTrigger className='font-semibold'>Relativistic Effects</AccordionTrigger>
              <AccordionContent className='space-y-2'>
                 <div className="flex items-center space-x-2">
                    <Switch id="aberration-switch" checked={aberration} onCheckedChange={onAberrationChange} />
                    <Label htmlFor="aberration-switch">Aberration</Label>
                </div>
                 <div className="flex items-center space-x-2">
                    <Switch id="beaming-switch" checked={beaming} onCheckedChange={onBeamingChange} />
                    <Label htmlFor="beaming-switch">Beaming</Label>
                </div>
                 <div className="flex items-center space-x-2">
                    <Switch id="doppler-switch" checked={dopplerShift} onCheckedChange={onDopplerShiftChange} />
                    <Label htmlFor="doppler-switch">Doppler Shift</Label>
                </div>
                 <div className="flex items-center space-x-2">
                    <Switch id="grav-time-switch" checked={gravitationalTimeDilation} onCheckedChange={onGravitationalTimeDilationChange} />
                    <Label htmlFor="grav-time-switch">Gravitational Time Dilation</Label>
                </div>
                 <div className="flex items-center space-x-2">
                    <Switch id="lorentz-switch" checked={lorentzContraction} onCheckedChange={onLorentzContractionChange} />
                    <Label htmlFor="lorentz-switch">Lorentz Contraction</Label>
                </div>
              </AccordionContent>
            </AccordionItem>
             <AccordionItem value="item-3">
              <AccordionTrigger className='font-semibold'>Black Hole</AccordionTrigger>
              <AccordionContent className='space-y-4'>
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
              </AccordionContent>
            </AccordionItem>
             <AccordionItem value="item-4">
              <AccordionTrigger className='font-semibold'>Environment</AccordionTrigger>
              <AccordionContent className='space-y-4'>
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
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      )}
    </div>
  );
}
