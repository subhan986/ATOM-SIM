'use client';

import { useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Lut } from 'three/examples/jsm/math/Lut.js';
import { getOrbitalPoints, getBohrOrbit } from '@/lib/orbitals';

type QuantumViewerProps = {
  n: number;
  l: number;
  m: number;
  bohrView: boolean;
  density: number;
};

const QuantumViewer = ({ n, l, m, bohrView, density }: QuantumViewerProps) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const data = useMemo(() => getOrbitalPoints(n, l, m, density), [n, l, m, density]);

  useEffect(() => {
    if (!mountRef.current) return;

    const currentMount = mountRef.current;

    // Scene
    const scene = new THREE.Scene();

    // Camera
    const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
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
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.5;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);
    
    // Nucleus
    const nucleusGeom = new THREE.SphereGeometry(0.1, 32, 32);
    const nucleusMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const nucleus = new THREE.Mesh(nucleusGeom, nucleusMat);
    scene.add(nucleus);

    // Orbital Points
    const orbitalGroup = new THREE.Group();
    if (data.length > 0) {
      const points = data.map(d => d.point);
      const values = data.map(d => d.value);
      
      const colorLut = new Lut('magma');
      const maxValue = Math.max(...values);
      colorLut.setMax(maxValue > 0 ? maxValue : 1);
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
        size: 0.09,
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
      const bohrMat = new THREE.LineBasicMaterial({ color: 0x00ffff, transparent: true, opacity: 0.3 });
      const bohrOrbit = new THREE.LineLoop(bohrGeom, bohrMat);
      bohrGroup.add(bohrOrbit);
    }
    scene.add(bohrGroup);
    
    // Axes Helper
    // const axesHelper = new THREE.AxesHelper(5);
    // scene.add(axesHelper);

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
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
      window.removeEventListener('resize', handleResize);
      if(currentMount && renderer.domElement) {
        currentMount.removeChild(renderer.domElement);
      }
      scene.traverse(object => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      })
    };
  }, [data, bohrView, n]);

  return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default QuantumViewer;
