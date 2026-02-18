'use client';
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import dynamic from "next/dynamic";
import Link from 'next/link';

const ThreeSimulation = dynamic(() => import("@/components/ThreeSimulation"), { 
  ssr: false,
  loading: () => <div className="w-full h-full bg-gray-900/50 animate-pulse rounded-lg" />
});

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-slate-900 to-slate-800 text-white">
      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center py-32 px-4 space-y-6">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight">Quantum Visualizer</h1>
        <p className="text-xl md:text-2xl max-w-2xl text-slate-300">
          An interactive journey into the heart of modern physics and mathematics. Visualize the Unseen. Explore quantum mechanics and higher-dimensional geometry through stunning, real-time simulations.
        </p>
        <Link href="/simulator">
          <Button className="mt-4 px-8 py-3 text-lg font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-[0_0_25px_theme(colors.primary/60%)] transition-shadow">Launch Simulator</Button>
        </Link>
        <div className="mt-12 w-full max-w-4xl h-96 rounded-lg overflow-hidden border border-slate-700 bg-black">
          <ThreeSimulation />
        </div>
      </section>

      {/* Featured Visualizations */}
      <section className="py-24 px-4 max-w-6xl mx-auto">
        <h2 className="text-4xl font-bold mb-12 text-center">Featured Visualizations</h2>
        <div className="grid gap-8 md:grid-cols-3">
          <Card className="bg-slate-900/50 border-slate-800 hover:bg-slate-800/50 transition-colors">
            <CardHeader>
              <CardTitle>Quantum Orbitals</CardTitle>
              <CardDescription>Peer into the building blocks of matter. Visualize the beautiful, probabilistic clouds of electron orbitals for a hydrogen atom in stunning 3D.</CardDescription>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800 hover:bg-slate-800/50 transition-colors">
            <CardHeader>
              <CardTitle>Tesseract (4D Cube)</CardTitle>
              <CardDescription>Grasp the fourth dimension. Witness the mesmerizing projection of a 4-dimensional hypercube as it rotates through our 3D space.</CardDescription>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800 hover:bg-slate-800/50 transition-colors">
            <CardHeader>
              <CardTitle>Klein Bottle</CardTitle>
              <CardDescription>Bend your mind around a true paradox. Explore a non-orientable surface with no distinct inside or outside, a shape that can only truly exist in 4D.</CardDescription>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800 hover:bg-slate-800/50 transition-colors">
            <CardHeader>
              <CardTitle>Hypersphere (3-Sphere)</CardTitle>
              <CardDescription>Imagine a sphere in four dimensions. See its stereographic projection turn itself inside out in a beautiful, continuous motion.</CardDescription>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800 hover:bg-slate-800/50 transition-colors">
            <CardHeader>
              <CardTitle>Clifford Torus</CardTitle>
              <CardDescription>Discover a donut in 4D space. This surface is the Cartesian product of two circles, creating a complex and beautiful structure.</CardDescription>
            </CardHeader>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800 hover:bg-slate-800/50 transition-colors">
            <CardHeader>
              <CardTitle>...And More</CardTitle>
              <CardDescription>Our universe of simulations is always expanding. New and experimental visualizations are added regularly. Stay tuned!</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 text-center border-t border-slate-800">
        <p className="text-slate-400">&copy; 2024 Quantum Visualizer. All rights reserved.</p>
        <p className="text-slate-500 text-sm mt-2">Built with Next.js, shadcn/ui, and Three.js</p>
        <p className="text-slate-500 text-sm mt-2">Made by Subhan Sheraz, 9th Class, Royal Schools</p>
      </footer>
    </div>
  );
}
