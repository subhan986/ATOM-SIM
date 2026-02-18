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
    scene.background = new THREE.Color(0xffa500); // Orange background

    // Use OrthographicCamera for the illusion
    const aspect = currentMount.clientWidth / currentMount.clientHeight;
    const frustumSize = 12;
    const camera = new THREE.OrthographicCamera(
      frustumSize * aspect / -2,
      frustumSize * aspect / 2,
      frustumSize / 2,
      frustumSize / -2,
      0.1,
      100
    );
    camera.position.set(10, 10, 10);
    camera.lookAt(0, 2.5, 0); // Adjusted lookAt for centering

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setSize(currentMount.clientWidth, currentMount.clientHeight);
    currentMount.appendChild(renderer.domElement);

    // Controls are disabled for rotation to preserve the illusion
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableRotate = false;
    controls.enablePan = false;
    controls.target.set(0, 2.5, 0);
    controls.minZoom = 0.5;
    controls.maxZoom = 2;
    
    // Lighting
    scene.add(new THREE.AmbientLight(0xcccccc, 0.7));
    const light = new THREE.DirectionalLight(0xffffff, 0.8);
    light.position.set(5, 10, 7.5);
    scene.add(light);
    
    // Penrose Triangle
    const group = new THREE.Group();
    groupRef.current = group;

    // Use a Lambert material for simpler, flat-like shading
    const material = new THREE.MeshLambertMaterial({
        color: 0x3366CC, // Blue color
    });
    
    const beamGeo = new THREE.BoxGeometry(1, 1, 6);

    const beam1 = new THREE.Mesh(beamGeo, material);

    const beam2 = new THREE.Mesh(beamGeo, material);
    beam2.position.set(2.5, 2.5, 0);
    beam2.rotation.y = Math.PI / 2;

    const beam3 = new THREE.Mesh(beamGeo, material);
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
        const aspect = currentMount.clientWidth / currentMount.clientHeight;
        camera.left = frustumSize * aspect / -2;
        camera.right = frustumSize * aspect / 2;
        camera.top = frustumSize / 2;
        camera.bottom = frustumSize / -2;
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
