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
import { PenroseControls } from '@/components/penrose-controls';
import { CalabiYauControls } from '@/components/calabi-yau-controls';
import { Atom, Box, Droplet, Puzzle, BrainCircuit } from 'lucide-react';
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

const PenroseViewer = dynamic(() => import('@/components/penrose-viewer'), {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center bg-background/50">
        <div className="text-center space-y-4">
          <p className="text-lg font-medium text-muted-foreground">Loading Illusion...</p>
          <Skeleton className="w-64 h-64 rounded-md" />
        </div>
      </div>
    ),
});

const CalabiYauViewer = dynamic(() => import('@/components/calabi-yau-viewer'), {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center bg-background/50">
        <div className="text-center space-y-4">
          <p className="text-lg font-medium text-muted-foreground">Loading Manifold...</p>
          <Skeleton className="w-64 h-64 rounded-full" />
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

  // Penrose states
  const [penroseAnimationSpeed, setPenroseAnimationSpeed] = useState(0.5);

  // Calabi-Yau states
  const [calabiYauAnimationSpeed, setCalabiYauAnimationSpeed] = useState(0.3);
  const [calabiParamA, setCalabiParamA] = useState(1.0);
  const [calabiParamB, setCalabiParamB] = useState(1.5);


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
    penrose: 'Penrose Triangle Illusion',
    'calabi-yau': 'Calabi-Yau Manifold Explorer',
  };

  const sidebarTitles: { [key: string]: string } = {
    quantum: 'QuantumOrbitals 3D',
    tesseract: '4D Explorer',
    klein: 'Non-Orientable',
    penrose: 'Impossible Objects',
    'calabi-yau': 'Hidden Dimensions',
  };

  const icons: { [key: string]: React.ReactNode } = {
    quantum: <Atom className="text-primary" />,
    tesseract: <Box className="text-primary" />,
    klein: <Droplet className="text-primary" />,
    penrose: <Puzzle className="text-primary" />,
    'calabi-yau': <BrainCircuit className="text-primary" />,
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
        ) : simulationMode === 'penrose' ? (
            <PenroseControls
                animationSpeed={penroseAnimationSpeed}
                onAnimationSpeedChange={setPenroseAnimationSpeed}
            />
        ) : (
            <CalabiYauControls
                animationSpeed={calabiYauAnimationSpeed}
                onAnimationSpeedChange={setCalabiYauAnimationSpeed}
                paramA={calabiParamA}
                onParamAChange={setCalabiParamA}
                paramB={calabiParamB}
                onParamBChange={setCalabiParamB}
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
                <SelectItem value="tesseract">Tesseract</SelectItem>
                <SelectItem value="klein">Klein Bottle</SelectItem>
                <SelectItem value="penrose">Penrose Triangle</SelectItem>
                <SelectItem value="calabi-yau">Calabi-Yau Manifold</SelectItem>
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
        ) : simulationMode === 'penrose' ? (
            <PenroseViewer
                animationSpeed={penroseAnimationSpeed}
                key={`${penroseAnimationSpeed}`}
            />
        ) : (
            <CalabiYauViewer
                animationSpeed={calabiYauAnimationSpeed}
                paramA={calabiParamA}
                paramB={calabiParamB}
                key={`${calabiYauAnimationSpeed}-${calabiParamA}-${calabiParamB}`}
            />
        )}
      </SidebarInset>
    </SidebarProvider>
  );
}
