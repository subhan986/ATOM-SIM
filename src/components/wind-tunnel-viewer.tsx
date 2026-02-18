'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type WindTunnelViewerProps = {
    flowSpeed: number;
    shape: string; // 'sphere', 'cube', 'torus'
};

const WindTunnelViewer = ({ flowSpeed, shape }: WindTunnelViewerProps) => {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mountRef.current) return;
        const currentMount = mountRef.current;
        let animationFrameId: number;

        // Scene, Camera, Renderer
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x050505);
        
        const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
        camera.position.set(0, 3, 10);
        
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        currentMount.appendChild(renderer.domElement);

        // Controls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        // Lighting
        const spotLight1 = new THREE.SpotLight(0xffffff, 5);
        spotLight1.position.set(0, 10, 0);
        spotLight1.angle = Math.PI / 4;
        spotLight1.penumbra = 0.8;
        spotLight1.decay = 2;
        scene.add(spotLight1);
        scene.add(new THREE.AmbientLight(0xffffff, 0.3));

        // Wind Tunnel Box
        const tunnelGeom = new THREE.BoxGeometry(24, 8, 8);
        const edges = new THREE.EdgesGeometry(tunnelGeom);
        const tunnel = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.15 }));
        scene.add(tunnel);

        // Shapes
        const geometries = {
            sphere: new THREE.SphereGeometry(1, 32, 32),
            cube: new THREE.BoxGeometry(1.5, 1.5, 1.5),
            torus: new THREE.TorusGeometry(1, 0.4, 16, 100)
        };
        const material = new THREE.MeshStandardMaterial({ color: 0xb0b0b0, metalness: 0.9, roughness: 0.3 });
        let activeShape = new THREE.Mesh(geometries[shape as keyof typeof geometries], material);
        scene.add(activeShape);

        // Particle streamlines
        const particleCount = 5000;
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesPosition = new Float32Array(particleCount * 3);
        const particleInitialState = new Float32Array(particleCount * 2); // To store initial y,z for streamlines

        for (let i = 0; i < particleCount; i++) {
            const i3 = i*3;
            const i2 = i*2;
            particlesPosition[i3] = Math.random() * 24 - 12; // x
            const y = Math.random() * 7 - 3.5;
            const z = Math.random() * 7 - 3.5;
            particlesPosition[i3 + 1] = y;
            particlesPosition[i3 + 2] = z;
            particleInitialState[i2] = y;
            particleInitialState[i2 + 1] = z;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(particlesPosition, 3));
        const particlesMaterial = new THREE.PointsMaterial({
            color: 0xcccccc,
            size: 0.02,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending
        });
        const particles = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particles);

        // Drag coefficients approximation
        const dragCoefficients = {
            sphere: 0.47,
            cube: 1.05,
            torus: 0.7,
        };
        
        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            const positions = particles.geometry.attributes.position.array as Float32Array;
            const drag = dragCoefficients[shape as keyof typeof dragCoefficients];

            activeShape.rotation.y += 0.003;
            activeShape.rotation.x += 0.001;

            for (let i = 0; i < particleCount; i++) {
                const i3 = i * 3;
                let x = positions[i3];
                let y = positions[i3 + 1];
                let z = positions[i3 + 2];

                x += flowSpeed * 2.0;

                const dx = x - activeShape.position.x;
                const dy = y - activeShape.position.y;
                const dz = z - activeShape.position.z;
                const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                
                let radius = 1.0;
                if (shape === 'cube') radius = 1.3;
                if (shape === 'torus') radius = 1.4;

                const influenceRadius = radius * 3;
                if (dist < influenceRadius) {
                    const falloff = Math.pow(1 - dist / influenceRadius, 2);
                    const force = (drag * flowSpeed * 40.0 * falloff) / (dist + 0.1);
                    
                    // If particle is in front of the object, apply a braking force
                    if (dx < 0) {
                        x -= force * Math.abs(dx) / dist * 0.5; // Slow down x movement
                    }

                    y += dy * force;
                    z += dz * force;

                    // Turbulence
                    if (dx > 0) { // If behind the object
                        const turbulence = drag * falloff * 0.4;
                         // Add a small vacuum effect to pull particles into the wake
                        x -= flowSpeed * falloff * 0.8;
                        y += (Math.random() - 0.5) * turbulence;
                        z += (Math.random() - 0.5) * turbulence;
                    }
                }

                if (x > 12) {
                    const i2 = i * 2;
                    x = -12;
                    y = particleInitialState[i2];
                    z = particleInitialState[i2 + 1];
                }

                positions[i3] = x;
                positions[i3 + 1] = y;
                positions[i3 + 2] = z;
            }
            particles.geometry.attributes.position.needsUpdate = true;
            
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
                if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line) {
                    if (object.geometry) object.geometry.dispose();
                    if (object.material) {
                        if (Array.isArray(object.material)) {
                            object.material.forEach(material => material.dispose());
                        } else {
                            object.material.dispose();
                        }
                    }
                }
            });
        };
    }, [flowSpeed, shape]);

    return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default WindTunnelViewer;
