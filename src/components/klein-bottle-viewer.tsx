'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ParametricGeometry } from 'three/examples/jsm/geometries/ParametricGeometry.js';

type KleinBottleViewerProps = {
    animationSpeed: number;
};

// Parametric function for a standard Klein bottle immersion
const kleinBottleFunction = (u_raw: number, v_raw: number, target: THREE.Vector3) => {
    const u = u_raw * 2 * Math.PI;
    const v = v_raw * 2 * Math.PI;

    const r = 4 * (1 - Math.cos(u) / 2);
  
    let x, y, z;
  
    if (u < Math.PI) {
      x = 6 * Math.cos(u) * (1 + Math.sin(u)) + r * Math.cos(u) * Math.cos(v);
      y = 16 * Math.sin(u) + r * Math.sin(u) * Math.cos(v);
    } else {
      x = 6 * Math.cos(u) * (1 + Math.sin(u)) + r * Math.cos(v + Math.PI);
      y = 16 * Math.sin(u) + r * Math.sin(u) * Math.cos(v + Math.PI);
    }
  
    z = r * Math.sin(v);
    
    target.set(x, y, z).multiplyScalar(0.1);
};


const KleinBottleViewer = ({ animationSpeed }: KleinBottleViewerProps) => {
    const mountRef = useRef<HTMLDivElement>(null);
    const bottleRef = useRef<THREE.Mesh>();

    useEffect(() => {
        if (!mountRef.current) return;
        const currentMount = mountRef.current;
        let animationFrameId: number;

        // Scene, Camera, Renderer
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, currentMount.clientWidth / currentMount.clientHeight, 0.1, 1000);
        camera.position.set(0, 5, 35);
        const renderer = new THREE.WebGLRenderer({ antialias: true });
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        renderer.setClearColor(0x000000);
        currentMount.appendChild(renderer.domElement);

        // Controls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;

        // Geometry
        const geometry = new ParametricGeometry(kleinBottleFunction, 60, 60);

        // Material
        const material = new THREE.MeshBasicMaterial({
            color: 0x00ddff,
            wireframe: true,
        });

        const kleinBottle = new THREE.Mesh(geometry, material);
        bottleRef.current = kleinBottle;
        // Orient it to match the picture
        kleinBottle.rotation.x = -Math.PI / 2;
        scene.add(kleinBottle);

        const clock = new THREE.Clock();

        const animate = () => {
            animationFrameId = requestAnimationFrame(animate);
            const delta = clock.getDelta();

            if (bottleRef.current) {
                // Rotate around the vertical axis
                bottleRef.current.rotation.z += delta * animationSpeed * 0.2;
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

    }, [animationSpeed]);

    return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default KleinBottleViewer;
