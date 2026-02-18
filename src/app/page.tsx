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
import { TesseractControls } from '@/components/mobius-controls';
import { KleinBottleControls } from '@/components/klein-bottle-controls';
import { HypersphereControls } from '@/components/hypersphere-controls';
import { CliffordTorusControls } from '@/components/clifford-torus-controls';
import { WindTunnelControls } from '@/components/wind-tunnel-controls';
import { Atom, Box, Droplet, Globe, GitCommit, Wind } from 'lucide-react';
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

const TesseractViewer = dynamic(() => import('@/components/mobius-viewer'), {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center bg-background/50">
        <div className="text-center space-y-4">
          <p className="text-lg font-medium text-muted-foreground">Loading 4D Viewer...</p>
          <Skeleton className="w-64 h-64 rounded-md" />
        </div>
      </div>
    ),
  });

const KleinBottleViewer = dynamic(() => import('@/components/klein-bottle-viewer'), {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center bg-black">
        <div className="text-center space-y-4">
          <p className="text-lg font-medium text-muted-foreground">Loading Bottle Viewer...</p>
          <Skeleton className="w-64 h-64 rounded-lg bg-gray-800" />
        </div>
      </div>
    ),
});

const HypersphereViewer = dynamic(() => import('@/components/hypersphere-viewer'), {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center bg-background/50">
        <div className="text-center space-y-4">
          <p className="text-lg font-medium text-muted-foreground">Loading Hypersphere...</p>
          <Skeleton className="w-64 h-64 rounded-full" />
        </div>
      </div>
    ),
});

const CliffordTorusViewer = dynamic(() => import('@/components/clifford-torus-viewer'), {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center bg-background/50">
        <div className="text-center space-y-4">
          <p className="text-lg font-medium text-muted-foreground">Loading Torus...</p>
          <Skeleton className="w-64 h-64 rounded-full" />
        </div>
      </div>
    ),
});

const WindTunnelViewer = dynamic(() => import('@/components/wind-tunnel-viewer'), {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center bg-background/50">
        <div className="text-center space-y-4">
          <p className="text-lg font-medium text-muted-foreground">Loading Wind Tunnel...</p>
          <Skeleton className="w-full h-64 rounded-md" />
        </div>
      </div>
    ),
});


