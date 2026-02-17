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
  SidebarMenu,
  SidebarMenuItem,
  SidebarGroup,
} from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Controls } from '@/components/controls';
import { Explanation } from '@/components/explanation';
import { Atom, Bot, Waves } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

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
  const [particleType, setParticleType] = useState<'orbital' | 'wave'>('orbital');
  const [wavelength, setWavelength] = useState(10);
  const [colorScale, setColorScale] = useState(1.0);
  const [pointSize, setPointSize] = useState(0.05);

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
          <SidebarGroup>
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
            />
          </SidebarGroup>
          <Separator />
          <SidebarGroup>
            {particleType === 'orbital' ? (
              <Explanation n={n} l={l} m={m} />
            ) : (
              <Card>
                  <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-lg">
                          <Waves size={20} />
                          Wave-Particle Duality
                      </CardTitle>
                  </CardHeader>
                  <CardContent>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                          This simulation visualizes a fundamental concept of quantum mechanics: wave-particle duality. It shows that particles, like electrons, don't just exist as tiny balls, but also behave as waves of probability.
                          <br /><br />
                          The moving "wave packet" represents the particle. The height of the wave at any point corresponds to the probability of finding the particle at that location.
                          <br /><br />
                          The <strong>de Broglie wavelength</strong> slider changes the shape of the wave. A shorter wavelength corresponds to a particle with higher momentum (moving faster).
                      </p>
                  </CardContent>
              </Card>
            )}
          </SidebarGroup>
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
            Interactive Quantum Simulation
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
          key={`${n}-${l}-${m}-${density}-${bohrView}-${particleType}-${wavelength}-${colorScale}-${pointSize}`}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
