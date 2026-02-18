'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type HypersphereViewerProps = {
    animationSpeed: number;
    density: number;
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


const HypersphereViewer = ({ animationSpeed, density }: HypersphereViewerProps) => {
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

        // Generate points and edges for a more structured hypersphere
        const points4D: THREE.Vector4[] = [];
        const edges: number[][] = [];
        const numGreatCircles = Math.max(12, Math.floor(density / 1500));
        const pointsPerCircle = 64;

        let pointIndex = 0;

        // Create a more structured set of great circles
        for (let i = 0; i < numGreatCircles; i++) {
            const circlePoints: THREE.Vector4[] = [];
            const latAngle = (i / numGreatCircles) * Math.PI;

            for (let j = 0; j < pointsPerCircle; j++) {
                const lonAngle = (j / pointsPerCircle) * 2 * Math.PI;

                // Parametric equation for a 3-sphere (unit hypersphere)
                const p = new THREE.Vector4(
                    Math.cos(lonAngle) * Math.sin(latAngle),
                    Math.sin(lonAngle) * Math.sin(latAngle),
                    Math.cos(latAngle),
                    0
                );
                
                // Rotate into the 4th dimension to create great circles
                const rotAngle = (i / numGreatCircles) * Math.PI * 0.7;
                const p_rotated = p.clone();
                const temp_y = p_rotated.y;
                p_rotated.y = temp_y * Math.cos(rotAngle) - p_rotated.w * Math.sin(rotAngle);
                p_rotated.w = temp_y * Math.sin(rotAngle) + p_rotated.w * Math.cos(rotAngle);

                circlePoints.push(p_rotated);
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

    }, [animationSpeed, density]);

    return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default HypersphereViewer;
