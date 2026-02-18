'use client';

import { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

type PenroseViewerProps = {
  animationSpeed: number;
};

const PenroseViewer = ({ animationSpeed }: PenroseViewerProps) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<THREE.Group>();

  useEffect(() => {
    if (!mountRef.current) return;
    const currentMount = mountRef.current;
    let animationFrameId: number;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xdedede); // Neutral background

    const camera = new THREE.PerspectiveCamera(25, currentMount.clientWidth / currentMount.clientHeight, 0.1, 100);
    // Position the camera to create the illusion
    camera.position.set(10.5, 10.5, 10.5);
    camera.lookAt(0, 2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Softer shadows
    currentMount.appendChild(renderer.domElement);

    // Controls are disabled for rotation to preserve the illusion
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableRotate = false;
    controls.enablePan = false;
    controls.target.set(0, 2, 0);
    controls.minDistance = 5;
    controls.maxDistance = 40;
    
    // Lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0x404040, 0.9));
    const light = new THREE.DirectionalLight(0xffffff, 1.2);
    light.position.set(10, 20, 15);
    light.castShadow = true;
    light.shadow.camera.top = 10;
    light.shadow.camera.bottom = -10;
    light.shadow.camera.left = -10;
    light.shadow.camera.right = 10;
    light.shadow.camera.near = 0.5;
    light.shadow.camera.far = 50;
    scene.add(light);
    
    // Penrose Triangle
    const group = new THREE.Group();
    groupRef.current = group;

    const material = new THREE.MeshStandardMaterial({
        color: 0xffffff, // White/light gray color
        roughness: 0.9,
        metalness: 0.1,
    });
    
    const beamGeo = new THREE.BoxGeometry(1, 1, 6);

    const beam1 = new THREE.Mesh(beamGeo, material);
    beam1.castShadow = true;
    beam1.receiveShadow = true;

    const beam2 = new THREE.Mesh(beamGeo, material);
    beam2.castShadow = true;
    beam2.receiveShadow = true;
    beam2.position.set(2.5, 2.5, 0);
    beam2.rotation.y = Math.PI / 2;

    const beam3 = new THREE.Mesh(beamGeo, material);
    beam3.castShadow = true;
    beam3.receiveShadow = true;
    beam3.position.set(0, 5, -2.5);
    beam3.rotation.x = Math.PI / 2;

    group.add(beam1, beam2, beam3);
    scene.add(group);

    const clock = new THREE.Clock();
    const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const delta = clock.getDelta();
        if (groupRef.current) {
             groupRef.current.rotation.y += delta * animationSpeed * 0.1;
        }
        controls.update();
        renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
        camera.aspect = currentMount.clientWidth / currentMount.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener('resize', handleResize);
        if (currentMount && renderer.domElement) {
            currentMount.removeChild(renderer.domElement);
        }
        scene.traverse(obj => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose();
            if (Array.isArray(obj.material)) {
                obj.material.forEach(material => material.dispose());
            } else {
                obj.material.dispose();
            }
          }
        });
    };
  }, [animationSpeed]);

  return <div ref={mountRef} className="w-full h-full flex-1" />;
};

export default PenroseViewer;
