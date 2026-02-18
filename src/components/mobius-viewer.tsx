'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Tesseract vertices in 4D. A hypercube centered at the origin.
const vertices4D = [
    { x: -1, y: -1, z: -1, w: -1 },
    { x: 1, y: -1, z: -1, w: -1 },
    { x: 1, y: 1, z: -1, w: -1 },
    { x: -1, y: 1, z: -1, w: -1 },
    { x: -1, y: -1, z: 1, w: -1 },
    { x: 1, y: -1, z: 1, w: -1 },
    { x: 1, y: 1, z: 1, w: -1 },
    { x: -1, y: 1, z: 1, w: -1 },
    { x: -1, y: -1, z: -1, w: 1 },
    { x: 1, y: -1, z: -1, w: 1 },
    { x: 1, y: 1, z: -1, w: 1 },
    { x: -1, y: 1, z: -1, w: 1 },
    { x: -1, y: -1, z: 1, w: 1 },
    { x: 1, y: -1, z: 1, w: 1 },
    { x: 1, y: 1, z: 1, w: 1 },
    { x: -1, y: 1, z: 1, w: 1 },
];

// Edges connecting the vertices
const edges = [
    [0, 1], [1, 2], [2, 3], [3, 0], // inner cube back face
    [4, 5], [5, 6], [6, 7], [7, 4], // inner cube front face
    [0, 4], [1, 5], [2, 6], [3, 7], // inner cube connectors
    [8, 9], [9, 10], [10, 11], [11, 8], // outer cube back face
    [12, 13], [13, 14], [14, 15], [15, 12], // outer cube front face
    [8, 12], [9, 13], [10, 14], [11, 15], // outer cube connectors
    [0, 8], [1, 9], [2, 10], [3, 11], // connectors between cubes
    [4, 12], [5, 13], [6, 14], [7, 15],
];

type TesseractViewerProps = {
    rotationSpeedXY: number;
    rotationSpeedZW: number;
};

const TesseractViewer = ({ rotationSpeedXY, rotationSpeedZW }: TesseractViewerProps) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const angle = useRef({ xy: 0, zw: 0, yz: 0, xz: 0, xw: 0, yw: 0 });

    useEffect(() => {
        if (!mountRef.current) return;
        const currentMount = mountRef.current;
        let animationFrameId: number;

        // Scene, Camera, Renderer
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(75, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
        camera.position.z = 3.5;
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        currentMount.appendChild(renderer.domElement);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        const points3D = vertices4D.map(() => new THREE.Vector3());

        // Tesseract lines
        const lineGeometry = new THREE.BufferGeometry().setFromPoints(points3D);
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.7 });
        const edgeIndices = new Uint16Array(edges.flat());
        lineGeometry.setIndex(new THREE.BufferAttribute(edgeIndices, 1));
        const tesseractLines = new THREE.LineSegments(lineGeometry, lineMaterial);
        scene.add(tesseractLines);

        // Tesseract vertices
        const pointsGeometry = new THREE.BufferGeometry().setFromPoints(points3D);
        const pointsMaterial = new THREE.PointsMaterial({ color: 0x00ffff, size: 0.1 });
        const tesseractPoints = new THREE.Points(pointsGeometry, pointsMaterial);
        scene.add(tesseractPoints);


        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);

            // 4D Rotation - apply multiple rotations
            angle.current.xy += rotationSpeedXY * 0.0005;
            angle.current.zw += rotationSpeedZW * 0.0005;
            angle.current.xw += 0.001; // Add some constant rotation for more dynamism
            angle.current.yz += 0.0007;

            const rotatedVertices = vertices4D.map(v => {
                let p = { ...v };
                let temp;

                // XY rotation
                temp = p.x;
                p.x = temp * Math.cos(angle.current.xy) - p.y * Math.sin(angle.current.xy);
                p.y = temp * Math.sin(angle.current.xy) + p.y * Math.cos(angle.current.xy);

                // ZW rotation
                temp = p.z;
                p.z = temp * Math.cos(angle.current.zw) - p.w * Math.sin(angle.current.zw);
                p.w = temp * Math.sin(angle.current.zw) + p.w * Math.cos(angle.current.zw);
                
                // XW rotation
                temp = p.x;
                p.x = temp * Math.cos(angle.current.xw) - p.w * Math.sin(angle.current.xw);
                p.w = temp * Math.sin(angle.current.xw) + p.w * Math.cos(angle.current.xw);
                
                // YZ rotation
                temp = p.y;
                p.y = temp * Math.cos(angle.current.yz) - p.z * Math.sin(angle.current.yz);
                p.z = temp * Math.sin(angle.current.yz) + p.z * Math.cos(angle.current.yz);

                return p;
            });

            // 4D to 3D Projection
            const projectionDistance = 2.5;
            const projectedPoints = rotatedVertices.map(v => {
                const w_proj = 1 / (projectionDistance - v.w);
                return new THREE.Vector3(
                    v.x * w_proj * 1.5,
                    v.y * w_proj * 1.5,
                    v.z * w_proj * 1.5
                );
            });
            
            tesseractLines.geometry.setFromPoints(projectedPoints);
            tesseractPoints.geometry.setFromPoints(projectedPoints);
            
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
            lineGeometry.dispose();
            lineMaterial.dispose();
            pointsGeometry.dispose();
            pointsMaterial.dispose();
            scene.remove(tesseractLines);
            scene.remove(tesseractPoints);
        };

    }, [rotationSpeedXY, rotationSpeedZW]);

    return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default TesseractViewer;
