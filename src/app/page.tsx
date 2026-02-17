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
import { Atom, PanelLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
  const [density, setDensity] = useState(75000);

  const handleNChange = (newNStr: string) => {
    const newN = parseInt(newNStr);
    setN(newN);
    if (l >= newN) {
      setL(newN - 1);
      if (m > newN - 1) {
        setM(0);
      }
    }
  };

  const handleLChange = (newLStr: string) => {
    const newL = parseInt(newLStr);
    setL(newL);
    if (Math.abs(m) > newL) {
      setM(0);
    }
  };

  const handleMChange = (newMStr: string) => {
    setM(parseInt(newMStr));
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
            />
          </SidebarGroup>
          <Separator />
          <SidebarGroup>
            <Explanation n={n} l={l} m={m} />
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
           <SidebarTrigger asChild>
            <Button variant="ghost" size="icon">
              <PanelLeft />
            </Button>
          </SidebarTrigger>
          <h1 className="text-xl font-semibold tracking-tight">
            Interactive Atomic Simulation
          </h1>
          <div className="w-9"></div>
        </header>
        <QuantumViewer
          n={n}
          l={l}
          m={m}
          bohrView={bohrView}
          density={density}
          key={`${n}-${l}-${m}-${density}-${bohrView}`}
        />
      </SidebarInset>
    </SidebarProvider>
  );
}
