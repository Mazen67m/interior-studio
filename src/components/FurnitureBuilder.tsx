"use client";

import { FurnitureItem, useStore } from '@/store/useStore';
import * as Library from './FurnitureLibrary';
import { useMemo, useRef } from 'react';
import { DragControls } from '@react-three/drei';
import * as THREE from 'three';

export default function FurnitureBuilder({ item }: { item: FurnitureItem }) {
  const selectedId    = useStore((s) => s.selectedId);
  const selectFurniture = useStore((s) => s.selectFurniture);
  const updateFurniture = useStore((s) => s.updateFurniture);
  const room          = useStore((s) => s.room);

  const isSelected = item.id === selectedId;
  const Component  = (Library as any)[item.typeId];
  const controlsRef = useRef<any>(null);

  const scaleX = item.scaleX ?? item.scale ?? 1.0;
  const scaleZ = item.scaleZ ?? item.scale ?? 1.0;

  const initialMatrix = useMemo(() => {
    const m = new THREE.Matrix4();
    m.makeTranslation(item.position[0], item.position[1], item.position[2]);
    return m;
  }, [item.position]);

  let isCustom = item.typeId === 'CustomGLB' && !!item.glbUrl;
  if (!Component && !isCustom) return null;

  return (
    <DragControls
      ref={controlsRef}
      matrix={initialMatrix}
      axisLock="y"
      onDragStart={() => selectFurniture(item.id)}
      onDrag={(localMatrix) => {
        if (!controlsRef.current) return;
        const pos = new THREE.Vector3().setFromMatrixPosition(localMatrix);
        const hw = room.width / 2 - 0.3;
        const hd = room.depth / 2 - 0.3;
        // Grid snap to 0.25m
        const newX = Math.max(-hw, Math.min(hw, Math.round(pos.x / 0.25) * 0.25));
        const newZ = Math.max(-hd, Math.min(hd, Math.round(pos.z / 0.25) * 0.25));
        controlsRef.current.position.set(newX, 0, newZ);
      }}
      onDragEnd={() => {
        if (!controlsRef.current) return;
        updateFurniture(item.id, {
          position: [controlsRef.current.position.x, 0, controlsRef.current.position.z],
        });
      }}
    >
      <group
        rotation={[0, item.rotation, 0]}
        scale={[scaleX, 1, scaleZ]}       /* Independent X/Z scale; Y stays 1 to keep height realistic */
        userData={{ isFurniture: true, id: item.id }}
        onClick={(e) => { e.stopPropagation(); selectFurniture(item.id); }}
        onPointerMissed={(e) => { if (e.type === 'click') selectFurniture(null); }}
      >
        {isCustom ? (
          <CustomGLBComponent url={item.glbUrl!} isSelected={isSelected} />
        ) : (
          <Component matColor={item.matColor} matType={item.matType} isSelected={isSelected} />
        )}
      </group>
    </DragControls>
  );
}

import { useGLTF } from '@react-three/drei';
function CustomGLBComponent({ url, isSelected }: { url: string, isSelected: boolean }) {
  const { scene } = useGLTF(url);
  // Optional: add a subtle emissive highlight or bounding box when selected
  // For now, we just render the raw scene inside the group
  return <primitive object={scene.clone()} />;
}
