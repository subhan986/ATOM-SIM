'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type HypersphereViewerProps = {
    animationSpeed: number;
    density: number;
    pointSize: number;
};

// Helper function to create a 4D rotation matrix
const makeRotation4D = (plane: 'xy' | 'xz' | 'xw' | 'yz' | 'yw' | 'zw', angle: number): THREE.Matrix4 => {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    const matrix = new THREE.Matrix4().identity();

    switch (plane) {
        case 'xy':
            matrix.elements[0] = c; matrix.elements[1] = -s;
            matrix.elements[4] = s; matrix.elements[5] = c;
            break;
        case 'xz':
            matrix.elements[0] = c; matrix.elements[2] = -s;
            matrix.elements[8] = s; matrix.elements[10] = c;
            break;
        case 'xw':
            matrix.elements[0] = c; matrix.elements[3] = -s;
            matrix.elements[12] = s; matrix.elements[15] = c;
            break;
        case 'yz':
            matrix.elements[5] = c; matrix.elements[6] = -s;
            matrix.elements[9] = s; matrix.elements[10] = c;
            break;
        case 'yw':
            matrix.elements[5] = c; matrix.elements[7] = -s;
            matrix.elements[13] = s; matrix.elements[15] = c;
            break;
        case 'zw':
            matrix.elements[10] = c; matrix.elements[11] = -s;
            matrix.elements[14] = s; matrix.elements[15] = c;
            break;
    }
    return matrix;
};


const HypersphereViewer = ({ animationSpeed, density, pointSize }: HypersphereViewerProps) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const angles = useRef({
        xw: 0,
        yz: 0,
        xy: 0,
        zw: 0,
    });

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

        // Generate points for a hypersphere
        const initialPoints4D: THREE.Vector4[] = [];
        const r = 1; // radius
        const segments = Math.round(Math.cbrt(density));

        for (let i = 0; i <= segments; i++) {
            const theta = (i / segments) * Math.PI * 2;
            for (let j = 0; j <= segments; j++) {
                const phi = (j / segments) * Math.PI;
                for (let k = 0; k <= segments; k++) {
                    const psi = (k / segments) * Math.PI;

                    const x = r * Math.cos(theta) * Math.sin(phi) * Math.sin(psi);
                    const y = r * Math.sin(theta) * Math.sin(phi) * Math.sin(psi);
                    const z = r * Math.cos(phi) * Math.sin(psi);
                    const w = r * Math.cos(psi);

                    initialPoints4D.push(new THREE.Vector4(x, y, z, w));
                }
            }
        }
        
        const projectedPoints = initialPoints4D.map(() => new THREE.Vector3());

        const geometry = new THREE.BufferGeometry().setFromPoints(projectedPoints);
        const colors = new Float32Array(initialPoints4D.length * 3);
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: pointSize,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
            opacity: 0.8
        });
        const pointCloud = new THREE.Points(geometry, material);
        scene.add(pointCloud);

        const clock = new THREE.Clock();

        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            const delta = clock.getDelta();
            
            // Update rotation angles for multiple planes
            const speed = animationSpeed * 0.2;
            angles.current.xw += delta * speed * 1.0;
            angles.current.yz += delta * speed * 0.7;
            angles.current.xy += delta * speed * 0.5;
            angles.current.zw += delta * speed * 0.3;

            const rotXW = makeRotation4D('xw', angles.current.xw);
            const rotYZ = makeRotation4D('yz', angles.current.yz);
            const rotXY = makeRotation4D('xy', angles.current.xy);
            const rotZW = makeRotation4D('zw', angles.current.zw);

            const totalRotation = new THREE.Matrix4()
                .multiply(rotXW)
                .multiply(rotYZ)
                .multiply(rotXY)
                .multiply(rotZW);

            const positionAttribute = geometry.getAttribute('position') as THREE.BufferAttribute;
            const colorAttribute = geometry.getAttribute('color') as THREE.BufferAttribute;

            for (let i = 0; i < initialPoints4D.length; i++) {
                const p4 = initialPoints4D[i].clone().applyMatrix4(totalRotation);

                // Stereographic projection
                const scale = 1 / (2 - p4.w); // Project from a point at w=2
                const x3 = p4.x * scale;
                const y3 = p4.y * scale;
                const z3 = p4.z * scale;
                
                positionAttribute.setXYZ(i, x3, y3, z3);

                // Color based on w coordinate
                const color = new THREE.Color();
                color.setHSL(0.6 + p4.w * 0.3, 0.9, 0.6);
                colorAttribute.setXYZ(i, color.r, color.g, color.b);
            }
            
            positionAttribute.needsUpdate = true;
            colorAttribute.needsUpdate = true;
            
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

    }, [animationSpeed, density, pointSize]);

    return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default HypersphereViewer;
