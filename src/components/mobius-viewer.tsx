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
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const pointLight = new THREE.PointLight(0xffffff, 1.5);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight);

    // Mobius Strip
    const mobiusFunction = (u: number, v: number, target: THREE.Vector3) => {
        // u is in range [0, 1], v is in range [0, 1]
        const U = u * 2 * Math.PI; // Map u to [0, 2*PI] for the main loop
        const V = v * 2 - 1; // Map v to [-1, 1] for the width
        
        const R = 3; // Main radius of the strip
        const halfWidth = width / 2;

        const x = (R + halfWidth * V * Math.cos(twists * U / 2)) * Math.cos(U);
        const y = (R + halfWidth * V * Math.cos(twists * U / 2)) * Math.sin(U);
        const z = halfWidth * V * Math.sin(twists * U / 2);
        
        target.set(x, y, z);
    };

    const geometry = new ParametricGeometry(mobiusFunction, segments, segments);
    
    // Add vertex colors
    const colors = [];
    const color = new THREE.Color();
    const totalVertices = (segments + 1) * (segments + 1);

    for (let i = 0; i < totalVertices; i++) {
        // 'u' corresponds to the inner loop of geometry creation, which runs along the strip's length
        const u_norm = (i % (segments + 1)) / segments;
        color.setHSL(u_norm, 1.0, 0.5); // Rainbow gradient based on u
        colors.push(color.r, color.g, color.b);
    }
    
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const material = new THREE.MeshStandardMaterial({
        side: THREE.DoubleSide,
        vertexColors: true
    });
    const mobiusStrip = new THREE.Mesh(geometry, material);
    scene.add(mobiusStrip);

    // Particle moving on the strip
    const particleGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    const particleMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff });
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
      const particleU = (elapsedTime * 0.1) % 1; // Loop over time
      const particleV = 0.5; // Centerline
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
