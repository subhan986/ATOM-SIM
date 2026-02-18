'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ParametricGeometry } from 'three/examples/jsm/geometries/ParametricGeometry.js';

type CalabiYauViewerProps = {
    animationSpeed: number;
    paramA: number;
    paramB: number;
};

const CalabiYauViewer = ({ animationSpeed, paramA, paramB }: CalabiYauViewerProps) => {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mountRef.current) return;
        const currentMount = mountRef.current;
        let animationFrameId: number;

        // Scene, Camera, Renderer
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
        camera.position.set(0, 0, 5);
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        currentMount.appendChild(renderer.domElement);

        // Controls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.minDistance = 2;
        controls.maxDistance = 15;

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);
        const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
        directionalLight.position.set(5, 5, 5);
        scene.add(directionalLight);


        // Parametric function for a Calabi-Yau like surface
        const calabiYauFunction = (u: number, v: number, target: THREE.Vector3) => {
            const PI2 = Math.PI * 2;
            u *= PI2;
            v *= PI2;
            
            const n = 2; // Number of 'lobes' - keep constant for now
            const a = paramA; // User controlled parameter
            const b = paramB; // User controlled parameter

            const x = Math.cos(u) * (a + Math.cos(v/n) * Math.sin(u) - Math.sin(v/n) * Math.sin(n * u));
            const y = Math.sin(u) * (a + Math.cos(v/n) * Math.sin(u) - Math.sin(v/n) * Math.sin(n * u));
            const z = Math.sin(v/n) * Math.sin(u) + Math.cos(v/n) * Math.sin(n * u);

            target.set(x, y, z).multiplyScalar(b);
        };

        // Geometry & Material
        const geometry = new ParametricGeometry(calabiYauFunction, 128, 128);
        const material = new THREE.MeshStandardMaterial({
            color: 0x8A2BE2, // BlueViolet
            roughness: 0.1,
            metalness: 0.7,
            side: THREE.DoubleSide,
        });

        const manifold = new THREE.Mesh(geometry, material);
        scene.add(manifold);

        const clock = new THREE.Clock();

        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            const delta = clock.getDelta();

            manifold.rotation.x += delta * animationSpeed * 0.1;
            manifold.rotation.y += delta * animationSpeed * 0.15;
            manifold.rotation.z += delta * animationSpeed * 0.05;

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
        };

    }, [animationSpeed, paramA, paramB]);

    return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default CalabiYauViewer;
