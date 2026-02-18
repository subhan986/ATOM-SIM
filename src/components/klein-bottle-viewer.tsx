'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ParametricGeometry } from 'three/examples/jsm/geometries/ParametricGeometry.js';

type KleinBottleViewerProps = {
    animationSpeed: number;
    wireframe: boolean;
};

// Parametric function for a Klein bottle
const kleinBottleFunction = (u: number, v: number, target: THREE.Vector3) => {
    u *= Math.PI;
    v *= 2 * Math.PI;

    u = u * 2;
    let x, y, z;
    if (u < Math.PI) {
        x = 3 * Math.cos(u) * (1 + Math.sin(u)) + (2 * (1 - Math.cos(u) / 2)) * Math.cos(u) * Math.cos(v);
        y = 8 * Math.sin(u) + (2 * (1 - Math.cos(u) / 2)) * Math.sin(u) * Math.cos(v);
    } else {
        x = 3 * Math.cos(u) * (1 + Math.sin(u)) + (2 * (1 - Math.cos(u) / 2)) * Math.cos(v + Math.PI);
        y = 8 * Math.sin(u);
    }
    z = (2 * (1 - Math.cos(u) / 2)) * Math.sin(v);

    target.set(x, y, z).multiplyScalar(0.5);
};

const KleinBottleViewer = ({ animationSpeed, wireframe }: KleinBottleViewerProps) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const bottleRef = useRef<THREE.Mesh>();

    useEffect(() => {
        if (!mountRef.current) return;
        const currentMount = mountRef.current;
        let animationFrameId: number;

        // Scene, Camera, Renderer
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
        camera.position.set(0, 0, 25);
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        currentMount.appendChild(renderer.domElement);

        // Controls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        // Lighting
        scene.add(new THREE.AmbientLight(0xffffff, 3));
        const pointLight = new THREE.PointLight(0xffffff, 2.5);
        pointLight.position.set(15, 15, 15);
        scene.add(pointLight);
        const pointLight2 = new THREE.PointLight(0xffffff, 2);
        pointLight2.position.set(-15, -15, -15);
        scene.add(pointLight2);

        // Geometry
        const geometry = new ParametricGeometry(kleinBottleFunction, 50, 50);

        // Add vertex colors for a rainbow effect
        const colors: number[] = [];
        const color = new THREE.Color();
        const positions = geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
            color.setHSL(positions.getY(i) / 10 + 0.5, 1.0, 0.5);
            colors.push(color.r, color.g, color.b);
        }
        geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));


        // Material
        const material = new THREE.MeshPhysicalMaterial({
            transmission: 1.0,
            roughness: 0.1,
            metalness: 0.0,
            ior: 1.5,
            thickness: 1.0,
            side: THREE.DoubleSide,
            vertexColors: true,
            wireframe: wireframe,
        });

        const kleinBottle = new THREE.Mesh(geometry, material);
        bottleRef.current = kleinBottle;
        scene.add(kleinBottle);

        const clock = new THREE.Clock();

        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            const delta = clock.getDelta();

            if (bottleRef.current) {
                bottleRef.current.rotation.y += delta * animationSpeed * 0.2;
                bottleRef.current.rotation.x += delta * animationSpeed * 0.1;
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
            geometry.dispose();
            material.dispose();
        };

    }, [animationSpeed, wireframe]);

    return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default KleinBottleViewer;
