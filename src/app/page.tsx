'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight, Atom, Box, Droplet, Globe, GitCommit } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import ColorBends from '@/components/color-bends';

export default function LandingPage() {
  return (
    <div className="h-screen w-full overflow-y-auto bg-background text-foreground">
      <header className="px-4 lg:px-6 h-14 flex items-center border-b sticky top-0 bg-background/95 backdrop-blur-sm z-20">
        <Link href="/" className="flex items-center justify-center" prefetch={false}>
          <Atom className="h-6 w-6 text-primary" />
          <span className="ml-2 font-semibold">Quantum & 4D Visualizer</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Link href="/simulator">
            <Button>
              Launch Simulator <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </nav>
      </header>
      <main className="flex-1">
        <section className="relative w-full py-20 md:py-24 lg:py-32 xl:py-48 overflow-hidden">
          <div className="absolute inset-0 z-0">
            <ColorBends
              colors={["#2172f3", "#1d3557", "#020817"]}
              rotation={45}
              speed={0.1}
              scale={1.5}
              frequency={0.8}
              warpStrength={0.6}
              mouseInfluence={0.15}
              parallax={0.1}
              noise={0.0}
              transparent={false}
            />
          </div>
          <div className="container relative z-10 px-4 md:px-6 text-center">
            <div className="space-y-4">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl/none">
                Explore the Fabric of Reality
              </h1>
              <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                An interactive suite of visualizations for quantum mechanics and higher-dimensional geometry. Dive into the abstract and witness the beautiful complexity.
              </p>
              <Link href="/simulator">
                <Button size="lg" className="mt-6">
                  Launch Simulator <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">Simulations Offered</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  From atomic orbitals to 4-dimensional shapes, explore a variety of mind-bending concepts.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:max-w-none mt-12">
              <FeatureCard
                icon={<Atom className="w-8 h-8 text-primary" />}
                title="Quantum Orbitals"
                description="Visualize the probability clouds of electron orbitals for a hydrogen atom in 3D."
              />
              <FeatureCard
                icon={<Box className="w-8 h-8 text-primary" />}
                title="Tesseract (4D Cube)"
                description="Witness the projection of a 4-dimensional hypercube as it rotates through space."
              />
               <FeatureCard
                icon={<Droplet className="w-8 h-8 text-primary" />}
                title="Klein Bottle"
                description="Explore a non-orientable surface with no distinct inside or outside."
              />
              <FeatureCard
                icon={<Globe className="w-8 h-8 text-primary" />}
                title="Hypersphere (3-Sphere)"
                description="A sphere in four dimensions. See its stereographic projection turn inside out."
              />
              <FeatureCard
                icon={<GitCommit className="w-8 h-8 text-primary" />}
                title="Clifford Torus"
                description="A surface in 4D space that is the Cartesian product of two circles. A donut in 4D."
              />
               <FeatureCard
                icon={<div className="w-8 h-8 flex items-center justify-center font-bold text-2xl text-primary">...</div>}
                title="And More"
                description="New and experimental simulations are added regularly. Stay tuned!"
              />
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 Interactive Simulations. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <p className="text-xs text-muted-foreground">Built with Next.js, shadcn/ui, and Three.js</p>
        </nav>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <Card className="h-full bg-card/50 text-left">
      <CardHeader>
        <div className="flex items-center gap-4">
          <div className="bg-primary/10 p-3 rounded-full">
            {icon}
          </div>
          <CardTitle className="text-xl">{title}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
