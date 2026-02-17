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
  // Wave props
  particleType: 'orbital' | 'wave' | 'blackhole';
  wavelength: number;
  // Black hole props
  blackHoleMass: number;
  starCount: number;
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
  blackHoleMass,
  starCount,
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
    let diskMaterial: THREE.ShaderMaterial | null = null;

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
      camera.position.set(0, 15, 40);
      controls.target.set(0, 0, 0);

      const waveGridGeom = getWavePacketGrid(80, 80, 200, 200);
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
    } else if (particleType === 'blackhole') {
        camera.position.set(0, 20, 100);
        controls.autoRotate = true;
        controls.autoRotateSpeed = 0.1;

        // Starfield
        const starVertices = [];
        for (let i = 0; i < starCount; i++) {
            const x = THREE.MathUtils.randFloatSpread(1000);
            const y = THREE.MathUtils.randFloatSpread(1000);
            const z = THREE.MathUtils.randFloatSpread(1000);
            starVertices.push(x, y, z);
        }
        const starGeom = new THREE.BufferGeometry();
        starGeom.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
        const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.7 });
        const stars = new THREE.Points(starGeom, starMat);
        scene.add(stars);

        // Black Hole Event Horizon
        const bhRadius = blackHoleMass * 0.5;
        const bhGeom = new THREE.SphereGeometry(bhRadius, 64, 64);
        const bhMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const blackHole = new THREE.Mesh(bhGeom, bhMat);
        scene.add(blackHole);

        // Gravitational Lensing effect (visual cheat via refraction)
        const lensingRadius = bhRadius + blackHoleMass * 0.4;
        const lensingGeom = new THREE.SphereGeometry(lensingRadius, 128, 128);
        const lensingMat = new THREE.MeshPhysicalMaterial({
            transmission: 1.0,
            roughness: 0.0,
            ior: 1.0 + blackHoleMass * 0.1, // Index of Refraction based on mass
        });
        const lensingSphere = new THREE.Mesh(lensingGeom, lensingMat);
        scene.add(lensingSphere);

        // Accretion Disk
        const diskGeom = new THREE.TorusGeometry(bhRadius + blackHoleMass * 0.3, blackHoleMass * 0.3, 16, 100);
        diskMaterial = new THREE.ShaderMaterial({
            uniforms: { time: { value: 0 } },
            vertexShader: `
                varying vec2 vUv;
                void main() {
                    vUv = uv;
                    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                }
            `,
            fragmentShader: `
                uniform float time;
                varying vec2 vUv;
                void main() {
                    float angle = atan(vUv.y - 0.5, vUv.x - 0.5) / 6.28318;
                    float radius = length(vUv - 0.5);
                    
                    float colorVal = angle - time * 0.1;
                    
                    float r = sin(colorVal * 15.0) * 0.5 + 0.5;
                    float g = sin(colorVal * 10.0) * 0.4 + 0.3;
                    float b = cos(colorVal * 20.0) * 0.5 + 0.5;
                    
                    float opacity = (1.0 - smoothstep(0.45, 0.5, radius)) * smoothstep(0.1, 0.15, radius);
                    
                    gl_FragColor = vec4(r, g, b, opacity);
                }
            `,
            transparent: true,
            side: THREE.DoubleSide
        });
        const disk = new THREE.Mesh(diskGeom, diskMaterial);
        disk.rotation.x = Math.PI / 2.2;
        scene.add(disk);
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
            const speed = 2 / (n * n);
            const t = (elapsedTime * speed) % 1;
            const pos = bohrOrbitCurve.getPoint(t);
            bohrElectron.position.copy(pos);
        }
      } else if (particleType === 'wave') {
        const waveMesh = scene.children.find(c => c instanceof THREE.Points) as THREE.Points;
        if (waveMesh) {
            const positions = waveMesh.geometry.attributes.position as THREE.BufferAttribute;
            updateWavePacket(positions, elapsedTime, wavelength);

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
      } else if (particleType === 'blackhole') {
          if (diskMaterial) {
              diskMaterial.uniforms.time.value = elapsedTime;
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
  }, [orbitalData, bohrView, n, particleType, wavelength, colorScale, pointSize, blackHoleMass, starCount]);

  return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default QuantumViewer;