export default function Home() {
    const [simulationMode, setSimulationMode] = useState('quantum');

  // Quantum states
  const [n, setN] = useState(3);
  const [l, setL] = useState(2);
  const [m, setM] = useState(0);
  const [bohrView, setBohrView] = useState(false);
  const [density, setDensity] = useState(150000);
  const [colorScale, setColorScale] = useState(1.0);
  const [pointSize, setPointSize] = useState(0.05);

  // Tesseract states
  const [rotationSpeedXY, setRotationSpeedXY] = useState(1.0);
  const [rotationSpeedZW, setRotationSpeedZW] = useState(0.5);
  
  // Klein bottle states
  const [kleinAnimationSpeed, setKleinAnimationSpeed] = useState(0.5);

  // Hypersphere states
  const [hypersphereAnimationSpeed, setHypersphereAnimationSpeed] = useState(1.0);
  const [hypersphereDensity, setHypersphereDensity] = useState(30000);
  const [hyperspherePointSize, setHyperspherePointSize] = useState(0.02);

  // Clifford Torus states
  const [cliffordAnimationSpeed, setCliffordAnimationSpeed] = useState(1.0);
  const [cliffordDensity, setCliffordDensity] = useState(50000);
  const [cliffordPointSize, setCliffordPointSize] = useState(0.015);

  // Wind Tunnel states
  const [flowSpeed, setFlowSpeed] = useState(0.05);
  const [tunnelShape, setTunnelShape] = useState('sphere');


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
    tesseract: 'Tesseract Simulator',
    klein: 'Klein Bottle Explorer',
    hypersphere: 'Hypersphere Projection',
    clifford: 'Clifford Torus',
    windTunnel: 'Wind Tunnel Simulator',
  };

  const sidebarTitles: { [key: string]: string } = {
    quantum: 'QuantumOrbitals 3D',
    tesseract: '4D Explorer',
    klein: 'Non-Orientable',
    hypersphere: '4D Sphere',
    clifford: '4D Torus',
    windTunnel: 'Aerodynamics',
  };

  const icons: { [key: string]: React.ReactNode } = {
    quantum: <Atom className="text-primary" />,
    tesseract: <Box className="text-primary" />,
    klein: <Droplet className="text-primary" />,
    hypersphere: <Globe className="text-primary" />,
    clifford: <GitCommit className="text-primary" />,
    windTunnel: <Wind className="text-primary" />,
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
            {icons[simulationMode]}
            <h2 className="font-semibold text-lg">
                {sidebarTitles[simulationMode]}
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
          ) : simulationMode === 'tesseract' ? (
            <TesseractControls 
                rotationSpeedXY={rotationSpeedXY}
                onRotationSpeedXYChange={setRotationSpeedXY}
                rotationSpeedZW={rotationSpeedZW}
                onRotationSpeedZWChange={setRotationSpeedZW}
            />
        ) : simulationMode === 'klein' ? (
            <KleinBottleControls
                animationSpeed={kleinAnimationSpeed}
                onAnimationSpeedChange={setKleinAnimationSpeed}
            />
        ) : simulationMode === 'hypersphere' ? (
            <HypersphereControls
                animationSpeed={hypersphereAnimationSpeed}
                onAnimationSpeedChange={setHypersphereAnimationSpeed}
                density={hypersphereDensity}
                onDensityChange={setHypersphereDensity}
                pointSize={hyperspherePointSize}
                onPointSizeChange={setHyperspherePointSize}
            />
        ) : simulationMode === 'clifford' ? (
            <CliffordTorusControls
                animationSpeed={cliffordAnimationSpeed}
                onAnimationSpeedChange={setCliffordAnimationSpeed}
                density={cliffordDensity}
                onDensityChange={setCliffordDensity}
                pointSize={cliffordPointSize}
                onPointSizeChange={setCliffordPointSize}
            />
        ) : simulationMode === 'windTunnel' ? (
            <WindTunnelControls
                flowSpeed={flowSpeed}
                onFlowSpeedChange={setFlowSpeed}
                selectedShape={tunnelShape}
                onShapeChange={setTunnelShape}
            />
        ) : null}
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
                <SelectItem value="tesseract">Tesseract</SelectItem>
                <SelectItem value="klein">Klein Bottle</SelectItem>
                <SelectItem value="hypersphere">Hypersphere</SelectItem>
                <SelectItem value="clifford">Clifford Torus</SelectItem>
                <SelectItem value="windTunnel">Wind Tunnel</SelectItem>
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
        ) : simulationMode === 'tesseract' ? (
            <TesseractViewer 
                rotationSpeedXY={rotationSpeedXY}
                rotationSpeedZW={rotationSpeedZW}
                key={`${rotationSpeedXY}-${rotationSpeedZW}`}
            />
        ) : simulationMode === 'klein' ? (
            <KleinBottleViewer
                animationSpeed={kleinAnimationSpeed}
                key={`${kleinAnimationSpeed}`}
            />
        ) : simulationMode === 'hypersphere' ? (
            <HypersphereViewer
                animationSpeed={hypersphereAnimationSpeed}
                density={hypersphereDensity}
                pointSize={hyperspherePointSize}
                key={`${hypersphereAnimationSpeed}-${hypersphereDensity}-${hyperspherePointSize}`}
            />
        ) : simulationMode === 'clifford' ? (
            <CliffordTorusViewer
                animationSpeed={cliffordAnimationSpeed}
                density={cliffordDensity}
                pointSize={cliffordPointSize}
                key={`${cliffordAnimationSpeed}-${cliffordDensity}-${cliffordPointSize}`}
            />
        ) : simulationMode === 'windTunnel' ? (
            <WindTunnelViewer 
                flowSpeed={flowSpeed}
                shape={tunnelShape}
                key={`${flowSpeed}-${tunnelShape}`}
            />
        ) : null}
      </SidebarInset>
    </SidebarProvider>
  );
}
