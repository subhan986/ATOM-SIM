'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Atom, Box, Droplet, Globe, GitCommit } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ColorBends from '@/components/color-bends';

export default function LandingPage() {
  return (
    <div className="h-screen w-full overflow-y-auto bg-background text-foreground">
      <div className="fixed top-0 left-0 w-full h-full z-[-1]">
        <ColorBends
          colors={["#0c0a09", "#1e293b", "#4338ca"]}
          rotation={25}
          speed={0.1}
          scale={1.2}
          frequency={0.6}
          warpStrength={0.5}
          mouseInfluence={0.1}
          parallax={0.1}
          noise={0.05}
          transparent={false}
        />
      </div>
      <header className="px-4 lg:px-6 h-14 flex items-center border-b border-slate-800 sticky top-0 bg-transparent backdrop-blur-md z-20">
        <Link href="/" className="flex items-center justify-center" prefetch={false}>
          <Atom className="h-6 w-6 text-primary" />
          <span className="ml-2 font-semibold tracking-wider">Quantum Visualizer</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link href="/simulator">
            <Button variant="outline" className="border-primary/50 hover:bg-primary/10 hover:text-primary-foreground">
              Launch Simulator <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </nav>
      </header>
      <main className="flex-1">
        <section className="relative w-full pt-32 pb-48 md:pt-40 md:pb-56 lg:pt-48 lg:pb-64">
          <div className="container relative z-10 px-4 md:px-6 text-center">
            <div className="flex flex-col items-center space-y-6">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none bg-clip-text text-transparent bg-gradient-to-br from-white to-slate-400">
                Visualize the Unseen
              </h1>
              <p className="mx-auto max-w-[700px] text-slate-300 md:text-xl">
                An interactive journey into the building blocks of reality. Explore quantum mechanics and higher-dimensional geometry through stunning, real-time simulations.
              </p>
              <Link href="/simulator">
                <Button size="lg" className="mt-6 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-[0_0_25px_theme(colors.primary/60%)] transition-shadow">
                  Launch Simulator <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-black/30 backdrop-blur-xl">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-3">
                <div className="inline-block rounded-lg bg-slate-800 px-3 py-1 text-sm text-primary">Featured Visualizations</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Explore the simulations</h2>
                <p className="max-w-[900px] text-slate-400 md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  A curated collection of simulations designed to bend your perception of space, time, and matter.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-stretch gap-6 sm:grid-cols-2 md:gap-8 lg:grid-cols-3 lg:max-w-none mt-12">
              <FeatureCard
                icon={<Atom className="w-8 h-8" />}
                title="Quantum Orbitals"
                description="Visualize the probability clouds of electron orbitals for a hydrogen atom in 3D."
              />
              <FeatureCard
                icon={<Box className="w-8 h-8" />}
                title="Tesseract (4D Cube)"
                description="Witness the projection of a 4-dimensional hypercube as it rotates through space."
              />
               <FeatureCard
                icon={<Droplet className="w-8 h-8" />}
                title="Klein Bottle"
                description="Explore a non-orientable surface with no distinct inside or outside."
              />
              <FeatureCard
                icon={<Globe className="w-8 h-8" />}
                title="Hypersphere (3-Sphere)"
                description="A sphere in four dimensions. See its stereographic projection turn inside out."
              />
              <FeatureCard
                icon={<GitCommit className="w-8 h-8" />}
                title="Clifford Torus"
                description="A surface in 4D space that is the Cartesian product of two circles. A donut in 4D."
              />
               <FeatureCard
                icon={<div className="w-8 h-8 flex items-center justify-center font-bold text-2xl">...</div>}
                title="And More"
                description="New and experimental simulations are added regularly. Stay tuned!"
              />
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t border-slate-800 bg-background/50 backdrop-blur-sm">
        <p className="text-xs text-slate-500">&copy; 2024 Quantum Visualizer. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <p className="text-xs text-slate-500">Built with Next.js, shadcn/ui, and Three.js</p>
        </nav>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="h-full text-left bg-slate-900/40 border border-slate-800 hover:border-primary/70 transition-colors duration-300 backdrop-blur-sm flex flex-col group">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="bg-slate-800 text-primary group-hover:bg-primary/10 group-hover:text-primary transition-colors p-3 rounded-full">
            {icon}
          </div>
          <CardTitle className="text-xl text-slate-200">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-slate-400">{description}</p>
      </CardContent>
    </Card>
  );
}