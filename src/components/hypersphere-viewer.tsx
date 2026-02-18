'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type HypersphereViewerProps = {
    animationSpeed: number;
    density: number;
};

const HypersphereViewer = ({ animationSpeed, density }: HypersphereViewerProps) => {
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

        // Generate points and edges for great circles
        const points4D: THREE.Vector4[] = [];
        const edges: number[][] = [];
        const numCircles = Math.max(6, Math.floor(density / 1000));
        const pointsPerCircle = 64;

        let pointIndex = 0;
        for (let i = 0; i < numCircles; i++) {
            const circlePoints: THREE.Vector4[] = [];
            for (let j = 0; j < pointsPerCircle; j++) {
                const angle = (j / pointsPerCircle) * 2 * Math.PI;
                // Start with a base circle in the xy-plane
                const p = new THREE.Vector4(Math.cos(angle), Math.sin(angle), 0, 0);

                // Apply a deterministic rotation based on the circle index `i`
                // This creates different great circles.
                if (i > 0) {
                    const rotAngle1 = i * 0.5;
                    let temp = p.z;
                    p.z = temp * Math.cos(rotAngle1) - p.w * Math.sin(rotAngle1);
                    p.w = temp * Math.sin(rotAngle1) + p.w * Math.cos(rotAngle1);
                    
                    const rotAngle2 = i * 0.3;
                    temp = p.x;
                    p.x = temp * Math.cos(rotAngle2) - p.z * Math.sin(rotAngle2);
                    p.z = temp * Math.sin(rotAngle2) + p.z * Math.cos(rotAngle2);
                }
                circlePoints.push(p);
            }
            points4D.push(...circlePoints);

            for (let j = 0; j < pointsPerCircle; j++) {
                edges.push([pointIndex + j, pointIndex + ((j + 1) % pointsPerCircle)]);
            }
            pointIndex += pointsPerCircle;
        }

        const initialPoints4D = points4D.map(p => p.clone());
        const projectedPoints = initialPoints4D.map(() => new THREE.Vector3());

        const geometry = new THREE.BufferGeometry().setFromPoints(projectedPoints);
        const edgeIndices = new Uint16Array(edges.flat());
        geometry.setIndex(new THREE.BufferAttribute(edgeIndices, 1));
        const colors = new Float32Array(initialPoints4D.length * 3);
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.LineBasicMaterial({
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: 0.7
        });
        const lineSegments = new THREE.LineSegments(geometry, material);
        scene.add(lineSegments);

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

            for (let i = 0; i < initialPoints4D.length; i++) {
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
            lineSegments.rotation.y += delta * 0.1;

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

    }, [animationSpeed, density]);

    return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default HypersphereViewer;
