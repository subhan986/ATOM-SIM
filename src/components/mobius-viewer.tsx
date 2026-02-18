'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ParametricGeometry } from 'three/examples/jsm/geometries/ParametricGeometry.js';

type MobiusViewerProps = {
  twists: number;
  width: number;
  segments: number;
};

const MobiusViewer = ({
  twists,
  width,
  segments,
}: MobiusViewerProps) => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const currentMount = mountRef.current;
    let animationFrameId: number;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(
      75,
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      100
    );
    camera.position.z = 8;
    camera.position.y = 2;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    currentMount.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xffffff, 1);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    // Mobius Strip
    const mobiusFunction = (u: number, v: number, target: THREE.Vector3) => {
        // u is in range [0, 1], v is in range [0, 1]
        const U = u * 2 - 1; // Map u to [-1, 1]
        const V = v * 2 * Math.PI; // Map v to [0, 2*PI]
        
        const R = 3; // Main radius of the strip
        const halfWidth = width / 2;

        const x = (R + halfWidth * U * Math.cos(twists * V / 2)) * Math.cos(V);
        const y = (R + halfWidth * U * Math.cos(twists * V / 2)) * Math.sin(V);
        const z = halfWidth * U * Math.sin(twists * V / 2);
        
        target.set(x, y, z);
    };

    const geometry = new ParametricGeometry(mobiusFunction, segments, segments);
    const material = new THREE.MeshStandardMaterial({
        color: 0x22aaff,
        side: THREE.DoubleSide,
        wireframe: true,
    });
    const mobiusStrip = new THREE.Mesh(geometry, material);
    scene.add(mobiusStrip);

    // Particle moving on the strip
    const particleGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    const particleMaterial = new THREE.MeshBasicMaterial({ color: 0xff4444 });
    const particle = new THREE.Mesh(particleGeometry, particleMaterial);
    scene.add(particle);

    // Animation loop
    const clock = new THREE.Clock();
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Animate the strip
      mobiusStrip.rotation.x += 0.001;
      mobiusStrip.rotation.y += 0.002;
      
      // Animate the particle along the surface
      const particleU = 0.5; // Centerline
      const particleV = (elapsedTime * 0.1) % 1; // Loop over time
      mobiusFunction(particleU, particleV, particle.position);

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      if (currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
      particleGeometry.dispose();
      particleMaterial.dispose();
      scene.traverse(object => {
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.Points ||
          object instanceof THREE.Line
        ) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else if (object.material) {
            object.material.dispose();
          }
        }
      });
    };
  }, [twists, width, segments]);

  return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default MobiusViewer;
