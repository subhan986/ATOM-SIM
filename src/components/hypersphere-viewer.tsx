'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type HypersphereViewerProps = {
    animationSpeed: number;
    dotDensity: number;
    dotSize: number;
};

const HypersphereViewer = ({ animationSpeed, dotDensity, dotSize }: HypersphereViewerProps) => {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mountRef.current) return;
        const currentMount = mountRef.current;
        let animationFrameId: number;

        // Scene, Camera, Renderer
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
        camera.position.z = 3;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        currentMount.appendChild(renderer.domElement);

        // Controls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        // Generate points on a 4D hypersphere
        const points4D: THREE.Vector4[] = [];
        for (let i = 0; i < dotDensity; i++) {
            // Use Gaussian distribution to get uniform points on a 4-sphere
            const x = Math.random() * 2 - 1;
            const y = Math.random() * 2 - 1;
            const z = Math.random() * 2 - 1;
            const w = Math.random() * 2 - 1;
            const norm = Math.sqrt(x*x + y*y + z*z + w*w);
            points4D.push(new THREE.Vector4(x/norm, y/norm, z/norm, w/norm));
        }
        const initialPoints4D = points4D.map(p => p.clone());


        // Points geometry
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(dotDensity * 3);
        const colors = new Float32Array(dotDensity * 3);
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: dotSize,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
        });
        const pointCloud = new THREE.Points(geometry, material);
        scene.add(pointCloud);

        const clock = new THREE.Clock();
        let angle = 0;

        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            const delta = clock.getDelta();
            angle += delta * animationSpeed * 0.5;

            // Rotate points in 4D (e.g., in the xw plane)
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);

            const positionAttribute = geometry.getAttribute('position') as THREE.BufferAttribute;
            const colorAttribute = geometry.getAttribute('color') as THREE.BufferAttribute;

            for (let i = 0; i < dotDensity; i++) {
                const p4 = initialPoints4D[i].clone();

                // Simple rotation in xw plane
                const x = p4.x * cos - p4.w * sin;
                const w = p4.x * sin + p4.w * cos;
                p4.x = x;
                p4.w = w;

                // Stereographic projection
                const scale = 1 / (1.5 - p4.w); // Project from a point at w=1.5
                const x3 = p4.x * scale;
                const y3 = p4.y * scale;
                const z3 = p4.z * scale;
                
                positionAttribute.setXYZ(i, x3, y3, z3);

                // Color based on w coordinate
                const color = new THREE.Color();
                color.setHSL(0.5 + p4.w * 0.5, 1.0, 0.5);
                colorAttribute.setXYZ(i, color.r, color.g, color.b);
            }
            
            positionAttribute.needsUpdate = true;
            colorAttribute.needsUpdate = true;
            pointCloud.rotation.y += delta * 0.1;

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

    }, [animationSpeed, dotDensity, dotSize]);

    return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default HypersphereViewer;
