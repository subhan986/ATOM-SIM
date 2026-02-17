'use client';

import { useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Lut } from 'three/examples/jsm/math/Lut.js';
import { getOrbitalPoints, getBohrOrbit } from '@/lib/orbitals';
import { getWavePacketGrid, updateWavePacket } from '@/lib/wave-packet';

type QuantumViewerProps = {
  // Orbital props
  n: number;
  l: number;
  m: number;
  bohrView: boolean;
  density: number;
  colorScale: number;
  pointSize: number;
  // New props
  particleType: 'orbital' | 'wave';
  wavelength: number;
};

const QuantumViewer = ({
  n,
  l,
  m,
  bohrView,
  density,
  particleType,
  wavelength,
  colorScale,
  pointSize,
}: QuantumViewerProps) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const orbitalGroupRef = useRef<THREE.Group>(null!);


  const orbitalData = useMemo(() => {
    if (particleType === 'orbital') {
      return getOrbitalPoints(n, l, m, density);
    }
    return [];
  }, [particleType, n, l, m, density]);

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
      5000
    );
    camera.position.z = 15;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    currentMount.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.zoomSpeed = 2.0;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    let bohrElectron: THREE.Mesh | null = null;
    let bohrOrbitCurve: THREE.EllipseCurve | null = null;

    if (particleType === 'orbital') {
      camera.position.z = 15;

      // Nucleus
      const nucleusGeom = new THREE.SphereGeometry(0.1, 32, 32);
      const nucleusMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      const nucleus = new THREE.Mesh(nucleusGeom, nucleusMat);
      scene.add(nucleus);

      // Orbital Points
      const orbitalGroup = new THREE.Group();
      orbitalGroupRef.current = orbitalGroup;
      if (orbitalData.length > 0) {
        const points = orbitalData.map((d) => d.point);
        const values = orbitalData.map((d) => d.value);

        const colorLut = new Lut('plasma', 512);
        const maxValue = values.reduce((max, v) => (v > max ? v : max), -Infinity);
        colorLut.setMax((maxValue > 0 ? maxValue : 1) / (colorScale * 2.5) );
        colorLut.setMin(0);

        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const colors = new Float32Array(points.length * 3);

        values.forEach((v, i) => {
          const color = colorLut.getColor(v);
          colors[i * 3] = color.r;
          colors[i * 3 + 1] = color.g;
          colors[i * 3 + 2] = color.b;
        });

        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
          size: pointSize,
          vertexColors: true,
          transparent: true,
          opacity: 0.8,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });

        const pointCloud = new THREE.Points(geometry, material);
        orbitalGroup.add(pointCloud);
      }
      scene.add(orbitalGroup);

      // Bohr Orbits
      const bohrGroup = new THREE.Group();
      if (bohrView) {
        const bohrPoints = getBohrOrbit(n);
        const bohrGeom = new THREE.BufferGeometry().setFromPoints(bohrPoints);
        const bohrMat = new THREE.LineBasicMaterial({
          color: 0x00ffff,
          transparent: true,
          opacity: 0.3,
        });
        const bohrOrbit = new THREE.LineLoop(bohrGeom, bohrMat);
        bohrGroup.add(bohrOrbit);
        
        const a0 = 1;
        const orbitalScale = 3.0;
        const radius = n * n * a0 * orbitalScale;
        bohrOrbitCurve = new THREE.EllipseCurve(0, 0, radius, radius, 0, 2 * Math.PI, false, 0);
        
        const electronGeom = new THREE.SphereGeometry(0.2, 16, 16);
        const electronMat = new THREE.MeshBasicMaterial({ color: 0x00ffff });
        bohrElectron = new THREE.Mesh(electronGeom, electronMat);
        bohrGroup.add(bohrElectron);
      }
      scene.add(bohrGroup);
    } else if (particleType === 'wave') {
      controls.autoRotate = false;
      camera.position.set(0, 15, 40); // Different camera position for this view
      controls.target.set(0, 0, 0);

      const waveGridGeom = getWavePacketGrid(80, 80, 200, 200);
      const colorLut = new Lut('cooltowarm');
      const waveMaterial = new THREE.PointsMaterial({
        size: 0.1,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const waveMesh = new THREE.Points(waveGridGeom, waveMaterial);
      waveMesh.rotation.x = -Math.PI / 3;
      scene.add(waveMesh);

      const positions =
        waveMesh.geometry.attributes.position as THREE.BufferAttribute;
      const colors = new Float32Array(positions.count * 3);
      waveGridGeom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    }

    // Animation loop
    const clock = new THREE.Clock();
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      
      if (particleType === 'orbital') {
        if (orbitalGroupRef.current) {
          orbitalGroupRef.current.rotation.y += 0.002;
        }

        if (bohrView && bohrElectron && bohrOrbitCurve) {
            const speed = 2 / (n * n); // Speed decreases for higher energy levels
            const t = (elapsedTime * speed) % 1;
            const pos = bohrOrbitCurve.getPoint(t);
            bohrElectron.position.copy(pos);
        }
      } else if (particleType === 'wave') {
        const waveMesh = scene.children.find(c => c instanceof THREE.Points) as THREE.Points;
        if (waveMesh) {
            const positions = waveMesh.geometry.attributes.position as THREE.BufferAttribute;
            updateWavePacket(positions, elapsedTime * 100, wavelength);

            const colorAttribute = waveMesh.geometry.attributes.color as THREE.BufferAttribute;
            const colorLut = new Lut('cooltowarm');
            colorLut.setMax(2.0);
            colorLut.setMin(-2.0);
            for (let i = 0; i < positions.count; i++) {
                const y = positions.getY(i);
                const color = colorLut.getColor(y);
                colorAttribute.setXYZ(i, color.r, color.g, color.b);
            }
            colorAttribute.needsUpdate = true;
        }
      }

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
      scene.traverse((object) => {
        if (
          object instanceof THREE.Mesh ||
          object instanceof THREE.Points ||
          object instanceof THREE.Line
        ) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
    };
  }, [orbitalData, bohrView, n, particleType, wavelength, colorScale, pointSize]);

  return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default QuantumViewer;
