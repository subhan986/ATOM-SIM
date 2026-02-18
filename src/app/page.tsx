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
} from '@/components/ui/sidebar';
import { Controls } from '@/components/controls';
import { MobiusControls } from '@/components/mobius-controls';
import { Atom, InfinityIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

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

const MobiusViewer = dynamic(() => import('@/components/mobius-viewer'), {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center bg-background/50">
        <div className="text-center space-y-4">
          <p className="text-lg font-medium text-muted-foreground">Loading 3D Viewer...</p>
          <Skeleton className="w-64 h-64 rounded-md" />
        </div>
      </div>
    ),
  });

export default function Home() {
    const [simulationMode, setSimulationMode] = useState('quantum');

  const [n, setN] = useState(3);
  const [l, setL] = useState(2);
  const [m, setM] = useState(0);
  const [bohrView, setBohrView] = useState(false);
  const [density, setDensity] = useState(150000);
  const [colorScale, setColorScale] = useState(1.0);
  const [pointSize, setPointSize] = useState(0.05);

  const [twists, setTwists] = useState(1);
  const [width, setWidth] = useState(1);
  const [segments, setSegments] = useState(100);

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

  const titles: { [key: string]: string } = {
    quantum: 'Interactive Quantum Simulator',
    mobius: 'Möbius Strip Simulator',
  };

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
            {simulationMode === 'quantum' ? (
                <Atom className="text-primary" />
            ) : (
                <InfinityIcon className="text-primary" />
            )}
            <h2 className="font-semibold text-lg">
                {simulationMode === 'quantum' ? 'QuantumOrbitals 3D' : 'Topology Explorer'}
            </h2>
          </div>
        </SidebarHeader>
        <SidebarContent>
        {simulationMode === 'quantum' ? (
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
            colorScale={colorScale}
            onColorScaleChange={setColorScale}
            pointSize={pointSize}
            onPointSizeChange={setPointSize}
          />
          ) : (
            <MobiusControls 
                twists={twists}
                onTwistsChange={setTwists}
                width={width}
                onWidthChange={setWidth}
                segments={segments}
                onSegmentsChange={setSegments}
            />
        )}
        </SidebarContent>
        <SidebarFooter>
          <p className="text-xs text-muted-foreground p-4 text-center">
            Built with Next.js and Three.js.
          </p>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex items-center justify-between p-2 border-b">
           <SidebarTrigger />
          <h1 className="text-xl font-semibold tracking-tight">
            {titles[simulationMode]}
          </h1>
          <div className="w-48">
            <Select value={simulationMode} onValueChange={setSimulationMode}>
              <SelectTrigger>
                <SelectValue placeholder="Select a simulation" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="quantum">Quantum Orbitals</SelectItem>
                <SelectItem value="mobius">Möbius Strip</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </header>
        {simulationMode === 'quantum' ? (
            <QuantumViewer
            n={n}
            l={l}
            m={m}
            bohrView={bohrView}
            density={density}
            colorScale={colorScale}
            pointSize={pointSize}
            key={`${n}-${l}-${m}-${density}-${bohrView}-${colorScale}-${pointSize}`}
            />
        ) : (
            <MobiusViewer 
                twists={twists}
                width={width}
                segments={segments}
                key={`${twists}-${width}-${segments}`}
            />
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
