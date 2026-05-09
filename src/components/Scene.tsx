"use client";

import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, Environment } from '@react-three/drei';
import { Suspense, useEffect, useRef } from 'react';
import * as THREE from 'three';
import Room from './Room';
import { useStore } from '@/store/useStore';
import FurnitureBuilder from './FurnitureBuilder';
import { X, RotateCcw, RotateCw } from 'lucide-react';

function CameraController() {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  const cameraView = useStore(state => state.cameraView);
  const autoRotate = useStore(state => state.autoRotate);
  const room = useStore(state => state.room);

  useEffect(() => {
    if (!controlsRef.current) return;
    let targetPos = [7, 6, 9];
    let lookAt = [0, 1, 0];
    if (cameraView === 'top') { targetPos = [0, 10, 0.01]; lookAt = [0, 0, 0]; }
    else if (cameraView === 'front') { targetPos = [0, 2, room.depth]; lookAt = [0, 1, 0]; }
    const startPos = camera.position.clone();
    const startTarget = controlsRef.current.target.clone();
    const endPos = new THREE.Vector3(...targetPos);
    const endTarget = new THREE.Vector3(...lookAt);
    const startTime = performance.now();
    const dur = 800;
    function step() {
      const t = Math.min(1, (performance.now() - startTime) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(startPos, endPos, ease);
      if (controlsRef.current) { controlsRef.current.target.lerpVectors(startTarget, endTarget, ease); controlsRef.current.update(); }
      if (t < 1) requestAnimationFrame(step);
    }
    step();
  }, [cameraView, room.depth, camera]);

  return (
    <OrbitControls ref={controlsRef} makeDefault dampingFactor={0.06} maxPolarAngle={Math.PI * 0.48} minDistance={2} maxDistance={22} autoRotate={autoRotate} autoRotateSpeed={1.5} />
  );
}

export default function Scene() {
  const placedItems = useStore(state => state.placedItems);
  const selectedId = useStore(state => state.selectedId);
  const selectFurniture = useStore(state => state.selectFurniture);
  const updateFurniture = useStore(state => state.updateFurniture);
  const selectedItem = placedItems.find(i => i.id === selectedId);

  return (
    <>
      <Canvas shadows camera={{ position: [7, 6, 9], fov: 45 }}>
        <color attach="background" args={['#F9F7F3']} />
        <fogExp2 attach="fog" args={['#F9F7F3', 0.015]} />
        <Environment preset="apartment" blur={0.8} />
        <ambientLight intensity={0.6} color="#FFFFFF" />
        <hemisphereLight intensity={0.4} color="#FFFFFF" groundColor="#A66D4F" />
        <directionalLight castShadow position={[5, 10, 4]} intensity={1.2} color="#FFF5E6" shadow-bias={-0.0005} shadow-mapSize={[2048, 2048]}>
          <orthographicCamera attach="shadow-camera" args={[-10, 10, 10, -10, 0.1, 50]} />
        </directionalLight>
        <directionalLight position={[-4, 5, -3]} intensity={0.5} color="#E0E8F0" />
        <Suspense fallback={null}>
          <Room />
          {placedItems.map(item => <FurnitureBuilder key={item.id} item={item} />)}
        </Suspense>
        <CameraController />
      </Canvas>

      {/* Selected item overlay — compact, rotation now lives in sidebar */}
      {selectedItem && (
        <div style={{
          position: 'absolute', bottom: 20, left: 20, zIndex: 10,
          background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(14px)',
          borderRadius: 'var(--radius-lg)', padding: '12px 16px',
          border: '1px solid var(--border)', minWidth: 200,
          boxShadow: 'var(--shadow-md)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <div>
              <p style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--fg)', letterSpacing: '-0.01em' }}>{selectedItem.name}</p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--muted)', marginTop: 2 }}>{selectedItem.matType} · scale {((selectedItem.scale ?? 1) * 100).toFixed(0)}%</p>
            </div>
            <button
              onClick={() => selectFurniture(null)}
              style={{ padding: 4, borderRadius: 'var(--radius-xs)', color: 'var(--muted)', cursor: 'pointer', background: 'none', border: 'none', display: 'flex', alignItems: 'center' }}
            >
              <X size={14} />
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              className="btn btn-secondary" style={{ flex: 1, padding: '7px 8px', fontSize: 12 }}
              onClick={() => updateFurniture(selectedItem.id, { rotation: selectedItem.rotation + Math.PI / 12 })}
            >
              <RotateCcw size={12} /> Left
            </button>
            <button
              className="btn btn-secondary" style={{ flex: 1, padding: '7px 8px', fontSize: 12 }}
              onClick={() => updateFurniture(selectedItem.id, { rotation: selectedItem.rotation - Math.PI / 12 })}
            >
              <RotateCw size={12} /> Right
            </button>
          </div>
        </div>
      )}
    </>
  );
}
