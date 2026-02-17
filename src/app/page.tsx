'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import {
  SidebarProvider,
  Sidebar,
  SidebarTrigger,
  SidebarInset,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
} from '@/components/ui/sidebar';
import { Controls } from '@/components/controls';
import { Atom } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const QuantumViewer = dynamic(() => import('@/components/quantum-viewer'), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center bg-background/50">
      <div className="text-center space-y-4">
        <p className="text-lg font-medium text-muted-foreground">Loading 3D Viewer...</p>
        <Skeleton className="w-64 h-64 rounded-full" />
      </div>
    </div>
  ),
});

export default function Home() {
  const [n, setN] = useState(3);
  const [l, setL] = useState(2);
  const [m, setM] = useState(0);
  const [bohrView, setBohrView] = useState(false);
  const [density, setDensity] = useState(150000);
  const [particleType, setParticleType] = useState<'orbital' | 'wave' | 'blackhole'>('orbital');
  const [wavelength, setWavelength] = useState(10);
  const [colorScale, setColorScale] = useState(1.0);
  const [pointSize, setPointSize] = useState(0.05);
  
  // Black Hole State
  const [blackHoleMass, setBlackHoleMass] = useState(10);
  const [starCount, setStarCount] = useState(10000);
  const [accretionDisk, setAccretionDisk] = useState(true);
  const [observerMotion, setObserverMotion] = useState(true);
  const [observerDistance, setObserverDistance] = useState(11);
  const [aberration, setAberration] = useState(true);
  const [beaming, setBeaming] = useState(true);
  const [dopplerShift, setDopplerShift] = useState(true);
  const [gravitationalTimeDilation, setGravitationalTimeDilation] = useState(true);
  const [lorentzContraction, setLorentzContraction] = useState(true);


  const handleNChange = (newN: number) => {
    setN(newN);
    if (l >= newN) {
      const newL = Math.max(0, newN - 1);
      setL(newL);
      if (Math.abs(m) > newL) {
        setM(0);
      }
    }
  };

  const handleLChange = (newL: number) => {
    setL(newL);
    if (Math.abs(m) > newL) {
      setM(0);
    }
  };

  const handleMChange = (newM: number) => {
    setM(newM);
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <Atom className="text-primary" />
            <h2 className="font-semibold text-lg">QuantumOrbitals 3D</h2>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <Controls
            n={n}
            l={l}
            m={m}
            bohrView={bohrView}
            density={density}
            onNChange={handleNChange}
            onLChange={handleLChange}
            onMChange={handleMChange}
            onBohrViewChange={setBohrView}
            onDensityChange={setDensity}
            particleType={particleType}
            onParticleTypeChange={setParticleType}
            wavelength={wavelength}
            onWavelengthChange={setWavelength}
            colorScale={colorScale}
            onColorScaleChange={setColorScale}
            pointSize={pointSize}
            onPointSizeChange={setPointSize}
            blackHoleMass={blackHoleMass}
            onBlackHoleMassChange={setBlackHoleMass}
            starCount={starCount}
            onStarCountChange={setStarCount}
            accretionDisk={accretionDisk}
            onAccretionDiskChange={setAccretionDisk}
            observerMotion={observerMotion}
            onObserverMotionChange={setObserverMotion}
            observerDistance={observerDistance}
            onObserverDistanceChange={setObserverDistance}
            aberration={aberration}
            onAberrationChange={setAberration}
            beaming={beaming}
            onBeamingChange={setBeaming}
            dopplerShift={dopplerShift}
            onDopplerShiftChange={setDopplerShift}
            gravitationalTimeDilation={gravitationalTimeDilation}
            onGravitationalTimeDilationChange={setGravitationalTimeDilation}
            lorentzContraction={lorentzContraction}
            onLorentzContractionChange={setLorentzContraction}
          />
        </SidebarContent>
        <SidebarFooter>
          <p className="text-xs text-muted-foreground p-4 text-center">
            Built with Next.js, Three.js, and Genkit.
          </p>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-2 border-b">
           <SidebarTrigger />
          <h1 className="text-xl font-semibold tracking-tight">
            Interactive Physics Simulator
          </h1>
          <div className="w-9"></div>
        </header>
        <QuantumViewer
          n={n}
          l={l}
          m={m}
          bohrView={bohrView}
          density={density}
          particleType={particleType}
          wavelength={wavelength}
          colorScale={colorScale}
          pointSize={pointSize}
          blackHoleMass={blackHoleMass}
          starCount={starCount}
          accretionDisk={accretionDisk}
          observerDistance={observerDistance}
          observerMotion={observerMotion}
          aberration={aberration}
          beaming={beaming}
          dopplerShift={dopplerShift}
          gravitationalTimeDilation={gravitationalTimeDilation}
          lorentzContraction={lorentzContraction}
          key={`${n}-${l}-${m}-${density}-${bohrView}-${particleType}-${wavelength}-${colorScale}-${pointSize}-${blackHoleMass}-${starCount}-${accretionDisk}-${observerDistance}-${observerMotion}-${aberration}-${beaming}-${dopplerShift}-${gravitationalTimeDilation}-${lorentzContraction}`}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
