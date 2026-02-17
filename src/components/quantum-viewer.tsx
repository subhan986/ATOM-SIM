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
  accretionDisk: boolean;
  observerDistance: number;
  observerMotion: boolean;
  aberration: boolean;
  beaming: boolean;
  dopplerShift: boolean;
  gravitationalTimeDilation: boolean;
  lorentzContraction: boolean;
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
  accretionDisk,
  observerDistance,
  observerMotion,
  aberration,
  beaming,
  dopplerShift,
  gravitationalTimeDilation,
  lorentzContraction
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
    let starMat: THREE.PointsMaterial | THREE.ShaderMaterial | null = null;

    if (particleType === 'orbital') {
      camera.position.z = 15;
      controls.autoRotate = false;
      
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
        camera.position.set(0, observerDistance * 2, observerDistance * 6);
        controls.autoRotate = observerMotion;
        controls.autoRotateSpeed = 0.1;

        // Starfield
        const starVertices = [];
        const starColors = [];
        const starColor = new THREE.Color();
        for (let i = 0; i < starCount; i++) {
            const x = THREE.MathUtils.randFloatSpread(2000);
            const y = THREE.MathUtils.randFloatSpread(2000);
            const z = THREE.MathUtils.randFloatSpread(2000);
            starVertices.push(x, y, z);
            starColor.setHSL(THREE.MathUtils.randFloat(0.55, 0.75), 0.2, THREE.MathUtils.randFloat(0.6, 1.0));
            starColors.push(starColor.r, starColor.g, starColor.b);
        }
        const starGeom = new THREE.BufferGeometry();
        starGeom.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
        starGeom.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));

        if (gravitationalTimeDilation) {
            const lensingUniforms = {
                blackHoleMass: { value: blackHoleMass },
                aberration: { value: aberration },
                observerMotion: { value: observerMotion },
                lorentzContraction: { value: lorentzContraction },
            };
            starMat = new THREE.ShaderMaterial({
                uniforms: lensingUniforms,
                vertexShader: `
                    uniform float blackHoleMass;
                    varying vec3 vColor;
                    attribute vec3 color;

                    void main() {
                        vColor = color;
                        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);

                        // The black hole is at the world origin (0,0,0)
                        vec2 direction = viewPosition.xy;
                        float dist = length(direction);

                        // Use the same radius as the visible black hole sphere
                        float schwarzschildRadius = blackHoleMass * 0.5;
                        
                        // Strength of the lensing effect
                        float strength = schwarzschildRadius * 15.0;

                        // Only apply lensing outside the photon sphere for a more plausible look
                        if (dist > schwarzschildRadius * 1.5) {
                            float bend = strength / dist; // 1/r falloff
                            viewPosition.xy -= normalize(direction) * bend;
                        }

                        gl_Position = projectionMatrix * viewPosition;
                        gl_PointSize = 1.5;
                    }
                `,
                fragmentShader: `
                    varying vec3 vColor;
                    void main() {
                        // Make points circular and give them a soft edge
                        float r = length(gl_PointCoord - vec2(0.5));
                        if (r > 0.5) discard;
                        gl_FragColor = vec4(vColor, 1.0 - smoothstep(0.4, 0.5, r));
                    }
                `,
                blending: THREE.AdditiveBlending,
                transparent: true,
                depthWrite: false,
            });
        } else {
             starMat = new THREE.PointsMaterial({
                size: 1.5,
                vertexColors: true,
                blending: THREE.AdditiveBlending,
                transparent: true,
                opacity: 0.7,
                depthWrite: false,
            });
        }
        
        const stars = new THREE.Points(starGeom, starMat);
        scene.add(stars);

        // Black Hole Event Horizon
        const bhRadius = blackHoleMass * 0.5;
        const bhGeom = new THREE.SphereGeometry(bhRadius, 64, 64);
        const bhMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const blackHole = new THREE.Mesh(bhGeom, bhMat);
        blackHole.renderOrder = 1;
        scene.add(blackHole);

        if (accretionDisk) {
            // Photon Sphere
            const photonSphereGeom = new THREE.TorusGeometry(bhRadius * 1.5, 0.05 * blackHoleMass, 16, 128);
            const photonSphereMat = new THREE.MeshBasicMaterial({
                color: 0xffeebb,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide
            });
            const photonSphere = new THREE.Mesh(photonSphereGeom, photonSphereMat);
            photonSphere.rotation.x = Math.PI / 2.1;
            scene.add(photonSphere);

            // Accretion Disk
            const diskGeom = new THREE.RingGeometry(bhRadius * 1.7, bhRadius * 5, 128, 64);
            diskMaterial = new THREE.ShaderMaterial({
                uniforms: {
                    time: { value: 0 },
                    blackHoleMass: { value: blackHoleMass },
                    dopplerShift: { value: dopplerShift },
                    beaming: { value: beaming },
                },
                vertexShader: `
                    varying vec2 vUv;
                    varying vec3 vPos;
                    void main() {
                        vUv = uv;
                        vPos = position;
                        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
                    }
                `,
                fragmentShader: `
                    uniform float time;
                    uniform bool dopplerShift;
                    uniform bool beaming;
                    varying vec2 vUv;
                    varying vec3 vPos;
                    
                    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
                    vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
                    vec4 permute(vec4 x) { return mod289(((x*34.0)+1.0)*x); }
                    vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

                    float snoise(vec3 v) {
                        const vec2 C = vec2(1.0/6.0, 1.0/3.0) ;
                        const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
                        vec3 i  = floor(v + dot(v, C.yyy) );
                        vec3 x0 =   v - i + dot(i, C.xxx) ;
                        vec3 g = step(x0.yzx, x0.xyz);
                        vec3 l = 1.0 - g;
                        vec3 i1 = min( g.xyz, l.zxy );
                        vec3 i2 = max( g.xyz, l.zxy );
                        vec3 x1 = x0 - i1 + C.xxx;
                        vec3 x2 = x0 - i2 + C.yyy;
                        vec3 x3 = x0 - D.yyy;
                        i = mod289(i);
                        vec4 p = permute( permute( permute(
                                    i.z + vec4(0.0, i1.z, i2.z, 1.0 ))
                                + i.y + vec4(0.0, i1.y, i2.y, 1.0 ))
                                + i.x + vec4(0.0, i1.x, i2.x, 1.0 ));
                        float n_ = 0.142857142857;
                        vec3  ns = n_ * D.wyz - D.xzx;
                        vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
                        vec4 x_ = floor(j * ns.z);
                        vec4 y_ = floor(j - 7.0 * x_ );
                        vec4 x = x_ *ns.x + ns.yyyy;
                        vec4 y = y_ *ns.x + ns.yyyy;
                        vec4 h = 1.0 - abs(x) - abs(y);
                        vec4 b0 = vec4( x.xy, y.xy );
                        vec4 b1 = vec4( x.zw, y.zw );
                        vec4 s0 = floor(b0)*2.0 + 1.0;
                        vec4 s1 = floor(b1)*2.0 + 1.0;
                        vec4 sh = -step(h, vec4(0.0));
                        vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy ;
                        vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww ;
                        vec3 p0 = vec3(a0.xy,h.x);
                        vec3 p1 = vec3(a0.zw,h.y);
                        vec3 p2 = vec3(a1.xy,h.z);
                        vec3 p3 = vec3(a1.zw,h.w);
                        vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
                        p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
                        vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
                        m = m * m;
                        return 42.0 * dot( m*m, vec4( dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3) ) );
                    }

                    void main() {
                        float radius = length(vPos.xy);
                        float angle = atan(vPos.y, vPos.x);
                        float turbulence = snoise(vec3(vUv * 5.0, time * 0.1));
                        
                        // Relativistic orbital velocity (v ~ 1/sqrt(r))
                        float orbital_v = 0.2 / sqrt(vUv.x + 0.01);
                        float rotatedAngle = angle - time * orbital_v + turbulence * 0.1;

                        // Doppler & Beaming Calculation
                        float dopplerFactor = 1.0;
                        float beamingFactor = 1.0;
                        vec3 velocityDir = vec3(-sin(rotatedAngle), cos(rotatedAngle), 0.0);
                        vec3 viewDir = normalize(-vPos);
                        float v_dot_l = dot(velocityDir, viewDir);

                        if (dopplerShift) {
                            dopplerFactor = sqrt((1.0 + v_dot_l * orbital_v) / (1.0 - v_dot_l * orbital_v));
                        }
                        if (beaming) {
                            float gamma = 1.0 / sqrt(1.0 - orbital_v * orbital_v);
                            beamingFactor = pow(1.0 / (gamma * (1.0 - v_dot_l * orbital_v)), 3.0);
                        }

                        // Checkered pattern
                        float radialSegments = 20.0;
                        float angularSegments = 120.0;
                        float checkX = floor(vUv.x * radialSegments);
                        float checkY = floor(rotatedAngle * (angularSegments / 6.28318));
                        float check = mod(checkX + checkY, 2.0);
                        
                        vec3 color = mix(vec3(0.9, 0.5, 0.1), vec3(0.0, 0.0, 0.0), check);

                        // Apply Doppler shift
                        color.r *= dopplerFactor;
                        color.b /= dopplerFactor;

                        // Inner glow
                        float innerGlow = 1.0 - smoothstep(0.15, 0.4, vUv.x);
                        color += vec3(1.0, 0.8, 0.5) * innerGlow * (0.5 + 0.5 * snoise(vec3(angle * 10.0, time * 0.5, 0.0)));
                        
                        // Apply beaming
                        color *= beamingFactor;
                        
                        float opacity = smoothstep(0.95, 0.85, vUv.x);
                        opacity *= smoothstep(0.0, 0.1, vUv.x);
                        
                        gl_FragColor = vec4(color, opacity);
                    }
                `,
                transparent: true,
                side: THREE.DoubleSide
            });
            const disk = new THREE.Mesh(diskGeom, diskMaterial);
            disk.rotation.x = Math.PI / 2.1;
            scene.add(disk);
        }
    }

    // Animation loop
    const clock = new THREE.Clock();
    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      
      if (particleType === 'orbital') {
        orbitalGroupRef.current.rotation.y += 0.002;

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
              diskMaterial.uniforms.blackHoleMass.value = blackHoleMass;
              diskMaterial.uniforms.dopplerShift.value = dopplerShift;
              diskMaterial.uniforms.beaming.value = beaming;
          }
          if (gravitationalTimeDilation && starMat instanceof THREE.ShaderMaterial) {
              starMat.uniforms.blackHoleMass.value = blackHoleMass;
              starMat.uniforms.aberration.value = aberration;
              starMat.uniforms.observerMotion.value = observerMotion;
              starMat.uniforms.lorentzContraction.value = lorentzContraction;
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
          } else if (object.material) {
            object.material.dispose();
          }
        }
      });
    };
  }, [
    orbitalData, 
    bohrView, 
    n, 
    particleType, 
    wavelength, 
    colorScale, 
    pointSize, 
    blackHoleMass, 
    starCount, 
    accretionDisk, 
    observerDistance, 
    observerMotion, 
    aberration, 
    beaming, 
    dopplerShift, 
    gravitationalTimeDilation, 
    lorentzContraction
  ]);

  return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default QuantumViewer;
