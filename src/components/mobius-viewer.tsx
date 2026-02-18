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
      60, // A slightly narrower FOV can feel less distorted
      currentMount.clientWidth / currentMount.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 4, 8); // Start from a higher angle

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.shadowMap.enabled = true; // Enable shadows for more depth
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    currentMount.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.minDistance = 3;
    controls.maxDistance = 30;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
    directionalLight.position.set(5, 10, 7.5);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0xffffff, 0.8);
    pointLight.position.set(-5, -5, -5);
    scene.add(pointLight);
    
    // Ground plane to receive shadows
    const groundGeom = new THREE.PlaneGeometry(50, 50);
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.3 });
    const ground = new THREE.Mesh(groundGeom, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -5;
    ground.receiveShadow = true;
    scene.add(ground);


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
        const u_norm = (i % (segments + 1)) / segments;
        color.setHSL(u_norm * 0.7 + 0.5, 0.8, 0.6); // Use a nicer part of the HSL spectrum
        colors.push(color.r, color.g, color.b);
    }
    
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    
    // The geometry needs normals for lighting to work correctly
    geometry.computeVertexNormals();

    const material = new THREE.MeshStandardMaterial({
        side: THREE.DoubleSide,
        vertexColors: true,
        roughness: 0.6,
        metalness: 0.2
    });
    const mobiusStrip = new THREE.Mesh(geometry, material);
    mobiusStrip.castShadow = true;
    mobiusStrip.receiveShadow = true;
    scene.add(mobiusStrip);

    // Particle moving on the strip
    const particleGeometry = new THREE.SphereGeometry(0.1, 16, 16);
    const particleMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 2 });
    const particle = new THREE.Mesh(particleGeometry, particleMaterial);
    scene.add(particle);

    // Animation loop
    const clock = new THREE.Clock();
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      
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
      groundGeom.dispose();
      groundMat.dispose();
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
