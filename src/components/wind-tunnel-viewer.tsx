'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type WindTunnelViewerProps = {
    flowSpeed: number;
};

const WindTunnelViewer = ({ flowSpeed }: WindTunnelViewerProps) => {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mountRef.current) return;
        const currentMount = mountRef.current;
        let animationFrameId: number;

        // Scene, Camera, Renderer
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x101010);
        
        const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
        camera.position.set(0, 2, 8);
        
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        currentMount.appendChild(renderer.domElement);

        // Controls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        // Light
        const light = new THREE.DirectionalLight(0xffffff, 1.5);
        light.position.set(5, 10, 7);
        scene.add(light);
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);

        // Shapes
        const shapes: { [key: string]: THREE.Mesh } = {};
        const geometrySphere = new THREE.SphereGeometry(0.7, 32, 32);
        const geometryCube = new THREE.BoxGeometry(1, 1, 1);
        const geometryTorus = new THREE.TorusGeometry(0.5, 0.2, 16, 100);

        const materialSphere = new THREE.MeshStandardMaterial({ color: 0x00aaff, metalness: 0.5, roughness: 0.4 });
        const materialCube = new THREE.MeshStandardMaterial({ color: 0xff5555, metalness: 0.5, roughness: 0.4 });
        const materialTorus = new THREE.MeshStandardMaterial({ color: 0x00ff88, metalness: 0.5, roughness: 0.4 });

        shapes.sphere = new THREE.Mesh(geometrySphere, materialSphere);
        shapes.cube = new THREE.Mesh(geometryCube, materialCube);
        shapes.torus = new THREE.Mesh(geometryTorus, materialTorus);

        shapes.sphere.position.x = -3;
        shapes.cube.position.x = 0;
        shapes.torus.position.x = 3;
        
        Object.values(shapes).forEach(shape => scene.add(shape));

        // Particle flow
        const particleCount = 2000;
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesPosition = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            particlesPosition[i * 3] = Math.random() * 20 - 10; // x
            particlesPosition[i * 3 + 1] = Math.random() * 4 - 2; // y
            particlesPosition[i * 3 + 2] = Math.random() * 4 - 2; // z
        }
        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(particlesPosition, 3));
        const particlesMaterial = new THREE.PointsMaterial({
            color: 0xaaaaaa,
            size: 0.03,
            transparent: true,
            opacity: 0.7
        });
        const particles = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particles);

        // Drag coefficients approximation
        const dragCoefficients = {
            SphereGeometry: 0.47,
            BoxGeometry: 1.05,
            TorusGeometry: 0.5,
        };
        
        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            const positions = particles.geometry.attributes.position.array as Float32Array;

            for (let i = 0; i < particleCount; i++) {
                let x = positions[i * 3];
                let y = positions[i * 3 + 1];
                let z = positions[i * 3 + 2];

                x += flowSpeed; // Flow along +X axis

                // Simple collision / drag effect
                Object.values(shapes).forEach((shape: THREE.Mesh) => {
                    const dx = x - shape.position.x;
                    const dy = y - shape.position.y;
                    const dz = z - shape.position.z;
                    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
                    
                    let radius = 0.5; // Default radius
                    if (shape.geometry.type === 'SphereGeometry') radius = (shape.geometry as THREE.SphereGeometry).parameters.radius;
                    if (shape.geometry.type === 'BoxGeometry') radius = (shape.geometry as THREE.BoxGeometry).parameters.width / 2 * 1.4;
                    if (shape.geometry.type === 'TorusGeometry') radius = (shape.geometry as THREE.TorusGeometry).parameters.radius + (shape.geometry as THREE.TorusGeometry).parameters.tube;
                    
                    if (dist < radius + 0.1) {
                        const dragC = dragCoefficients[shape.geometry.type as keyof typeof dragCoefficients] || 1.0;
                        const force = dragC * (flowSpeed * flowSpeed) / (dist * 50);
                        x -= dx * force;
                        y -= dy * force;
                        z -= dz * force;
                    }
                });

                if (x > 12) x = -12;

                positions[i * 3] = x;
                positions[i * 3 + 1] = y;
                positions[i * 3 + 2] = z;
            }
            particles.geometry.attributes.position.needsUpdate = true;

            // Rotate shapes for visual flair
            shapes.torus.rotation.x += 0.01;
            shapes.torus.rotation.y += 0.005;
            shapes.cube.rotation.y += 0.005;
            shapes.sphere.rotation.y += 0.005;
            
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
                if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
                    object.geometry.dispose();
                    if (Array.isArray(object.material)) {
                        object.material.forEach(material => material.dispose());
                    } else {
                        object.material.dispose();
                    }
                }
            });
        };
    }, [flowSpeed]);

    return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default WindTunnelViewer;
